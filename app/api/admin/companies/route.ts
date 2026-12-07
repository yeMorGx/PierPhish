import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { persistedPrimaryWorkspaceId } from "@/lib/company-data";
import { identifyAikidoUser, requireMfa } from "@/lib/server-auth";
import { workspaceMemberPermissions } from "@/lib/server-workspace-permissions";
import type { WorkspacePermission } from "@/lib/workspace-permissions";
import { recordAuditEvent } from "@/lib/server-audit";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const credentialKey = process.env.PIERPHISH_CREDENTIAL_KEY;
const superAdminEmail = "admin@teste.com";

type AdminMetadata = {
  role?: unknown;
  is_admin?: unknown;
};

type WorkspacePayload = {
  id?: unknown;
  type?: unknown;
  name?: unknown;
  environment?: unknown;
  description?: unknown;
  logoUrl?: unknown;
  workspaceId?: unknown;
  clientId?: unknown;
  clientSecret?: unknown;
  status?: unknown;
  emailProvider?: unknown;
};

function responseError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function getAdminClient(key: string | undefined, accessToken?: string) {
  if (!supabaseUrl || !key) return null;

  return createClient(supabaseUrl, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    ...(accessToken
      ? { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
      : {}),
  });
}

function isGlobalAdminUser(user: {
  email?: string;
  app_metadata?: Record<string, unknown>;
}) {
  const role =
    typeof user.app_metadata?.role === "string" ? user.app_metadata.role : "";
  return (
    user.email?.toLowerCase() === superAdminEmail ||
    user.app_metadata?.is_admin === true ||
    role === "admin" ||
    role === "owner" ||
    role === "super_admin"
  );
}

async function requireWorkspaceManager(
  request: NextRequest,
  workspaceId: string,
) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return {
      client: null,
      error: responseError("Sessão não encontrada.", 401),
    };
  }

  const authClient = getAdminClient(publishableKey ?? serviceRoleKey, token);
  if (!authClient) {
    return {
      client: null,
      error: responseError("O Supabase não foi configurado no servidor.", 503),
    };
  }

  const mfaError = await requireMfa(authClient, token);
  if (mfaError) {
    return { client: null, error: mfaError };
  }

  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) {
    return {
      client: null,
      error: responseError("Sua sessão não é válida.", 401),
    };
  }
  identifyAikidoUser(data.user);

  if (!isGlobalAdminUser(data.user)) {
    const databaseWorkspaceId =
      workspaceId === "primary" ? persistedPrimaryWorkspaceId : workspaceId;
    const { data: membership, error: membershipError } = await authClient
      .from("pierphish_workspace_members")
      .select("role")
      .eq("workspace_id", databaseWorkspaceId)
      .eq("user_id", data.user.id)
      .eq("status", "active")
      .in("role", ["owner", "admin"])
      .maybeSingle();
    if (membershipError) {
      return {
        client: null,
        error: responseError(
          "Não foi possível verificar o acesso ao workspace.",
          503,
        ),
      };
    }
    if (!membership) {
      return {
        client: null,
        error: responseError(
          "Você não tem permissão para personalizar este workspace.",
          403,
        ),
      };
    }
  }

  return {
    client: serviceRoleKey
      ? (getAdminClient(serviceRoleKey) ?? authClient)
      : authClient,
    error: null,
    user: data.user,
  };
}

async function requireAdmin(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return {
      client: null,
      error: responseError("Sessão não encontrada.", 401),
    };
  }

  const authClient = getAdminClient(publishableKey ?? serviceRoleKey, token);
  if (!authClient) {
    return {
      client: null,
      error: responseError(
        "O Supabase não foi configurado no servidor. Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
        503,
      ),
    };
  }

  const mfaError = await requireMfa(authClient, token);
  if (mfaError) {
    return { client: null, error: mfaError };
  }

  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) {
    return {
      client: null,
      error: responseError("Sua sessão não é válida.", 401),
    };
  }
  identifyAikidoUser(data.user);

  const metadata = (data.user.app_metadata ?? {}) as AdminMetadata;
  const isAdmin = isGlobalAdminUser(data.user);

  if (!isAdmin) {
    return {
      client: null,
      error: responseError(
        "Você não tem permissão para administrar empresas.",
        403,
      ),
    };
  }

  const client = serviceRoleKey
    ? (getAdminClient(serviceRoleKey) ?? authClient)
    : authClient;

  return { client, error: null, user: data.user };
}

async function requireCompaniesAccess(
  request: NextRequest,
  requiredPermission: WorkspacePermission = "companies.write",
) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return {
      client: null,
      error: responseError("Sessão não encontrada.", 401),
      managedWorkspaceIds: null as string[] | null,
    };
  }

  const authClient = getAdminClient(publishableKey ?? serviceRoleKey, token);
  if (!authClient) {
    return {
      client: null,
      error: responseError("O Supabase não foi configurado no servidor.", 503),
      managedWorkspaceIds: null as string[] | null,
    };
  }

  const mfaError = await requireMfa(authClient, token);
  if (mfaError) {
    return {
      client: null,
      error: mfaError,
      managedWorkspaceIds: null as string[] | null,
    };
  }

  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) {
    return {
      client: null,
      error: responseError("Sua sessão não é válida.", 401),
      managedWorkspaceIds: null as string[] | null,
    };
  }
  identifyAikidoUser(data.user);

  if (isGlobalAdminUser(data.user)) {
    return {
      client: serviceRoleKey
        ? (getAdminClient(serviceRoleKey) ?? authClient)
        : authClient,
      error: null,
      managedWorkspaceIds: null,
      user: data.user,
    };
  }

  const membershipQuery = authClient
    .from("pierphish_workspace_members")
    .select("workspace_id,role")
    .eq("user_id", data.user.id)
    .eq("status", "active");
  const { data: memberships, error: membershipError } = await membershipQuery;

  if (membershipError) {
    return {
      client: null,
      error: responseError(
        "Não foi possível verificar o acesso aos workspaces.",
        503,
      ),
      managedWorkspaceIds: null as string[] | null,
    };
  }

  const accessByWorkspace = await Promise.all(
    (memberships ?? []).map(async ({ workspace_id, role }) => ({
      id: workspace_id as string,
      ...(await workspaceMemberPermissions(
        authClient,
        workspace_id,
        null,
        role,
      )),
    })),
  );
  if (accessByWorkspace.some(({ error }) => error)) {
    return {
      client: null,
      error: responseError("Não foi possível consultar as permissões.", 503),
      managedWorkspaceIds: [],
    };
  }
  const managedWorkspaceIds = accessByWorkspace
    .filter(({ permissions }) => permissions.includes(requiredPermission))
    .map(({ id }) => id);
  if (!managedWorkspaceIds.length) {
    return {
      client: null,
      error: responseError(
        requiredPermission === "companies.read"
          ? "Seu cargo não permite ver empresas neste workspace."
          : "Você não tem permissão para administrar empresas neste workspace.",
        403,
      ),
      managedWorkspaceIds,
    };
  }

  return {
    client: serviceRoleKey
      ? (getAdminClient(serviceRoleKey) ?? authClient)
      : authClient,
    error: null,
    managedWorkspaceIds,
    user: data.user,
    companyEditorIds: new Set(
      accessByWorkspace
        .filter(({ permissions }) => permissions.includes("companies.write"))
        .map(({ id }) => id),
    ),
  };
}

function isLocalImage(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(value)
  );
}

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function encryptSecret(secret: string) {
  if (!credentialKey) return null;
  const key = createHash("sha256").update(credentialKey).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(secret, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    "v1",
    iv.toString("base64url"),
    tag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

function safeWorkspace(row: Record<string, unknown>) {
  const databaseId = String(row.id);
  return {
    id: databaseId === persistedPrimaryWorkspaceId ? "primary" : databaseId,
    name: String(row.name ?? "Workspace sem nome"),
    environment: row.environment === "production" ? "production" : "test",
    description: String(row.description ?? ""),
    logoUrl: isLocalImage(row.logo_url) ? row.logo_url : null,
    createdAt: String(row.created_at ?? ""),
  };
}

function safeCompany(row: Record<string, unknown>, showConnection = true) {
  const last4 = String(row.client_secret_last4 ?? "");
  const databaseWorkspaceId = String(row.workspace_id);
  return {
    id: String(row.id),
    workspaceId:
      databaseWorkspaceId === persistedPrimaryWorkspaceId
        ? "primary"
        : databaseWorkspaceId,
    name: String(row.name ?? "Cliente sem nome"),
    description: String(row.description ?? ""),
    clientId: showConnection ? String(row.client_id ?? "") : "",
    clientSecretLast4: showConnection ? last4 : "",
    hasClientSecret: showConnection && Boolean(row.client_secret_ciphertext),
    logoUrl: isLocalImage(row.logo_url) ? row.logo_url : null,
    emailProvider: ["google_workspace", "microsoft_exchange", "other"].includes(
      String(row.email_provider),
    )
      ? row.email_provider
      : "unknown",
    status: row.status === "inactive" ? "inactive" : "active",
    createdAt: String(row.created_at ?? ""),
  };
}

type CompanyCampaignTable =
  "beephish_campaigns" | "beephish_results" | "beephish_events";

async function loadCompanyReferenceIds(
  client: NonNullable<ReturnType<typeof getAdminClient>>,
  workspaceId: string,
  companyId: string,
  table: CompanyCampaignTable,
) {
  const ids: string[] = [];
  for (let from = 0; ; from += 500) {
    const { data, error } = await client
      .from(table)
      .select("id")
      .eq("workspace_id", workspaceId)
      .eq("company_id", companyId)
      .order("id", { ascending: true })
      .range(from, from + 499);
    if (error) return { ids, error: true };
    ids.push(...(data ?? []).map((row) => String(row.id)));
    if ((data?.length ?? 0) < 500) break;
  }
  return { ids, error: false };
}

async function restoreCompanyReferences(
  client: NonNullable<ReturnType<typeof getAdminClient>>,
  workspaceId: string,
  companyId: string,
  rows: Array<{ table: CompanyCampaignTable; ids: string[] }>,
) {
  let failures = 0;
  for (const { table, ids } of rows) {
    for (let start = 0; start < ids.length; start += 200) {
      const { error } = await client
        .from(table)
        .update({ company_id: companyId })
        .eq("workspace_id", workspaceId)
        .is("company_id", null)
        .in("id", ids.slice(start, start + 200));
      if (error) failures += 1;
    }
  }
  return failures;
}

export async function GET(request: NextRequest) {
  const access = await requireCompaniesAccess(
    request,
    request.nextUrl.searchParams.get("view") === "directory"
      ? "companies.read"
      : "companies.write",
  );
  const { client, error, managedWorkspaceIds, user } = access;
  if (error || !client || !user) return error;

  let workspaceQuery = client
    .from("pierphish_workspaces")
    .select("id,name,environment,description,logo_url,created_at")
    .order("created_at", { ascending: true });
  let companyQuery = client
    .from("pierphish_companies")
    .select("*")
    .order("created_at", { ascending: true });
  if (managedWorkspaceIds) {
    workspaceQuery = workspaceQuery.in("id", managedWorkspaceIds);
    companyQuery = companyQuery.in("workspace_id", managedWorkspaceIds);
  }

  const [workspaceResult, companyResult] = await Promise.all([
    workspaceQuery,
    companyQuery,
  ]);

  if (workspaceResult.error || companyResult.error) {
    return responseError(
      "A estrutura de empresas ainda não foi aplicada ao Supabase. Execute a migração do projeto.",
      503,
    );
  }

  return NextResponse.json({
    workspaces: (workspaceResult.data ?? []).map((row) =>
      safeWorkspace(row as Record<string, unknown>),
    ),
    companies: (companyResult.data ?? []).map((row) =>
      safeCompany(
        row as Record<string, unknown>,
        managedWorkspaceIds === null ||
          Boolean(access.companyEditorIds?.has(String(row.workspace_id))),
      ),
    ),
  });
}

export async function POST(request: NextRequest) {
  let payload: WorkspacePayload;
  try {
    payload = (await request.json()) as WorkspacePayload;
  } catch {
    return responseError("Envie os dados em JSON válido.", 400);
  }

  if (
    payload.emailProvider !== undefined &&
    !["google_workspace", "microsoft_exchange", "other", "unknown"].includes(
      String(payload.emailProvider),
    )
  )
    return responseError("Provedor de e-mail inválido.", 400);
  const type = text(payload.type);
  const name = text(payload.name);
  const description = text(payload.description).slice(0, 240);
  const logoUrl = isLocalImage(payload.logoUrl) ? payload.logoUrl : null;

  if (name.length < 2 || name.length > 80) {
    return responseError("Informe um nome entre 2 e 80 caracteres.", 400);
  }

  if (type === "workspace") {
    const { client, error, user } = await requireAdmin(request);
    if (error || !client) return error;
    const environment =
      payload.environment === "production" ? "production" : "test";
    const { data, error: insertError } = await client
      .from("pierphish_workspaces")
      .insert({ name, environment, description, logo_url: logoUrl })
      .select("id,name,environment,description,logo_url,created_at")
      .single();

    if (insertError || !data)
      return responseError("Não foi possível criar o workspace.", 400);
    const userMetadata = (user.user_metadata ?? {}) as Record<string, unknown>;
    await recordAuditEvent(client, {
      workspaceId: data.id,
      actorUserId: user.id,
      actorName:
        (typeof userMetadata.display_name === "string" &&
          userMetadata.display_name) ||
        user.email,
      action: "workspace.created",
      resourceType: "workspace",
      resourceId: data.id,
      resourceName: data.name,
      outcome: "success",
      metadata: { changed_fields: "nome, descrição, ambiente, logo" },
    });
    return NextResponse.json(
      { workspace: safeWorkspace(data as Record<string, unknown>) },
      { status: 201 },
    );
  }

  if (type !== "company") {
    return responseError(
      "Informe se deseja criar um workspace ou cliente.",
      400,
    );
  }

  const access = await requireCompaniesAccess(request);
  const { client, error, managedWorkspaceIds, user } = access;
  if (error || !client || !user) return error;

  const workspaceId = text(payload.workspaceId);
  const databaseWorkspaceId =
    workspaceId === "primary" ? persistedPrimaryWorkspaceId : workspaceId;
  if (
    managedWorkspaceIds &&
    !managedWorkspaceIds.includes(databaseWorkspaceId)
  ) {
    return responseError(
      "Você só pode adicionar clientes aos workspaces que administra.",
      403,
    );
  }
  const clientId = text(payload.clientId);
  const clientSecret = text(payload.clientSecret);
  if (!workspaceId) return responseError("Escolha um workspace.", 400);
  if (clientId.length < 2 || clientId.length > 180) {
    return responseError("Informe um Client ID válido.", 400);
  }
  if (clientSecret.length < 8 || clientSecret.length > 300) {
    return responseError("Informe um Client Secret válido.", 400);
  }

  const encryptedSecret = encryptSecret(clientSecret);
  if (!encryptedSecret) {
    return responseError(
      "Defina PIERPHISH_CREDENTIAL_KEY no servidor antes de salvar credenciais.",
      503,
    );
  }

  const { data, error: insertError } = await client
    .from("pierphish_companies")
    .insert({
      workspace_id: databaseWorkspaceId,
      name,
      description,
      client_id: clientId,
      client_secret_ciphertext: encryptedSecret,
      client_secret_last4: clientSecret.slice(-4),
      logo_url: logoUrl,
      status: "active",
      ...(payload.emailProvider !== undefined
        ? { email_provider: payload.emailProvider }
        : {}),
    })
    .select("*")
    .single();

  if (insertError || !data)
    return responseError("Não foi possível criar o cliente.", 400);
  const userMetadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  await recordAuditEvent(client, {
    workspaceId: data.workspace_id,
    actorUserId: user.id,
    actorName:
      (typeof userMetadata.display_name === "string" &&
        userMetadata.display_name) ||
      user.email,
    action: "workspace.client_created",
    resourceType: "client",
    resourceId: data.id,
    resourceName: data.name,
    outcome: "success",
    metadata: {
      changed_fields: "nome, descrição, identificação, provedor e logo",
    },
  });
  return NextResponse.json(
    { company: safeCompany(data as Record<string, unknown>) },
    { status: 201 },
  );
}

export async function PATCH(request: NextRequest) {
  let payload: WorkspacePayload;
  try {
    payload = (await request.json()) as WorkspacePayload;
  } catch {
    return responseError("Envie os dados em JSON válido.", 400);
  }

  const id = text(payload.id);
  const name = text(payload.name);
  if (
    payload.emailProvider !== undefined &&
    !["google_workspace", "microsoft_exchange", "other", "unknown"].includes(
      String(payload.emailProvider),
    )
  )
    return responseError("Provedor de e-mail inválido.", 400);
  const type = text(payload.type);
  if (!id) {
    return responseError(
      type === "workspace"
        ? "Workspace não informado."
        : "Cliente não informado.",
      400,
    );
  }
  if (name.length < 2 || name.length > 80) {
    return responseError("Informe um nome entre 2 e 80 caracteres.", 400);
  }

  if (type === "workspace") {
    const workspaceAccess = await requireWorkspaceManager(request, id);
    if (workspaceAccess.error || !workspaceAccess.client)
      return workspaceAccess.error;
    const client = workspaceAccess.client;
    const databaseId = id === "primary" ? persistedPrimaryWorkspaceId : id;
    const environment =
      payload.environment === "production" ? "production" : "test";
    const logoUrl = isLocalImage(payload.logoUrl) ? payload.logoUrl : null;
    const { data, error: updateError } = await client
      .from("pierphish_workspaces")
      .update({
        name,
        environment,
        description: text(payload.description).slice(0, 240),
        logo_url: payload.logoUrl === null ? null : logoUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", databaseId)
      .select("id,name,environment,description,logo_url,created_at")
      .single();

    if (updateError || !data) {
      return responseError("Não foi possível atualizar o workspace.", 400);
    }
    const userMetadata = (workspaceAccess.user.user_metadata ?? {}) as Record<
      string,
      unknown
    >;
    await recordAuditEvent(client, {
      workspaceId: databaseId,
      actorUserId: workspaceAccess.user.id,
      actorName:
        (typeof userMetadata.display_name === "string" &&
          userMetadata.display_name) ||
        workspaceAccess.user.email,
      action: "workspace.updated",
      resourceType: "workspace",
      resourceId: data.id,
      resourceName: data.name,
      outcome: "success",
      metadata: { changed_fields: "nome, descrição, ambiente, logo" },
    });
    return NextResponse.json({
      workspace: safeWorkspace(data as Record<string, unknown>),
    });
  }

  const access = await requireCompaniesAccess(request);
  const { client, error, managedWorkspaceIds, user } = access;
  if (error || !client || !user) return error;

  const { data: previousCompany, error: lookupError } = await client
    .from("pierphish_companies")
    .select(
      "workspace_id,name,description,client_id,email_provider,status,logo_url",
    )
    .eq("id", id)
    .maybeSingle();
  if (lookupError) {
    return responseError("Não foi possível verificar o cliente.", 503);
  }
  if (!previousCompany) {
    return responseError("Cliente não encontrado.", 404);
  }

  if (managedWorkspaceIds) {
    if (!managedWorkspaceIds.includes(previousCompany.workspace_id)) {
      return responseError(
        "Você não pode editar clientes de outro workspace.",
        403,
      );
    }
  }

  const update: Record<string, unknown> = {
    name,
    description: text(payload.description).slice(0, 240),
    client_id: text(payload.clientId),
    updated_at: new Date().toISOString(),
  };
  if (payload.emailProvider !== undefined)
    update.email_provider = payload.emailProvider;
  if (payload.logoUrl === null) update.logo_url = null;
  else if (isLocalImage(payload.logoUrl)) update.logo_url = payload.logoUrl;
  if (payload.status === "inactive" || payload.status === "active")
    update.status = payload.status;

  const clientSecret = text(payload.clientSecret);
  if (clientSecret) {
    if (clientSecret.length < 8 || clientSecret.length > 300) {
      return responseError("Informe um Client Secret válido.", 400);
    }
    const encryptedSecret = encryptSecret(clientSecret);
    if (!encryptedSecret) {
      return responseError(
        "Defina PIERPHISH_CREDENTIAL_KEY no servidor antes de salvar credenciais.",
        503,
      );
    }
    update.client_secret_ciphertext = encryptedSecret;
    update.client_secret_last4 = clientSecret.slice(-4);
  }

  const { data, error: updateError } = await client
    .from("pierphish_companies")
    .update(update)
    .eq("id", id)
    .select("*")
    .single();

  if (updateError || !data)
    return responseError("Não foi possível atualizar o cliente.", 400);
  const changedFields: string[] = [];
  if (previousCompany.name !== data.name) changedFields.push("nome");
  if (previousCompany.description !== data.description)
    changedFields.push("descrição");
  if (previousCompany.client_id !== data.client_id)
    changedFields.push("conexão");
  if (previousCompany.email_provider !== data.email_provider)
    changedFields.push("provedor de e-mail");
  if (previousCompany.status !== data.status) changedFields.push("estado");
  if (previousCompany.logo_url !== data.logo_url) changedFields.push("logo");
  if (clientSecret) changedFields.push("credencial");
  if (changedFields.length) {
    const userMetadata = (user.user_metadata ?? {}) as Record<string, unknown>;
    await recordAuditEvent(client, {
      workspaceId: data.workspace_id,
      actorUserId: user.id,
      actorName:
        (typeof userMetadata.display_name === "string" &&
          userMetadata.display_name) ||
        user.email,
      action: "workspace.client_updated",
      resourceType: "client",
      resourceId: data.id,
      resourceName: data.name,
      outcome: "success",
      metadata: { changed_fields: changedFields.join(", ") },
    });
  }
  return NextResponse.json({
    company: safeCompany(data as Record<string, unknown>),
  });
}

export async function DELETE(request: NextRequest) {
  const access = await requireCompaniesAccess(request, "companies.delete");
  const { client, error, managedWorkspaceIds, user } = access;
  if (error || !client || !user) return error;

  let payload: { companyId?: unknown };
  try {
    payload = (await request.json()) as { companyId?: unknown };
  } catch {
    return responseError("Envie os dados da exclusão em JSON válido.", 400);
  }

  const companyId = text(payload.companyId);
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      companyId,
    )
  ) {
    return responseError("Informe uma empresa válida.", 400);
  }

  const { data: company, error: companyError } = await client
    .from("pierphish_companies")
    .select("id,workspace_id,name")
    .eq("id", companyId)
    .maybeSingle();
  if (companyError) {
    return responseError("Não foi possível verificar a empresa.", 503);
  }
  if (!company) return responseError("Empresa não encontrada.", 404);
  if (
    managedWorkspaceIds &&
    !managedWorkspaceIds.includes(company.workspace_id)
  ) {
    return responseError(
      "Você não pode excluir empresas de outro workspace.",
      403,
    );
  }

  const { count: emailSampleCount, error: emailSamplesError } = await client
    .from("campaign_email_samples")
    .select("id", { count: "exact", head: true })
    .eq("company_id", companyId);
  if (emailSamplesError) {
    return responseError(
      "Não foi possível verificar os exemplos de e-mail associados.",
      503,
    );
  }
  if (emailSampleCount) {
    return responseError(
      `Remova os ${emailSampleCount} exemplo(s) de e-mail associado(s) antes de excluir esta empresa.`,
      409,
    );
  }

  const linkTables: CompanyCampaignTable[] = [
    "beephish_campaigns",
    "beephish_results",
    "beephish_events",
  ];
  const references: Array<{ table: CompanyCampaignTable; ids: string[] }> = [];
  for (const table of linkTables) {
    const result = await loadCompanyReferenceIds(
      client,
      company.workspace_id,
      companyId,
      table,
    );
    if (result.error) {
      return responseError(
        "Não foi possível conferir as campanhas vinculadas a esta empresa.",
        503,
      );
    }
    references.push({ table, ids: result.ids });
  }

  const campaignCount =
    references.find((entry) => entry.table === "beephish_campaigns")?.ids
      .length ?? 0;
  const recordDeleteFailure = async (rollbackFailures: number) => {
    await recordAuditEvent(client, {
      workspaceId: company.workspace_id,
      actorUserId: user.id,
      actorName:
        (typeof user.user_metadata?.display_name === "string" &&
          user.user_metadata.display_name) ||
        user.email,
      action: rollbackFailures
        ? "workspace.client_delete_rollback_failed"
        : "workspace.client_delete_failed",
      resourceType: "client",
      resourceId: companyId,
      resourceName: company.name,
      outcome: "failure",
      metadata: {
        campaign_count: campaignCount,
        failure_count: rollbackFailures,
      },
    });
  };

  const detached: Array<{ table: CompanyCampaignTable; ids: string[] }> = [];
  let detachFailed = false;
  for (const { table, ids } of references) {
    for (let start = 0; start < ids.length; start += 200) {
      const batch = ids.slice(start, start + 200);
      const { error: updateError } = await client
        .from(table)
        .update({ company_id: null })
        .eq("workspace_id", company.workspace_id)
        .eq("company_id", companyId)
        .in("id", batch);
      if (updateError) {
        detachFailed = true;
        break;
      }
      detached.push({ table, ids: batch });
    }
    if (detachFailed) break;
  }

  if (detachFailed) {
    const rollbackFailures = await restoreCompanyReferences(
      client,
      company.workspace_id,
      companyId,
      detached,
    );
    await recordDeleteFailure(rollbackFailures);
    return responseError(
      rollbackFailures
        ? "A exclusão falhou e parte do histórico pode ter ficado sem vínculo. Atualize os dados e contate o suporte se continuar."
        : "Não foi possível preparar a exclusão. Os vínculos existentes foram restaurados.",
      502,
    );
  }

  const { data: deletedCompany, error: deleteError } = await client
    .from("pierphish_companies")
    .delete()
    .eq("id", companyId)
    .eq("workspace_id", company.workspace_id)
    .select("id")
    .maybeSingle();
  if (deleteError || !deletedCompany) {
    const rollbackFailures = await restoreCompanyReferences(
      client,
      company.workspace_id,
      companyId,
      detached,
    );
    await recordDeleteFailure(rollbackFailures);
    return responseError(
      rollbackFailures
        ? "A exclusão falhou e parte do histórico pode ter ficado sem vínculo. Atualize os dados e contate o suporte se continuar."
        : "Não foi possível excluir a empresa. Os vínculos existentes foram restaurados.",
      deleteError ? 502 : 409,
    );
  }

  const userMetadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  await recordAuditEvent(client, {
    workspaceId: company.workspace_id,
    actorUserId: user.id,
    actorName:
      (typeof userMetadata.display_name === "string" &&
        userMetadata.display_name) ||
      user.email,
    action: "workspace.client_deleted",
    resourceType: "client",
    resourceId: companyId,
    resourceName: company.name,
    outcome: "success",
    metadata: { company_count: 1, campaign_count: campaignCount },
  });

  return NextResponse.json({ ok: true, campaignsDetached: campaignCount });
}

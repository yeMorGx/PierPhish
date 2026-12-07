import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  databaseWorkspaceId,
  gophishError,
  isWorkspaceId,
  requireGophishWorkspaceAccess,
} from "@/lib/server-gophish";
import { recordAuditEvent } from "@/lib/server-audit";
import { listWorkspaceRoles } from "@/lib/server-workspace-permissions";
import { workspacePermissions } from "@/lib/workspace-permissions";

const response = (body: unknown) =>
  NextResponse.json(body, {
    headers: { "Cache-Control": "private, no-store" },
  });

const saveSchema = z.object({
  name: z.string().trim().min(2).max(60),
  key: z.string().optional(),
  permissions: z
    .array(z.enum(workspacePermissions))
    .max(workspacePermissions.length),
});

const assignSchema = z.object({
  userId: z.string().uuid(),
  key: z.string(),
  currentKey: z.string(),
});

async function getRoleContext(request: NextRequest) {
  const rawId = request.nextUrl.searchParams.get("workspaceId");
  if (!isWorkspaceId(rawId))
    return { error: gophishError("Workspace inválido.", 400) };
  const access = await requireGophishWorkspaceAccess(request, rawId);
  if (access.error) return { error: access.error };
  const workspaceId = databaseWorkspaceId(rawId);
  const { data: membership, error } = await access.client
    .from("pierphish_workspace_members")
    .select("role,custom_role_key")
    .eq("workspace_id", workspaceId)
    .eq("user_id", access.userId)
    .eq("status", "active")
    .maybeSingle();
  if (error)
    return {
      error: gophishError(
        "Não foi possível consultar os cargos. Confira a migração de permissões.",
        503,
      ),
    };
  if (!membership && !access.isAccountAdmin) {
    return {
      error: gophishError("Você não tem acesso a este workspace.", 403),
    };
  }
  const canManage = access.isAccountAdmin || membership?.role === "owner";
  const { roles, error: rolesError } = await listWorkspaceRoles(
    access.client,
    workspaceId,
  );
  if (rolesError)
    return { error: gophishError("Não foi possível carregar os cargos.", 503) };
  const actorRole = roles.find(
    ({ key }) => key === (membership?.custom_role_key ?? membership?.role),
  );
  const permissions = actorRole?.permissions ?? [];
  return { access, workspaceId, canManage, permissions, roles };
}

export async function GET(request: NextRequest) {
  const context = await getRoleContext(request);
  if (context.error) return context.error;
  const { roles, canManage, permissions } = context;
  if (!canManage && !permissions.includes("users.assign")) {
    return gophishError("Você não tem permissão para atribuir cargos.", 403);
  }
  return response({ roles, canManage });
}

export async function PUT(request: NextRequest) {
  const context = await getRoleContext(request);
  if (context.error) return context.error;
  const { access, workspaceId, canManage, roles } = context;
  if (!canManage)
    return gophishError("Somente o proprietário pode configurar cargos.", 403);
  const parsed = saveSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return gophishError("Confira o nome e as permissões do cargo.", 400);
  const {
    key: existingKey,
    name: requestedName,
    permissions: requested,
  } = parsed.data;
  if (
    existingKey &&
    (!roles.some(({ key }) => key === existingKey) || existingKey === "owner")
  ) {
    return gophishError("Este cargo não pode ser editado.", 400);
  }
  const name =
    existingKey && !existingKey.startsWith("custom:")
      ? roles.find(({ key }) => key === existingKey)!.name
      : requestedName;
  const permissions = Array.from(new Set(requested));
  if (
    ((permissions.includes("companies.write") ||
      permissions.includes("companies.delete")) &&
      !permissions.includes("companies.read")) ||
    (permissions.includes("reports.export") &&
      !permissions.includes("reports.read"))
  )
    return gophishError(
      "Selecione também a permissão de visualização da área.",
      400,
    );
  if (
    roles.some(
      (role) =>
        role.key !== existingKey &&
        role.name.toLocaleLowerCase("pt-BR") ===
          name.toLocaleLowerCase("pt-BR"),
    )
  ) {
    return gophishError("Já existe um cargo com esse nome.", 409);
  }
  const key = existingKey ?? `custom:${randomUUID()}`;
  const { error } = await access.client
    .from("pierphish_workspace_roles")
    .upsert({ workspace_id: workspaceId, key, name, permissions });
  if (error?.code === "23505")
    return gophishError("Já existe um cargo com esse nome.", 409);
  if (error) return gophishError("Não foi possível salvar o cargo.", 502);
  await recordAuditEvent(access.client, {
    workspaceId,
    actorUserId: access.userId,
    actorName: access.userLabel,
    action: existingKey ? "workspace.role_updated" : "workspace.role_created",
    resourceType: "workspace_role",
    resourceName: name,
    outcome: "success",
    metadata: { role_after: key, changed_fields: permissions.join(",") },
  });
  return response({ role: { key, name, permissions } });
}

export async function PATCH(request: NextRequest) {
  const context = await getRoleContext(request);
  if (context.error) return context.error;
  const { access, workspaceId, canManage, permissions, roles } = context;
  if (!canManage && !permissions.includes("users.assign"))
    return gophishError("Você não tem permissão para atribuir cargos.", 403);
  const parsed = assignSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return gophishError("Confira a pessoa e o cargo.", 400);
  const { userId, key, currentKey } = parsed.data;
  if (userId === access.userId || key === "owner" || currentKey === "owner") {
    return gophishError(
      "Este cargo não pode ser alterado por este fluxo.",
      403,
    );
  }
  const nextRole = roles.find((role) => role.key === key);
  const previousRole = roles.find((role) => role.key === currentKey);
  if (!nextRole || !previousRole) return gophishError("Cargo inválido.", 400);
  if (
    !canManage &&
    (!key.startsWith("custom:") ||
      !(currentKey === "viewer" || currentKey.startsWith("custom:")) ||
      [...nextRole.permissions, ...previousRole.permissions].some(
        (permission) => !permissions.includes(permission),
      ))
  )
    return gophishError(
      "Você só pode atribuir cargos personalizados com permissões dentro do seu acesso.",
      403,
    );
  const { data: target, error: targetError } =
    await access.client.auth.admin.getUserById(userId);
  if (targetError || !target.user)
    return gophishError("Pessoa não encontrada.", 404);
  const metadata = target.user.app_metadata;
  if (
    target.user.email?.toLowerCase() === "admin@teste.com" ||
    metadata?.is_admin === true ||
    ["admin", "owner", "super_admin"].includes(String(metadata?.role))
  ) {
    return gophishError("O cargo desta conta não pode ser alterado.", 403);
  }
  const isCustom = key.startsWith("custom:");
  const wasCustom = currentKey.startsWith("custom:");
  let update = access.client
    .from("pierphish_workspace_members")
    .update({
      role: isCustom ? "viewer" : key,
      custom_role_key: isCustom ? key : null,
      updated_at: new Date().toISOString(),
    })
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .eq("status", "active")
    .eq("role", wasCustom ? "viewer" : currentKey);
  update = wasCustom
    ? update.eq("custom_role_key", currentKey)
    : update.is("custom_role_key", null);
  const { data, error } = await update.select("id").maybeSingle();
  if (error) return gophishError("Não foi possível atribuir o cargo.", 502);
  if (!data)
    return gophishError(
      "O acesso mudou. Atualize o diretório e tente novamente.",
      409,
    );
  await recordAuditEvent(access.client, {
    workspaceId,
    actorUserId: access.userId,
    actorName: access.userLabel,
    action: "workspace.member_updated",
    resourceType: "user",
    resourceId: userId,
    outcome: "success",
    metadata: { role_before: previousRole.name, role_after: nextRole.name },
  });
  return response({ role: nextRole });
}

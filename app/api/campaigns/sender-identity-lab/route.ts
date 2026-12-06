import { NextRequest, NextResponse } from "next/server";
import {
  databaseWorkspaceId,
  gophishError,
  isWorkspaceId,
  requireGophishWorkspaceAccess,
} from "@/lib/server-gophish";
import { recordAuditEvent } from "@/lib/server-audit";
import {
  listSenderIdentityScenarios,
  runSenderIdentityScenario,
} from "@/lib/sender-identity-lab";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const workspaceId = request.nextUrl.searchParams.get("workspaceId");
  if (!isWorkspaceId(workspaceId))
    return gophishError("Workspace inválido.", 400);
  const access = await requireGophishWorkspaceAccess(request, workspaceId);
  if (access.error) return access.error;
  return NextResponse.json(
    { synthetic: true, scenarios: listSenderIdentityScenarios() },
    { headers: { "Cache-Control": "private, no-store, max-age=0" } },
  );
}

export async function POST(request: NextRequest) {
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return gophishError("Solicitação inválida.", 400);
  }
  const input = body as Record<string, unknown>;
  if (
    Object.keys(input).some(
      (key) => !["workspaceId", "scenarioId"].includes(key),
    ) ||
    !isWorkspaceId(input.workspaceId)
  ) {
    return gophishError("Solicitação inválida.", 400);
  }
  const access = await requireGophishWorkspaceAccess(
    request,
    input.workspaceId,
    true,
  );
  if (access.error) return access.error;
  const result = runSenderIdentityScenario(input.scenarioId);
  if (!result) return gophishError("Cenário indisponível.", 400);
  const recorded = await recordAuditEvent(access.client, {
    workspaceId: databaseWorkspaceId(input.workspaceId),
    actorUserId: access.userId,
    actorName: access.userLabel,
    action: "sender_identity_lab.viewed",
    resourceType: "synthetic_scenario",
    resourceId: result.scenario.id,
    resourceName: result.scenario.title,
    outcome: "success",
  });
  if (!recorded)
    return gophishError("Não foi possível registrar a atividade.", 503);
  return NextResponse.json(result, {
    headers: { "Cache-Control": "private, no-store, max-age=0" },
  });
}

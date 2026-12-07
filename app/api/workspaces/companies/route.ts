import { NextRequest, NextResponse } from "next/server";
import {
  databaseWorkspaceId,
  gophishError,
  isWorkspaceId,
  requireGophishWorkspaceAccess,
} from "@/lib/server-gophish";

export async function GET(request: NextRequest) {
  const workspaceId = request.nextUrl.searchParams.get("workspaceId");
  if (!isWorkspaceId(workspaceId))
    return gophishError("Workspace inválido.", 400);
  const access = await requireGophishWorkspaceAccess(request, workspaceId);
  if (access.error) return access.error;

  const pageSize = 500;
  const companies: Array<{
    id: string;
    workspaceId: string;
    name: string;
    logoUrl: string | null;
    status: "active";
  }> = [];
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await access.client
      .from("pierphish_companies")
      .select("id,name,logo_url")
      .eq("workspace_id", databaseWorkspaceId(workspaceId))
      .eq("status", "active")
      .order("created_at")
      .order("id")
      .range(offset, offset + pageSize - 1);
    if (error)
      return gophishError(
        "Não foi possível carregar as empresas do workspace.",
        503,
      );
    const rows = data ?? [];
    for (const row of rows) {
      companies.push({
        id: row.id,
        workspaceId,
        name: row.name,
        logoUrl:
          typeof row.logo_url === "string" &&
          /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(
            row.logo_url,
          )
            ? row.logo_url
            : null,
        status: "active",
      });
    }
    if (rows.length < pageSize) break;
  }

  return NextResponse.json(
    { companies },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

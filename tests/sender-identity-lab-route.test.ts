import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

const access = vi.hoisted(() => vi.fn());
const audit = vi.hoisted(() => vi.fn());
vi.mock("@/lib/server-gophish", () => ({
  databaseWorkspaceId: (id: string) => id,
  isWorkspaceId: (id: unknown) => id === "primary",
  gophishError: (message: string, status: number) =>
    NextResponse.json({ error: message }, { status }),
  requireGophishWorkspaceAccess: access,
}));
vi.mock("@/lib/server-audit", () => ({ recordAuditEvent: audit }));

import { GET, POST } from "@/app/api/campaigns/sender-identity-lab/route";

describe("sender identity laboratory API", () => {
  beforeEach(() => {
    access.mockReset();
    audit.mockReset();
    access.mockResolvedValue({ client: {}, userId: "user", userLabel: "User" });
    audit.mockResolvedValue(true);
  });

  it("honors workspace authorization before listing examples", async () => {
    access.mockResolvedValue({ error: NextResponse.json({}, { status: 403 }) });
    const response = await GET(
      new NextRequest("http://localhost/api?workspaceId=primary"),
    );
    expect(response.status).toBe(403);
    expect(await response.json()).not.toHaveProperty("scenarios");
  });

  it("rejects extra fields and unknown scenarios", async () => {
    const request = (body: object) =>
      new NextRequest("http://localhost/api", {
        method: "POST",
        body: JSON.stringify(body),
      });
    expect(
      (
        await POST(
          request({
            workspaceId: "primary",
            scenarioId: "display-name",
            recipient: "x@external.com",
          }),
        )
      ).status,
    ).toBe(400);
    expect(
      (await POST(request({ workspaceId: "primary", scenarioId: "unknown" })))
        .status,
    ).toBe(400);
    expect(audit).not.toHaveBeenCalled();
  });

  it("requires manager access and a successful audit before returning a result", async () => {
    audit.mockResolvedValue(false);
    const response = await POST(
      new NextRequest("http://localhost/api", {
        method: "POST",
        body: JSON.stringify({
          workspaceId: "primary",
          scenarioId: "display-name",
        }),
      }),
    );
    expect(response.status).toBe(503);
    expect(access).toHaveBeenCalledWith(expect.anything(), "primary", true);
  });
});

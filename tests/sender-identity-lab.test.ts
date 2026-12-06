import { describe, expect, it } from "vitest";
import {
  listSenderIdentityScenarios,
  runSenderIdentityScenario,
} from "@/lib/sender-identity-lab";

describe("sender identity laboratory", () => {
  it("only returns fixed synthetic examples without sending mail", () => {
    for (const scenario of listSenderIdentityScenarios()) {
      expect(scenario.from).toMatch(/@[a-z0-9.-]+\.test>$/);
      expect(scenario.returnPath).toMatch(/@[a-z0-9.-]+\.test$/);
      expect(runSenderIdentityScenario(scenario.id)).toMatchObject({
        state: "completed",
        synthetic: true,
        message: expect.stringContaining("nenhuma mensagem foi enviada"),
      });
    }
  });

  it("rejects unknown and non-string identifiers", () => {
    expect(runSenderIdentityScenario("unknown")).toBeNull();
    expect(runSenderIdentityScenario({ id: "display-name" })).toBeNull();
  });

  it("does not let callers modify later results", () => {
    const scenario = listSenderIdentityScenarios()[0];
    scenario.from = "outside@example.com";
    scenario.authentication.spf = "falhou";
    expect(runSenderIdentityScenario(scenario.id)?.scenario.from).not.toBe(
      scenario.from,
    );
    expect(
      runSenderIdentityScenario(scenario.id)?.scenario.authentication.spf,
    ).toBe("passou");
  });
});

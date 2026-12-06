/** Fixed educational examples. This module has no transport or external input. */
export type SyntheticAuthResult = "passou" | "falhou" | "indisponível";

export type SenderIdentityScenario = {
  id: string;
  title: string;
  from: string;
  returnPath: string;
  authentication: {
    spf: SyntheticAuthResult;
    dkim: SyntheticAuthResult;
    dmarc: SyntheticAuthResult;
  };
  explanation: string;
};

const scenarios: readonly SenderIdentityScenario[] = [
  {
    id: "display-name",
    title: "Nome de exibição e domínio",
    from: "Equipe Financeira <avisos@exemplo.test>",
    returnPath: "retorno@exemplo.test",
    authentication: { spf: "passou", dkim: "passou", dmarc: "passou" },
    explanation:
      "O nome apresentado é apenas um rótulo. Confira o endereço completo e use um canal conhecido para validar solicitações inesperadas.",
  },
  {
    id: "different-return-domain",
    title: "Domínio de retorno diferente",
    from: "Equipe de Avisos <avisos@exemplo.test>",
    returnPath: "retorno@entrega.test",
    authentication: { spf: "falhou", dkim: "indisponível", dmarc: "falhou" },
    explanation:
      "Domínios diferentes podem ocorrer em serviços legítimos. Investigue o contexto e os resultados de autenticação antes de tirar conclusões.",
  },
  {
    id: "authentication-unavailable",
    title: "Autenticação indisponível",
    from: "Equipe de Avisos <avisos@exemplo.test>",
    returnPath: "retorno@exemplo.test",
    authentication: {
      spf: "indisponível",
      dkim: "indisponível",
      dmarc: "indisponível",
    },
    explanation:
      "Um resultado indisponível não confirma aprovação nem falha. Consulte o responsável pelo ambiente de e-mail.",
  },
];

/** Return copies so callers cannot change the allowlist for later requests. */
export function listSenderIdentityScenarios(): SenderIdentityScenario[] {
  return scenarios.map((scenario) => ({
    ...scenario,
    authentication: { ...scenario.authentication },
  }));
}

export function runSenderIdentityScenario(id: unknown) {
  if (typeof id !== "string") return null;
  const scenario = listSenderIdentityScenarios().find((item) => item.id === id);
  if (!scenario) return null;
  return {
    state: "completed" as const,
    synthetic: true as const,
    message: "Exemplo sintético: nenhuma mensagem foi enviada.",
    scenario,
  };
}

import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { CampaignsNavigation } from "@/components/campaigns/campaigns-navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { listSenderIdentityScenarios } from "@/lib/sender-identity-lab";

const checks = ["spf", "dkim", "dmarc"] as const;
const scenarioList = listSenderIdentityScenarios();

export default async function CampaignLabPage({
  searchParams,
}: {
  searchParams: Promise<{ cenario?: string | string[] }>;
}) {
  const { cenario } = await searchParams;
  const selected =
    scenarioList.find((scenario) => scenario.id === cenario) ?? scenarioList[0];

  return (
    <AuthGuard>
      <DashboardShell activeSection="campaigns" title="Campanhas/Laboratório">
        <CampaignsNavigation current="lab" />
        <div className="mx-auto w-full max-w-[1120px] py-8 sm:py-12">
          <div className="max-w-[720px]">
            <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.03em] text-[var(--ink)] lg:text-[48px]">
              Laboratório de remetentes
            </h1>
            <p className="mt-4 max-w-[65ch] text-base leading-[1.6] text-[var(--text-muted)]">
              Compare endereços de remetente e resultados de autenticação em
              exemplos fictícios. A demonstração não envia e-mails.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-[minmax(200px,1fr)_minmax(0,2fr)]">
            <nav aria-labelledby="lab-scenarios">
              <h2
                id="lab-scenarios"
                className="text-base font-semibold text-[var(--ink)]"
              >
                Cenários
              </h2>
              <ul className="mt-3 divide-y divide-[var(--line)] border-y border-[var(--line)]">
                {scenarioList.map((scenario) => (
                  <li key={scenario.id}>
                    <Link
                      href={`/campanhas/laboratorio?cenario=${scenario.id}`}
                      scroll={false}
                      aria-current={
                        scenario.id === selected.id ? "true" : undefined
                      }
                      className="flex min-h-11 items-center px-3 py-2 text-sm text-[var(--ink)] transition-colors hover:bg-[var(--surface-soft)] focus-visible:bg-[var(--surface-soft)] focus-visible:underline focus-visible:underline-offset-4 focus-visible:outline-none aria-current:bg-[var(--surface-soft)] aria-current:font-semibold aria-current:underline aria-current:decoration-[var(--accent)] aria-current:underline-offset-4"
                    >
                      {scenario.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <section aria-labelledby="lab-example" className="min-w-0">
              <h2
                id="lab-example"
                className="text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]"
              >
                {selected.title}
              </h2>
              <dl className="mt-4 grid gap-4 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] p-5">
                {[
                  { label: "Remetente exibido", value: selected.from },
                  { label: "Endereço de retorno", value: selected.returnPath },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <dt className="text-sm text-[var(--text-muted)]">
                      {label}
                    </dt>
                    <dd className="mt-1 font-mono text-[13px] break-words text-[var(--ink)]">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <h3 className="mt-8 text-base font-semibold text-[var(--ink)]">
                Autenticação simulada
              </h3>
              <dl className="mt-3 grid grid-cols-3 gap-2 border-y border-[var(--line)] py-4 sm:gap-4">
                {checks.map((check) => (
                  <div key={check}>
                    <dt className="text-xs font-medium text-[var(--text-muted)] uppercase">
                      {check}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--ink)] first-letter:uppercase">
                      {selected.authentication[check]}
                    </dd>
                  </div>
                ))}
              </dl>
              <h3 className="mt-8 text-base font-semibold text-[var(--ink)]">
                Como interpretar
              </h3>
              <p className="mt-2 max-w-[65ch] text-base leading-[1.6] text-[var(--text-muted)]">
                {selected.explanation}
              </p>
            </section>
          </div>
        </div>
      </DashboardShell>
    </AuthGuard>
  );
}

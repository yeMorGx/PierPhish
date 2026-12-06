# Simulação de identidade de remetente: diagnóstico e fases

## Estado desta entrega

Há apenas uma base educacional sintética. `GET /api/campaigns/sender-identity-lab?workspaceId=...` lista exemplos fixos para membros autorizados; `POST` aceita somente `workspaceId` e `scenarioId`, exige administrador/proprietário e registra auditoria antes de retornar o resultado. O workspace informado é conferido contra a sessão e não concede acesso por si só. Os resultados SPF, DKIM e DMARC são exemplos inventados, não medições. Nenhuma mensagem é montada ou enviada; não há conexão SMTP, Mailpit, cabeçalho recebido ou execução persistida. Não há interface ainda.

## Diagnóstico do projeto

- A aplicação Next.js usa Supabase Auth com MFA, associação por workspace e RLS. APIs de campanhas usam `requireGophishWorkspaceAccess`; depois da autorização utilizam o cliente de serviço e precisam filtrar por workspace explicitamente.
- O fluxo existente prepara uma prévia, exige confirmação nominal e registra comando em fila. O conector autenticado consulta a fila, verifica novamente os ativos e rejeita páginas que não confirmem ausência de captura de credenciais. Auditoria registra eventos minimizados.
- O Dockerfile do motor especifica GoPhish 0.12.1 por padrão; não foi possível confirmar a versão efetivamente executada. O conector usa os contratos `api/groups/summary`, `api/templates/`, `api/pages/`, `api/smtp/` e `api/campaigns/`. Sua existência no código não confirma compatibilidade ou configuração de uma instalação real.
- Prévia e confirmação atuais não equivalem a comprovação de titularidade do domínio, escopo formal, aprovação independente ou verificação individual de destinatários. Os ativos são comparados por identificador, nome, data e contagem; isso não é uma prova de que todos os destinatários permanecem autorizados. Não usar esse fluxo como implementação dos controles da nova especificação.
- Não foram encontrados neste fluxo um mecanismo de revogação que cancele trabalhos pendentes, normalização de eventos específica deste módulo ou verificação defensiva DNS. A disponibilidade de parada e contratos reais do motor ainda precisa ser comprovada. A auditoria é melhor esforço nas operações existentes; o novo resultado sintético falha se sua auditoria não puder ser gravada.

## Fases restantes e dependências

1. Modelar identidades, comprovação de autorização e escopo com expiração e revogação, aprovação vinculada a uma versão imutável do conteúdo e separação de funções. Usar migrações versionadas, chaves compostas por workspace, RLS e acesso mínimo; testar concorrência e acesso cruzado em banco isolado. Não usar dados do cliente como autorização. Projetar rollback antes da aplicação e preservar os eventos de auditoria.
2. Implementar laboratório privado com cenários fixos e Mailpit, somente após verificar versão, licença e configuração. Bloquear saída SMTP na infraestrutura, testar o bloqueio e não expor serviços publicamente. Nenhum transporte foi adicionado nesta entrega, pois Docker não estava disponível para verificar esse isolamento.
3. Integrar uma nova via de campanha ao conector existente somente quando identidade, autorização, destinatários e aprovação puderem ser revalidados atomicamente antes de enfileirar e novamente antes de cada trabalho. Definir parada e revogação inclusive para itens já reivindicados e reconhecer que mensagens entregues não podem ser recolhidas. Verificar os contratos contra a versão realmente instalada em ambiente isolado; não alterar o caminho existente sem testes de regressão.
4. Acrescentar diagnóstico DNS para domínios autorizados, com estados de ausência e falha explícitos; eventos autenticados e deduplicados; relatórios agregados e exportação minimizada; interface nas campanhas com estados acessíveis e distinção clara entre laboratório, DNS e resultados reais.

Antes de ativar produção: testes de autorização, RLS e concorrência contra banco isolado; testes do conector e de interrupção contra motor de teste; testes de rede do laboratório; revisão de segurança, privacidade e aprovação do cliente. Não foram realizados deploy, migração nem campanhas reais. O módulo novo não habilita envio real; o fluxo preexistente de campanhas mantém seu comportamento e precisa ser avaliado separadamente.

## Reversão e operação

Esta etapa não cria tabelas, variáveis de ambiente ou serviços. Para reverter, remover a rota, o catálogo e seus testes; os eventos de auditoria já existentes seguem a política de retenção do projeto. Não registrar dados reais nem segredos nos cenários. Se a auditoria estiver indisponível, a rota POST responde 503 sem apresentar resultado de execução.

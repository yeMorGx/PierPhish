# Desempenho do PierSec

Revisão dos 31 itens do checklist em 6 de dezembro de 2026. Os estados descrevem as áreas verificadas no repositório. Produção respondeu HTTP 402, o que impediu validar o comportamento do site publicado.

| #   | Pedido                        | Estado e evidência                                                                                                                                                                                                |
| --- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Skeletons                     | Aplicado aos rankings da visão geral. Cinco linhas reservam espaço para os resultados durante a carga e o estado é anunciado por leitor de tela.                                                                  |
| 2   | Imagens e iframes sob demanda | Aplicado aos avatares de pessoas, com dimensões declaradas e decodificação assíncrona. A arte de autenticação mantém prioridade. Iframes interativos ainda precisam de avaliação específica.                      |
| 3   | Debounce na busca             | A busca das pessoas roda em segundo plano com React e filtra toda a lista já carregada. Não há requisição por tecla nas buscas revisadas de risco e usuários.                                                     |
| 4   | Atualização otimista          | Existente para marcar notificações como lidas, com nova consulta em caso de erro. Operações sensíveis exigem confirmação do servidor.                                                                             |
| 5   | Dependências                  | Removida a declaração direta não utilizada de `tailwind-variants`. HeroUI mantém sua dependência transitiva. O lockfile congelado passou na validação do pnpm.                                                    |
| 6   | Divisão do JavaScript         | Aplicado ao modo visual da visão geral e ao leitor de arquivos PowerPoint. Rotas já são divididas pelo Next.js.                                                                                                   |
| 7   | Scripts de terceiros          | Nenhuma integração de analytics, chat ou pixels adiada nesta revisão. O firewall instrumenta o processo do servidor.                                                                                              |
| 8   | Listas longas                 | Aplicado na tela de risco dos dois modos, com 25 pessoas renderizadas por página. O diretório de usuários também tem páginas de 25.                                                                               |
| 9   | Renderizações do React        | A busca de risco evita montar texto quando o campo está vazio, aplica os filtros baratos primeiro e renderiza no máximo 25 pessoas. Não houve perfil representativo em produção.                                  |
| 10  | Fontes                        | Existente. `app/layout.tsx` serve Geist pelo `next/font`, com subset latino. `app/not-found.tsx` tem uma fonte própria.                                                                                           |
| 11  | Formatos de imagem            | Aplicado a sete referências de arte. WebP sem perdas preservou as dimensões e os pixels. Duas imagens idênticas passaram a usar o mesmo arquivo.                                                                  |
| 12  | CDN                           | Produção respondeu HTTP 402. Distribuição e cache na borda não foram verificados.                                                                                                                                 |
| 13  | Compressão HTTP               | Confirmado gzip em respostas GET da página de login e de um arquivo JavaScript no servidor local. A configuração de produção não pôde ser verificada.                                                             |
| 14  | Cache no navegador            | Aplicado cache imutável somente às artes WebP com hash. Os arquivos compilados com hash seguem o cache do Next.js.                                                                                                |
| 15  | Chamadas duplicadas           | Parcial. React Query compartilha notificações e `lib/workspace-exclusions.ts` reúne chamadas simultâneas de exclusões. Os demais fluxos exigem rastreamento autenticado.                                          |
| 16  | Paginação da API              | A visão de risco lê resultados e eventos em lotes ordenados de até 1.000 linhas, com teto de 5.000 por fonte. A visão geral e o detalhe já têm leituras paginadas. Outros endpoints mantêm seus contratos atuais. |
| 17  | Requisições em paralelo       | A lista de exclusões da visão de risco é carregada junto com campanhas, resultados, eventos e logos. A auditoria e o detalhe de campanha já tinham consultas paralelas.                                           |
| 18  | Timeout externo               | A leitura BeePhish tem prazo de 30 segundos desde o commit anterior. Demais clientes externos precisam de avaliação própria, especialmente operações de escrita.                                                  |
| 19  | Streaming de IA               | Não foi localizada geração textual via modelo que possa ser transmitida por tokens.                                                                                                                               |
| 20  | Fila                          | O projeto já tem fila para operações de campanha. Trabalho adicional em e-mails de conta e exportações exige medir duração e definir como a interface recebe o resultado.                                         |
| 21  | Cache Redis                   | Não aplicado. Leituras privadas só devem ser candidatas após identificar consultas lentas e definir chave, escopo e invalidação.                                                                                  |
| 22  | Renderização no servidor      | Parcial. O Next.js gera HTML no build para rotas elegíveis; os dados protegidos dependem da sessão e do workspace no cliente.                                                                                     |
| 23  | Região do servidor e banco    | A região e a latência do caminho de produção não foram verificadas. Nenhuma região foi alterada.                                                                                                                  |
| 24  | Instâncias e balanceamento    | A operação em múltiplas instâncias não foi verificada. `app/api/auth/password-reset/route.ts` tem limitação em memória por instância, que precisa ser considerada ao escalar.                                     |
| 25  | Consultas N+1                 | As leituras revisadas de participantes e resultados já consultam lotes. Sem traces representativos, não há inventário completo.                                                                                   |
| 26  | Índices                       | Migrations já definem índices de workspace em campanhas, resultados e eventos. Faltam estatísticas e planos de execução de uma base representativa antes de propor outros.                                        |
| 27  | Seleção de colunas            | Visão geral, status, apresentação, perfil e risco usam seleção explícita de colunas. Mantidos o escopo de workspace e a compatibilidade com instalações sem `is_test`.                                            |
| 28  | Pool                          | `lib/supabase.ts` mantém um cliente HTTP por módulo. O app não abre conexões PostgreSQL diretas nesse caminho. O pool por trás da API é administrado pelo provedor.                                               |
| 29  | OpenTelemetry                 | Pendente. Não foi configurado coletor de traces, destino ou política de dados.                                                                                                                                    |
| 30  | Web Vitals reais              | Pendente. A medição de campo depende de publicação, tráfego representativo e destino para as métricas.                                                                                                            |
| 31  | Celular e rede lenta          | A medição de produção está bloqueada pelo HTTP 402. A medição sintética local deve ser interpretada como demonstração, sem sessão e dados reais.                                                                  |

## Tamanho dos arquivos

| Recurso                                     |            Antes |           Depois |
| ------------------------------------------- | ---------------: | ---------------: |
| JavaScript inicial da visão geral           |    695.045 bytes |    525.227 bytes |
| JavaScript inicial de `/login`              |    180.008 bytes |    179.884 bytes |
| Arquivos de arte convertidos e deduplicados | 14.102.069 bytes | 10.104.032 bytes |

JavaScript medido pela soma dos arquivos iniciais de cada rota em `app-build-manifest.json`, comprimidos individualmente em gzip. O total das artes corresponde aos arquivos estáticos no repositório; cada página usa apenas parte deles. A comparação de pixels foi feita entre as imagens PNG e os WebP decodificados. Um GET local confirmou `Cache-Control: public, max-age=31536000, immutable` no WebP com hash.

## Lighthouse mobile

Uma execução por versão na visão geral (`/`), com Lighthouse 13.7 e Edge headless, perfil mobile padrão com limitação simulada. A referência é o commit `30dc23e`, construído em uma cópia temporária sem empacotar o standalone. Ambas as versões rodaram com `next start` em modo demonstração, sem Supabase configurado.

| Métrica                              |  Antes | Depois |
| ------------------------------------ | -----: | -----: |
| LCP                                  | 1,51 s | 1,36 s |
| CLS                                  | 0,0012 | 0,0012 |
| Total Blocking Time                  | 2,39 s | 2,27 s |
| Tempo de resposta local do documento |  42 ms |   5 ms |

Uma execução por versão não separa o efeito das alterações da variação do ambiente. O tempo de resposta em localhost não representa TTFB de produção. INP exige interações e não foi medido. O Total Blocking Time continua alto e a execução de scripts foi a maior categoria de trabalho na thread principal.

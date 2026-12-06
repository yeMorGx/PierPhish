# Desempenho do PierSec

Revisão dos 31 itens do checklist em 6 de dezembro de 2026. Os estados descrevem as áreas verificadas no repositório. Produção respondeu HTTP 402, o que impediu validar o comportamento do site publicado.

| #   | Pedido                        | Estado e evidência                                                                                                                                                                                                                                    |
| --- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Skeletons                     | Pendente. `components/ui/skeleton.tsx` existe, mas não há adoção geral; o `AuthGuard` mostra um estado próprio.                                                                                                                                       |
| 2   | Imagens e iframes sob demanda | Parcial. `next/image` já cuida das imagens comuns e a arte de autenticação usa prioridade. As prévias em iframes interativos precisam de avaliação separada.                                                                                          |
| 3   | Debounce na busca             | Não se aplica às buscas revisadas de pessoas e usuários, que filtram em memória. Um atraso não pouparia chamadas de API nesses fluxos.                                                                                                                |
| 4   | Atualização otimista          | Existente para marcar notificações como lidas, com nova consulta em caso de erro. Operações sensíveis exigem confirmação do servidor.                                                                                                                 |
| 5   | Dependências                  | Inspeção estática encontrou `tailwind-variants` sem uso direto, mas a biblioteca continua exigida pelo HeroUI. Os pacotes `@types` são usados pelo TypeScript sem import explícito. Não há ganho de bundle comprovado ao remover a declaração direta. |
| 6   | Divisão do JavaScript         | Aplicado ao modo visual da visão geral e ao leitor de arquivos PowerPoint. Rotas já são divididas pelo Next.js.                                                                                                                                       |
| 7   | Scripts de terceiros          | Nenhuma integração de analytics, chat ou pixels adiada nesta revisão. O firewall instrumenta o processo do servidor.                                                                                                                                  |
| 8   | Listas longas                 | Parcial. O diretório de usuários limita a renderização a 25 registros por página. A tabela de risco ainda precisa de perfil com volume representativo.                                                                                                |
| 9   | Renderizações do React        | A consolidação de participantes ficou linear, mas não houve perfil de renderização que justifique aplicar memoização generalizada.                                                                                                                    |
| 10  | Fontes                        | Existente. `app/layout.tsx` serve Geist pelo `next/font`, com subset latino. `app/not-found.tsx` tem uma fonte própria.                                                                                                                               |
| 11  | Formatos de imagem            | Aplicado a sete referências de arte. WebP sem perdas preservou as dimensões e os pixels. Duas imagens idênticas passaram a usar o mesmo arquivo.                                                                                                      |
| 12  | CDN                           | Produção respondeu HTTP 402. Distribuição e cache na borda não foram verificados.                                                                                                                                                                     |
| 13  | Compressão HTTP               | Confirmado gzip em respostas GET da página de login e de um arquivo JavaScript no servidor local. A configuração de produção não pôde ser verificada.                                                                                                 |
| 14  | Cache no navegador            | Aplicado cache imutável somente às artes WebP com hash. Os arquivos compilados com hash seguem o cache do Next.js.                                                                                                                                    |
| 15  | Chamadas duplicadas           | Parcial. React Query compartilha notificações e `lib/workspace-exclusions.ts` reúne chamadas simultâneas de exclusões. Os demais fluxos exigem rastreamento autenticado.                                                                              |
| 16  | Paginação da API              | Parcial. Leituras do Supabase usam páginas em partes da visão geral e do detalhe. O diretório pagina a exibição e a auditoria limita resultados. Paginar a origem dos agregados exige manter totais completos.                                        |
| 17  | Requisições em paralelo       | Existente em exemplos como `app/api/audit/route.ts` e o detalhe de campanha. A dependência entre obter os IDs e consultar resultados continua necessária.                                                                                             |
| 18  | Timeout externo               | A leitura BeePhish tem prazo de 30 segundos desde o commit anterior. Demais clientes externos precisam de avaliação própria, especialmente operações de escrita.                                                                                      |
| 19  | Streaming de IA               | Não foi localizada geração textual via modelo que possa ser transmitida por tokens.                                                                                                                                                                   |
| 20  | Fila                          | O projeto já tem fila para operações de campanha. Trabalho adicional em e-mails de conta e exportações exige medir duração e definir como a interface recebe o resultado.                                                                             |
| 21  | Cache Redis                   | Não aplicado. Leituras privadas só devem ser candidatas após identificar consultas lentas e definir chave, escopo e invalidação.                                                                                                                      |
| 22  | Renderização no servidor      | Parcial. O Next.js gera HTML no build para rotas elegíveis; os dados protegidos dependem da sessão e do workspace no cliente.                                                                                                                         |
| 23  | Região do servidor e banco    | A região e a latência do caminho de produção não foram verificadas. Nenhuma região foi alterada.                                                                                                                                                      |
| 24  | Instâncias e balanceamento    | A operação em múltiplas instâncias não foi verificada. `app/api/auth/password-reset/route.ts` tem limitação em memória por instância, que precisa ser considerada ao escalar.                                                                         |
| 25  | Consultas N+1                 | As leituras revisadas de participantes e resultados já consultam lotes. Sem traces representativos, não há inventário completo.                                                                                                                       |
| 26  | Índices                       | Migrations já definem índices de workspace em campanhas, resultados e eventos. Faltam estatísticas e planos de execução de uma base representativa antes de propor outros.                                                                            |
| 27  | Seleção de colunas            | Aplicado à visão geral, status, apresentação e perfil. Mantido o filtro do workspace e a compatibilidade com instalações sem `is_test`.                                                                                                               |
| 28  | Pool                          | `lib/supabase.ts` mantém um cliente HTTP por módulo. O app não abre conexões PostgreSQL diretas nesse caminho. O pool por trás da API é administrado pelo provedor.                                                                                   |
| 29  | OpenTelemetry                 | Pendente. Não foi configurado coletor de traces, destino ou política de dados.                                                                                                                                                                        |
| 30  | Web Vitals reais              | Pendente. A medição de campo depende de publicação, tráfego representativo e destino para as métricas.                                                                                                                                                |
| 31  | Celular e rede lenta          | A medição de produção está bloqueada pelo HTTP 402. A medição sintética local deve ser interpretada como demonstração, sem sessão e dados reais.                                                                                                      |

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

# Edição de cargo no diretório

## Direção visual

PierSec organiza os acessos da equipe por workspace. Na tabela original, o rótulo “Diretório do ambiente” repetia o título, os cargos e avatares disputavam a atenção e as datas quebravam em duas linhas. A revisão manteve a tabela e usou texto simples para os cargos, avatares neutros e datas numéricas. No diálogo, a ação principal é **Salvar cargo** e a descrição abaixo do seletor indica o que o cargo permite no workspace.

Revisão baseada no [Unslop](https://github.com/heydamir/unslop), de Damir Sokolovsky (CC BY 4.0).

## Verificação

- Duas rodadas no Chrome local, com dados de demonstração, em 1440 e 390 px. A segunda rodada incluiu o indicador do seletor, o rótulo do workspace e a seleção de Visualizador.
- Nas áreas alteradas, a tipografia, o espaçamento e as bordas estabelecem a hierarquia. Os controles usam os tokens do produto. O diálogo tem foco visível por mudança de fundo ou sublinhado, sem contorno ou sombra decorativa. O contraste calculado do texto secundário sobre o painel é 5,45:1 no tema claro e 7,00:1 no escuro padrão.
- TypeScript, Prettier e `git diff --check` aprovados. As capturas verificam a apresentação no tema claro e a resposta do diálogo à seleção. O salvamento com conta real e a consulta de empresas com perfil Visualizador dependem de conferência no ambiente publicado.

## Capturas

- [Desktop, 1440 px](.design/screens/editar-cargo-1440.png)
- [Mobile, 390 px](.design/screens/editar-cargo-390.png)

# Cargos configuráveis

## Direção visual

A aba **Cargos** usa a tabela de usuários como ponto de partida visual: superfícies neutras, bordas finas e um botão principal. No desktop, a lista de cargos fica ao lado das permissões. No celular, um seletor substitui a lista para manter os controles visíveis. As permissões são organizadas em **O que pode ver** e **O que pode fazer**. O diretório apresenta os mesmos grupos antes da atribuição.

As permissões se aplicam ao workspace selecionado. Proprietário mantém o acesso necessário para administrar cargos. A opção de atribuição delegada permite atribuir cargos personalizados com permissões dentro do acesso de quem atribui. A leitura de empresas controla o diretório de empresas. A exportação controla os fluxos de apresentação do PierSec.

## Verificação

- Chrome local com dados de demonstração, em 1440 e 390 px. Após a primeira revisão, o seletor substituiu a lista no celular. As imagens registram o tema claro.
- A área nova usa os tokens existentes, ação principal em cor sólida e foco visível por fundo ou sublinhado. O contraste dos tokens de texto secundário permanece 5,45:1 no tema claro e 7,00:1 no escuro padrão. Sem dados reais nas capturas.
- Na etapa de implementação, TypeScript, formatação, análise sintática da migração e `git diff --check` passaram. A aplicação no banco foi verificada separadamente, conforme registro abaixo.

## Capturas de cargos

- [Desktop, 1440 px](.design/screens/permissoes-cargos-1440.png)
- [Mobile, 390 px](.design/screens/permissoes-cargos-390.png)

## Aplicação no Supabase

Em 7 de dezembro de 2026, o Supabase PierPhish de produção aplicou e registrou a migração `20261207155338_add_workspace_roles`. Foram conferidos a chave estrangeira, o RLS, os grants e a resolução de acesso de membro ativo e não membro sob o papel autenticado. Os vínculos existentes foram preservados. A aplicação da migração foi confirmada no banco. O fluxo de administração no site publicado ainda não passou por validação com conta real.

## Empresas na Visão geral e edição de permissões no diálogo

O filtro de empresas da Visão geral usa uma consulta de leitura restrita ao workspace. A página Empresas mantém sua permissão específica. O diálogo Editar cargo usa as mesmas caixas de seleção da aba Cargos e informa que salvar as permissões afeta todas as pessoas com o cargo selecionado. Atribuir o cargo à pessoa continua sendo uma ação separada.

A correção mantém o visual do PierSec, com superfícies neutras, bordas finas, controles nativos com estilo e foco visível. O texto secundário do painel usa os mesmos tokens já medidos, com contraste de 5,45:1 no tema claro e 7,00:1 no escuro padrão. Os dados de demonstração usados nas capturas são fictícios.

- [Diálogo em desktop, 1440 px](.design/screens/editar-permissoes-modal-1440.png)
- [Diálogo no celular, 390 px](.design/screens/editar-permissoes-modal-390.png)

Foram conferidos os controles do diálogo no Chrome local, incluindo a ativação de **Salvar permissões** ao alterar uma opção. A nova consulta da Visão geral ainda precisa ser conferida no site publicado com uma conta de membro.

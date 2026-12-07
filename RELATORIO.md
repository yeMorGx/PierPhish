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

## Protótipo de Campanhas — 2026-12-07

O protótipo faz da lista a entrada de Campanhas e reúne resultado, público, perfil e atividade no detalhe. Materiais agrupa grupos, modelos, páginas e perfis. Configuração apresenta Conexão e Laboratório. A revisão usa quatro etapas com dados fictícios e termina na própria demonstração. O protótipo é estático, com tema claro e sem integração com a aplicação publicada.

O ponto de destaque é o resultado do envio. O exemplo de falha distingue aceitação pelo servidor, falhas e pendências, informa a causa registrada e abre o perfil de envio. O exemplo de histórico incompleto sinaliza a ausência da informação. No celular, o resultado e os dados da campanha vêm antes da atividade.

A interface usa uma cor de acento, tokens de cor, bordas finas, superfícies neutras e foco por fundo e sublinhado. O contraste calculado do texto secundário é superior a 4,5:1 sobre as superfícies claras. As telas alternam tabela, formulário e detalhe conforme a tarefa. Os exemplos estão identificados como demonstração.

Validação no Chrome local em 1440 e 390 px. O roteiro conferiu filtro de estado, navegação de volta com filtro preservado, detalhe da falha, abertura do perfil, configuração, quatro etapas, preservação do nome e bloqueio da conclusão antes da revisão. O roteiro verificou ausência de rolagem horizontal nas telas capturadas. As etapas e os materiais representam escolhas fixas da demonstração. Integração com dados reais, permissões e tema escuro ficam para a etapa de produção.

- [Abrir o protótipo](.design/campanhas-prototipo/index.html)
- [Lista no desktop](.design/screens/campanhas-prototipo-lista-desktop.png)
- [Detalhe no desktop](.design/screens/campanhas-prototipo-detalhe-desktop.png)
- [Detalhe no celular](.design/screens/campanhas-prototipo-detalhe-celular.png)
- [Revisão no celular](.design/screens/campanhas-prototipo-revisao-celular.png)

Direção baseada no [Unslop, de Damir Sokolovsky](https://github.com/heydamir/unslop) (CC BY 4.0).

### Revisão visual do protótipo de Campanhas

A estrutura de referência foi o próprio PierPhish. A barra de ícones e o cabeçalho seguem o DashboardShell. O menu de Campanhas mantém os nove destinos e a divisão Acompanhar, Preparar e Configurar. A lista voltou a ocupar um painel com borda e manteve as métricas de envio e interação em desktop. No celular, a lista concentra o nome, o resultado e o início. Os dados complementares ficam no detalhe.

Os ícones usam a família Lucide já presente no app. A navegação usa um acento para o item ativo, bordas finas e cores definidas em tokens. A demonstração segue com dados fictícios e tema claro. As mesmas capturas mostram a versão revisada.

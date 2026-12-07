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

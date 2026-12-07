# Enviar uma campanha do zero no PierPhish

Este guia acompanha as telas atuais de Campanhas. Use-o somente em um ambiente de treinamento autorizado e com um público aprovado para o exercício.

## Antes de começar

Tenha à mão:

- A autorização para executar o exercício neste ambiente.
- O grupo de destinatários aprovado e revisado.
- Um modelo de e-mail com link rastreável.
- Uma página de destino que não capture credenciais.
- Um perfil de envio configurado e verificado.
- O endereço público HTTPS de rastreamento que encaminha os cliques ao ambiente conectado.

Você pode cadastrar grupos, modelos, páginas e perfis nas áreas de **Preparar**. Se ainda não existe um recurso, crie-o antes de iniciar. A tela de campanha também tem links para abrir o cadastro em outra aba.

## 1. Abra a criação

1. Entre no workspace correto do PierSec.
2. Abra **Campanhas** pela barra lateral.
3. Clique em **Nova campanha**.

O formulário tem quatro etapas: **Conteúdo**, **Público**, **Agenda** e **Revisão**.

## 2. Configure o conteúdo

Na etapa **Conteúdo**, preencha e selecione:

1. **Nome da campanha** — escolha um nome que ajude a reconhecer o exercício depois.
2. **Modelo de e-mail** — selecione a mensagem. O PierSec verifica se há um link rastreável para associar cliques aos destinatários.
3. **Página de destino** — escolha a página que abre depois do clique. Páginas configuradas para capturar credenciais ficam bloqueadas.
4. **Perfil de envio** — selecione o perfil que será usado. As credenciais permanecem no ambiente conectado.
5. **Endereço público de rastreamento** — informe o endereço HTTPS que encaminha os links ao serviço conectado. Não use o endereço administrativo nem a porta 3333.

Quando o formulário liberar o botão, clique em **Continuar para público**. Se o botão permanecer desativado, confira os campos acima e o estado da conexão.

## 3. Escolha o público

1. Marque os grupos autorizados para este exercício.
2. Confira a quantidade estimada que aparece no título **Grupos**.
3. Remova qualquer grupo que não faça parte do público aprovado.
4. Clique em **Continuar para agenda**.

A estimativa corresponde aos destinatários incluídos nos grupos selecionados. Confira o total com a autorização antes de continuar.

## 4. Defina quando enviar

Em **Quando enviar**, escolha uma opção:

- **Assim que a conexão buscar** — a ordem entra na fila e pode começar quando o serviço conectado buscá-la, normalmente em até 30 segundos.
- **Agendar data e hora** — informe o início. Se necessário, também defina **Enviar até** como limite opcional.

Confira a data e o horário, especialmente quando usar agendamento. Depois, clique em **Revisar e conferir**.

## 5. Revise antes de confirmar

A prévia mostra:

- Nome da campanha.
- Grupos e estimativa de destinatários.
- Modelo de e-mail.
- Endereço de rastreamento.
- Página selecionada e indicação de que não captura credenciais.
- Perfil de envio.
- Horário de início e prazo, se definido.
- Validade da prévia.

Confira cada item. A prévia expira no horário indicado. Se expirar, volte à agenda e gere outra.

Para prosseguir, marque **Confirmo que tenho autorização para executar esta campanha neste ambiente de treinamento** e deslize **Deslize para confirmar a campanha**. Essa confirmação registra uma ordem de uso único na fila. Com início imediato, o envio pode começar quando a conexão buscar a ordem.

Use **Cancelar prévia** para descartar a revisão e voltar à etapa de agenda.

## 6. Confira o que aconteceu

Depois da confirmação:

- **Campanha criada** indica que o pedido foi registrado; consulte os números para saber o resultado do envio.
- **Enviados** conta mensagens aceitas pelo servidor de e-mail. Esse número não confirma que chegaram à caixa de entrada.
- **Falhas** conta mensagens recusadas durante o envio. Abra a campanha para consultar a causa disponível e o perfil envolvido.
- **Na fila** ou **Em andamento** indica que o processamento ainda pode estar ocorrendo.
- **Atividade** mostra as solicitações confirmadas, grupos, estimativa e resultado registrado.

Acesse **Campanhas** para acompanhar o estado e abra uma campanha para consultar suas métricas. Acesse **Atividade** para conferir a solicitação e o resultado.

Se houver falha de autenticação, revise a configuração do perfil de envio antes de planejar outra execução. Não confirme novamente sem verificar o resultado da ordem anterior, para evitar repetição.

## Se algo não funcionar

- **Sem grupos na lista** — crie ou sincronize um grupo autorizado em **Preparar → Grupos**.
- **Sem modelo ou link rastreável** — escolha ou corrija um modelo em **Preparar → Modelos de e-mail**.
- **Página bloqueada** — selecione uma página sem captura de credenciais em **Preparar → Páginas de destino**.
- **Perfil ausente** — configure um perfil em **Preparar → Perfis de envio**.
- **Conexão indisponível** — abra **Configurar → Conexão** e peça ao administrador do ambiente para verificar o serviço.
- **Falhas no envio** — abra os detalhes da campanha e use a causa registrada para revisar o perfil antes de repetir qualquer ação.

O envio só começa após a confirmação explícita da prévia. Uma confirmação pode colocar a ordem na fila para execução imediata ou agendada.
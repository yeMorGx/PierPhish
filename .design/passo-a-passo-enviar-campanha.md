# Enviar uma campanha do zero no PierPhish

Este guia acompanha as telas atuais de Campanhas. Use-o somente em um ambiente de treinamento autorizado e com um público aprovado para o exercício.

## Preparar os recursos da campanha

Você pode preparar os itens antes de criar a campanha, pelas áreas do grupo **Preparar** no menu de Campanhas. O formulário envia o cadastro pela conexão privada e registra responsável, horário e resultado no histórico.

### Criar um grupo de destinatários

1. Abra **Campanhas → Grupos**.
2. Clique em **Novo grupo**.
3. Dê um nome que identifique o público autorizado.
4. Adicione as pessoas uma a uma ou clique em **Importar CSV**.
5. Para importar, use um arquivo com cabeçalho `email,nome,sobrenome,cargo`. O sistema também aceita ponto e vírgula como separador.
6. Confira os endereços e a contagem exibida. O formulário aceita até 500 pessoas por grupo.
7. Clique em **Criar grupo** e aguarde a confirmação do ambiente.

O CSV e os campos do grupo não devem conter senhas. Inclua somente pessoas autorizadas para o treinamento. Os endereços são enviados pela conexão privada em uma fila temporária protegida e removidos dessa fila após o processamento.

### Criar um modelo de e-mail

1. Abra **Campanhas → Modelos de e-mail**.
2. Clique em **Novo modelo**.
3. Informe um nome para reconhecer o modelo depois.
4. Preencha o **Assunto**.
5. Escreva o **Conteúdo HTML**. A prévia ao lado usa um ambiente isolado.
6. Se quiser, preencha também a versão em **Texto simples**.
7. Inclua um link com `href="{{.URL}}"`. Esse endereço permite associar os cliques à campanha.
8. Para inserir o link pelo formulário, use **Inserir link rastreável**. O status abaixo do editor informa se o link foi encontrado.
9. Confira a prévia e clique em **Criar modelo**.

O modelo é a mensagem recebida. A página que abre depois do clique é cadastrada separadamente. Você também pode usar `{{.FirstName}}`, `{{.LastName}}`, `{{.Email}}` e `{{.URL}}` no conteúdo.

### Criar uma página de destino

1. Abra **Campanhas → Páginas de destino**.
2. Clique em **Nova página**.
3. Informe um nome para identificar a página.
4. Cole ou escreva o **Conteúdo HTML**.
5. Confira a prévia isolada.
6. Clique em **Criar página**.

As páginas de destino são estáticas. Formulários, campos de entrada, scripts e captura de credenciais são bloqueados. Para visualizar estilos na prévia, inclua o CSS em um bloco `<style>`. A página publicada aceita folhas CSS externas por HTTPS, mas elas não são carregadas na prévia local.

### Criar um perfil de envio

1. Abra **Campanhas → Perfis de envio**.
2. Clique em **Novo perfil**.
3. Informe um nome para identificar o perfil.
4. Preencha **Servidor SMTP · host:porta**, como `smtp.empresa.com:587`.
5. Preencha **Remetente** com o nome e endereço autorizados para o treinamento.
6. Se o servidor exigir autenticação, informe o **Usuário SMTP** e a **Senha SMTP**. Se preencher um, preencha o outro. Ambos podem ficar vazios quando o servidor não exige autenticação.
7. Clique em **Criar perfil** e aguarde a confirmação do ambiente.

Use dados SMTP fornecidos pelo administrador do ambiente. A senha é cifrada para a conexão privada e não aparece no histórico. O PierSec mantém a validação do certificado ativa. Confira com o administrador se o perfil pode enviar antes de selecionar uma campanha.

### Verificar a conexão

Se os cadastros não carregarem ou o botão de criação continuar desativado:

1. Abra **Campanhas → Conexão**.
2. Confira se existe um ambiente conectado e disponível.
3. Se o site pedir atualização do conector, solicite essa ação ao administrador.
4. Volte ao cadastro e tente novamente depois da confirmação da conexão.

O botão de criar pode continuar desativado enquanto a conexão está indisponível, o perfil não tem os campos obrigatórios ou o modelo ainda não tem link rastreável.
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
5. **Domínio público dos links** — informe o domínio HTTPS já configurado para chegar ao serviço conectado. A pessoa abre o link nesse domínio; o serviço registra o clique e exibe o HTML da página selecionada. O endereço do site, sozinho, não configura esse encaminhamento. Se não souber o domínio, peça ao administrador do ambiente.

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
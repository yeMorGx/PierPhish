const content = document.querySelector("#content");
const campaigns = [
  {
    id: "recusa",
    name: "Simulação de dezembro",
    status: "Falha de envio",
    accepted: 0,
    failures: 5,
    pending: 0,
    time: "07/12 · 14:11",
    issue: "O serviço de envio recusou a autenticação do perfil.",
  },
  {
    id: "parcial",
    name: "Treinamento de novembro",
    status: "Envio parcial",
    accepted: 8,
    failures: 2,
    pending: 0,
    time: "20/11 · 10:00",
  },
  {
    id: "aceito",
    name: "Piloto interno",
    status: "Envio concluído",
    accepted: 12,
    failures: 0,
    pending: 0,
    time: "10/11 · 09:30",
  },
  {
    id: "fila",
    name: "Exercício de janeiro",
    status: "Na fila",
    accepted: 0,
    failures: 0,
    pending: 5,
    time: "12/01 · 10:00",
  },
];
const materials = {
  grupos: ["Grupos", "Equipes de teste", "5 destinatários fictícios"],
  modelos: [
    "Modelos de e-mail",
    "Comunicado de treinamento",
    "Assunto: Exercício interno de segurança",
  ],
  paginas: [
    "Páginas de destino",
    "Página educativa",
    "Página de orientação sobre a simulação",
  ],
  perfis: [
    "Perfis de envio",
    "Treinamento interno",
    "Remetente fictício: treinamento@example.test",
  ],
};
const steps = ["Público", "Conteúdo", "Remetente e horário", "Revisão"];
let step = 0;
const draft = { name: "Exercício interno", time: "2026-12-09T10:00" };
const filters = { search: "", status: "" };

function heading(title, description, action = "") {
  return `<header><div><h1>${title}</h1><p class="muted">${description}</p></div>${action}</header>`;
}
function back(path, name) {
  return `<a class="back" href="#${path}">Voltar para ${name}</a>`;
}
function rows(values) {
  return `<dl>${values.map(([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join("")}</dl>`;
}
function escapeText(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML.replaceAll('"', "&quot;");
}
function overview() {
  content.innerHTML =
    heading(
      "Campanhas",
      "Consulte o estado e o resultado dos envios.",
      '<a class="button primary" href="#nova">Nova campanha</a>',
    ) +
    `<div class="toolbar"><input id="search" type="search" aria-label="Buscar campanha" placeholder="Buscar campanha">
    <select id="status" aria-label="Estado"><option value="">Todos os estados</option>
    ${campaigns.map(({ status }) => `<option>${status}</option>`).join("")}</select></div>
    <table><thead><tr><th scope="col">Campanha</th><th scope="col">Resultado</th><th scope="col">Horário</th></tr></thead><tbody></tbody></table>
    <p class="muted" id="empty" role="status" hidden>Nenhuma campanha encontrada.</p>`;
  const search = content.querySelector("#search");
  const status = content.querySelector("#status");
  search.value = filters.search;
  status.value = filters.status;
  function filter() {
    filters.search = search.value;
    filters.status = status.value;
    const visible = campaigns.filter(
      (item) =>
        item.name.toLowerCase().includes(search.value.trim().toLowerCase()) &&
        (!status.value || status.value === item.status),
    );
    content.querySelector("tbody").innerHTML = visible
      .map(
        (item) =>
          `<tr><td><a href="#detalhe/${item.id}">${item.name}</a></td>
      <td>${item.status}<small>${item.pending ? "Aguardando processamento" : `${item.accepted} aceitos · ${item.failures} falhas`}</small></td>
      <td>${item.time}</td></tr>`,
      )
      .join("");
    content.querySelector("#empty").hidden = visible.length > 0;
  }
  search.addEventListener("input", filter);
  status.addEventListener("change", filter);
  filter();
}
function detail(item) {
  const issue =
    item.issue ||
    (item.failures ? "O motivo das falhas não consta no histórico." : "");
  content.innerHTML =
    back("campanhas", "Campanhas") +
    heading(item.name, item.time) +
    `<div class="split">

      <section class="surface"><h2>${item.status}</h2>
        <div class="metrics">${[
          ["Aceitos pelo servidor", item.accepted],
          ["Falhas", item.failures],
          ["Pendentes", item.pending],
        ]
          .map(
            ([label, value]) =>
              `<dl><div><dt>${label}</dt><dd>${value}</dd></div></dl>`,
          )
          .join("")}</div>
        ${issue ? `<p>${issue}</p>` : ""}
        ${item.issue ? '<p><a href="#materiais/perfis">Ver perfil de envio</a></p>' : ""}
      </section>
      <section class="timeline"><h2>Atividade</h2>${rows([
        [item.time, "Confirmação registrada"],
        ["Resultado do envio", item.status],
      ])}</section>
    <section class="campaign-data"><h2>Dados da campanha</h2>${rows([
      ["Grupo", "Equipes de teste"],
      ["Total de destinatários", item.accepted + item.failures + item.pending],
      ["Perfil de envio", "Treinamento interno"],
      [
        "Remetente no histórico",
        item.id === "recusa" ? "treinamento@example.test" : "Não registrado",
      ],
    ])}</section></div>`;
}
function wizard(moveFocus) {
  const fields = [
    '<label class="field">Nome da campanha<input id="campaign-name" maxlength="80" required></label><label class="field">Grupo<select><option>Equipes de teste · 5 destinatários</option></select></label>',
    '<label class="field">Modelo<select><option>Comunicado de treinamento</option></select></label><label class="field">Página<select><option>Página educativa</option></select></label>',
    '<label class="field">Perfil de envio<select><option>Treinamento interno</option></select></label><label class="field">Horário de Brasília<input id="campaign-time" type="datetime-local" required></label>',
    rows([
      ["Nome", escapeText(draft.name)],
      ["Público", "Equipes de teste · 5 destinatários fictícios"],
      ["Modelo", materials.modelos[1]],
      ["Página", materials.paginas[1]],
      ["Remetente", "treinamento@example.test"],
      ["Horário de Brasília", escapeText(draft.time.replace("T", " "))],
    ]) +
      '<label class="confirm"><input type="checkbox" id="reviewed">Revisei os dados da simulação</label>',
  ];
  content.innerHTML =
    back("campanhas", "Campanhas") +
    heading(
      "Nova campanha",
      "Prévia com dados fictícios. Nenhum e-mail será enviado.",
    ) +
    `<ol class="steps" aria-label="Etapas">${steps
      .map(
        (label, index) =>
          `<li ${index === step ? 'aria-current="step"' : ""}>${index + 1}. ${label}</li>`,
      )
      .join("")}</ol>
    <form class="surface"><fieldset><legend tabindex="-1">${steps[step]}</legend>${fields[step]}</fieldset>
    <div class="actions">${step ? '<button type="button" id="previous">Voltar</button>' : ""}
    <button class="primary" type="submit" ${step === 3 ? "disabled" : ""}>${step === 3 ? "Concluir demonstração" : "Continuar"}</button></div>
    </form>`;
  const form = content.querySelector("form");
  const name = form.querySelector("#campaign-name");
  const time = form.querySelector("#campaign-time");
  const check = form.querySelector("#reviewed");
  if (name) {
    name.value = draft.name;
    name.addEventListener("input", () => {
      draft.name = name.value;
    });
  }
  if (time) {
    time.value = draft.time;
    time.addEventListener("input", () => {
      draft.time = time.value;
    });
  }
  check?.addEventListener("change", () => {
    form.querySelector('[type="submit"]').disabled = !check.checked;
  });
  form
    .querySelector("#previous")
    ?.addEventListener("click", () => wizardAt(step - 1));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (name && !name.value.trim()) {
      name.setCustomValidity("Informe o nome da campanha.");
      name.reportValidity();
      name.addEventListener("input", () => name.setCustomValidity(""), {
        once: true,
      });
      return;
    }
    if (step < 3) wizardAt(step + 1);
    else if (check.checked) location.hash = "demonstracao";
  });
  if (moveFocus) form.querySelector("legend").focus();
}
function wizardAt(next) {
  step = next;
  wizard(true);
}
function render() {
  const [section, id] = location.hash.slice(1).split("/");
  const active = ["materiais", "configuracao"].includes(section)
    ? section
    : "campanhas";
  for (const link of document.querySelectorAll("nav a")) {
    if (link.hash === "#" + active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (section === "nova") {
    step = 0;
    wizard(false);
  } else if (section === "demonstracao") {
    content.innerHTML =
      back("campanhas", "Campanhas") +
      heading(
        "Revisão concluída",
        "A demonstração terminou. Nenhum e-mail foi enviado.",
      ) +
      '<a class="button" href="#detalhe/recusa">Ver exemplo de falha de envio</a>';
  } else if (section === "detalhe") {
    const item = campaigns.find((entry) => entry.id === id);
    if (item) detail(item);
    else
      content.innerHTML =
        back("campanhas", "Campanhas") +
        heading("Campanha indisponível", "O exemplo solicitado não existe.");
  } else if (section === "materiais") {
    if (Object.hasOwn(materials, id)) {
      const [title, example, description] = materials[id];
      content.innerHTML =
        back("materiais", "Materiais") +
        heading(title, "Material de demonstração") +
        `<section class="surface"><h2>${example}</h2><p>${description}</p></section>`;
    } else {
      content.innerHTML =
        heading(
          "Materiais",
          "Consulte os recursos usados na preparação da campanha.",
        ) +
        `<ul class="links">${Object.entries(materials)
          .map(
            ([key, [label, example]]) =>
              `<li><a href="#materiais/${key}">${label}</a><span class="muted">${example}</span></li>`,
          )
          .join("")}</ul>`;
    }
  } else if (section === "configuracao") {
    content.innerHTML =
      heading("Configuração", "Consulte a conexão de envio e o laboratório.") +
      '<div class="split"><section class="surface"><h2>Conexão</h2><p>Ambiente de demonstração. Nenhum serviço conectado.</p></section><section class="surface"><h2>Laboratório</h2><p>Área para exemplos de treinamento e leitura de resultados simulados.</p></section></div>';
  } else overview();
  content.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
render();

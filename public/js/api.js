export async function api(caminho, dados, metodo = 'POST') {
  const opcoes = dados === undefined ? {} : {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  };
  const resposta = await fetch('/api/' + caminho, opcoes);
  const conteudo = await resposta.json();
  if (!resposta.ok) throw new Error(conteudo.erro || 'Falha na operação.');
  return conteudo;
}

export function escrever(form, mensagem, erro = false) {
  const status = form.querySelector('.feedback');
  status.textContent = mensagem;
  status.classList.toggle('erro', erro);
}

export async function processar(botao, acao) {
  botao.disabled = true;
  try {
    await acao();
  } finally {
    botao.disabled = false;
  }
}

export function elemento(tag, conteudo, classe) {
  const item = document.createElement(tag);
  if (conteudo !== undefined) item.textContent = conteudo;
  if (classe) item.className = classe;
  return item;
}

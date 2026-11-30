import { api, elemento, processar } from './api.js';

export function iniciarChat() {
  const dialog = document.querySelector('#chat-dialog');
  const chat = document.querySelector('#chat-log');
  const modo = document.querySelector('#chat-modo');
  const form = document.querySelector('#chat-form');
  const input = form.elements.mensagem;
  const enviar = form.querySelector('[type="submit"]');

  function adicionar(texto, classe) {
    const mensagem = elemento('p', texto, classe);
    chat.append(mensagem);
    chat.scrollTop = chat.scrollHeight;
    return mensagem;
  }

  document.querySelectorAll('[data-chat]').forEach(botao => {
    botao.addEventListener('click', () => {
      dialog.showModal();
      input.focus();
    });
  });

  document.querySelectorAll('.chat-sugestoes button').forEach(botao => {
    botao.addEventListener('click', () => {
      if (enviar.disabled) return;
      input.value = botao.textContent;
      form.requestSubmit(enviar);
    });
  });

  form.addEventListener('submit', evento => {
    evento.preventDefault();
    const mensagem = input.value.trim();
    if (!mensagem || enviar.disabled) return;
    adicionar(mensagem, 'visitor');
    input.value = '';
    const aguardando = adicionar('Lia está respondendo…');
    processar(enviar, async () => {
      try {
        const dados = await api('chat', { mensagem });
        aguardando.remove();
        adicionar(dados.resposta);
        modo.textContent = {
          gemini: 'Conectada ao Gemini',
          demo: 'Modo demonstração · respostas locais',
          'demo-indisponivel': 'Gemini indisponível · respostas locais'
        }[dados.modo];
      } catch (erro) {
        aguardando.remove();
        adicionar(erro.message);
      }
      if (dialog.open && document.activeElement === document.body) input.focus();
    });
  });
}

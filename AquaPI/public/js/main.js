import { iniciarPainel } from './painel.js';
import { iniciarPedidos } from './pedidos.js';
import { iniciarChat } from './chat.js';

document.querySelectorAll('[data-close]').forEach(botao => {
  botao.addEventListener('click', () => botao.closest('dialog').close());
});

iniciarPainel();
iniciarPedidos();
iniciarChat();

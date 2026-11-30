import { api, elemento, escrever, processar } from './api.js';

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export async function iniciarPedidos() {
  const catalogo = document.querySelector('#catalogo');
  const dialog = document.querySelector('#pedido-dialog');
  const form = document.querySelector('#pedido');
  const consulta = document.querySelector('#consulta');
  const ver = document.querySelector('#ver-pedido');
  const cancelar = document.querySelector('#cancelar-pedido');
  let produto;
  let protocolo;
  let emailCriado;

  function mostrarPedido(pedido) {
    const status = pedido.status === 'aberto' ? 'em aberto' : 'cancelado';
    escrever(consulta, 'Pedido #' + pedido.id + ' · ' + pedido.produto + ' · ' + status + '.');
    cancelar.hidden = pedido.status !== 'aberto';
  }

  form.addEventListener('submit', evento => {
    evento.preventDefault();
    const campos = Object.fromEntries(new FormData(form));
    processar(evento.submitter, async () => {
      ver.hidden = true;
      try {
        const pedido = await api('pedidos', { ...campos, produto });
        protocolo = pedido.id;
        emailCriado = campos.email;
        escrever(form, 'Solicitação registrada. Seu protocolo é #' + protocolo + '.');
        ver.hidden = false;
        form.reset();
      } catch (erro) {
        escrever(form, erro.message, true);
      }
    });
  });

  ver.addEventListener('click', () => {
    dialog.close();
    consulta.elements.id.value = protocolo;
    consulta.elements.email.value = emailCriado;
    cancelar.hidden = true;
    escrever(consulta, '');
    location.hash = 'pedidos';
    consulta.elements.id.focus();
  });

  function consultar(cancelamento, botao) {
    const dados = {
      id: consulta.elements.id.valueAsNumber,
      email: consulta.elements.email.value
    };
    cancelar.hidden = true;
    const respostaAtual = () => dados.id === consulta.elements.id.valueAsNumber &&
      dados.email === consulta.elements.email.value;
    processar(botao, async () => {
      try {
        const pedido = await api(
          cancelamento ? 'pedidos/cancelamento' : 'pedidos/consulta',
          dados, cancelamento ? 'PATCH' : 'POST'
        );
        if (respostaAtual()) mostrarPedido(pedido);
      } catch (erro) {
        if (respostaAtual()) escrever(consulta, erro.message, true);
      }
    });
  }

  consulta.addEventListener('input', () => {
    cancelar.hidden = true;
    escrever(consulta, '');
  });
  consulta.addEventListener('submit', evento => {
    evento.preventDefault();
    consultar(false, evento.submitter);
  });
  cancelar.addEventListener('click', () => {
    if (consulta.reportValidity() && window.confirm('Cancelar esta solicitação simulada?')) consultar(true, cancelar);
  });

  try {
    const produtos = await api('produtos');
    catalogo.replaceChildren(...produtos.map(plano => {
      const card = elemento('article', undefined, 'card plan');
      const preco = elemento('p', moeda.format(plano.centavos / 100) + ' ', 'price');
      preco.append(elemento('small', '/ mês'));
      const solicitar = elemento('button', 'Solicitar', 'button secondary');
      solicitar.setAttribute('aria-label', 'Solicitar ' + plano.nome);
      solicitar.addEventListener('click', () => {
        produto = plano.id;
        form.reset();
        escrever(form, '');
        ver.hidden = true;
        document.querySelector('#plano-escolhido').textContent = plano.nome + ' · ' + moeda.format(plano.centavos / 100);
        dialog.showModal();
      });
      card.append(elemento('h3', plano.nome), elemento('p', plano.descricao), preco, solicitar);
      return card;
    }));
  } catch {
    catalogo.replaceChildren(elemento('p', 'Não foi possível carregar o catálogo. Recarregue a página.'));
  }
}

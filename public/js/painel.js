import { api, elemento, escrever, processar } from './api.js';

const dados = {
  1: { oxigenio: 5.8, temperatura: 28.4, ph: 7.7, salinidade: 19, amonia: 0.15, previsao: [5.8, 5.4, 4.8, 4.0, 3.4, 4.5] },
  2: { oxigenio: 6.2, temperatura: 27.9, ph: 7.9, salinidade: 21, amonia: 0.11, previsao: [6.2, 6, 5.6, 5.3, 5, 5.7] },
  3: { oxigenio: 5.2, temperatura: 29, ph: 8.1, salinidade: 20, amonia: 0.19, previsao: [5.2, 4.9, 4.5, 4.2, 3.5, 4] }
};
const medidas = [
  ['oxigenio', 'Oxigênio', 'mg/L'], ['temperatura', 'Temperatura', '°C'],
  ['ph', 'pH', ''], ['salinidade', 'Salinidade', 'ppt'], ['amonia', 'Amônia', 'mg/L']
];
const colunasHistorico = ['Horário', ...medidas.map(([, rotulo, unidade]) => unidade ? `${rotulo} (${unidade})` : rotulo)];
const horas = ['18h', '20h', '22h', '00h', '02h', '06h'];
const formato = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const data = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

function baixarHistorico(viveiro, leituras) {
  const linhas = leituras.map(registro => [
    data.format(new Date(registro.criado_em)),
    ...medidas.map(([chave]) => String(registro[chave]).replace('.', ','))
  ]);
  const csv = [colunasHistorico, ...linhas].map(linha => linha.join(';')).join('\r\n');
  const arquivo = new Blob(['\uFEFF', csv, '\r\n'], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(arquivo);
  const link = elemento('a');
  link.href = url;
  link.download = `leituras-viveiro-${String(viveiro).padStart(2, '0')}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function iniciarPainel() {
  const seletor = document.querySelector('#viveiro');
  const metricas = document.querySelector('#medidas');
  const grafico = document.querySelector('#grafico');
  const historico = document.querySelector('#historico');
  const alertas = document.querySelector('#alerta');
  const dialog = document.querySelector('#leitura-dialog');
  const form = document.querySelector('#leitura');
  const confirmados = new Set();
  let revisao = 0;

  function desenharMedidas(valores) {
    metricas.replaceChildren(...medidas.map(([chave, rotulo, unidade]) => {
      const grupo = elemento('dl', undefined, 'metric');
      const valor = elemento('dd', formato.format(valores[chave]) + ' ');
      valor.append(elemento('small', unidade));
      grupo.append(elemento('dt', rotulo), valor);
      return grupo;
    }));
    metricas.setAttribute('aria-label', valores.id ? 'Última leitura manual' : 'Leitura fictícia inicial');
  }

  function desenharGrafico(previsao) {
    const x = indice => 38 + indice * 80;
    const y = valor => 155 - (valor - 2) * 25;
    const pontos = previsao.map((valor, i) => x(i) + ',' + y(valor)).join(' ');
    const grade = [2, 4, 6].map(valor => `
      <line x1="38" y1="${y(valor)}" x2="438" y2="${y(valor)}" stroke="#dbe7e5"/>
      <text x="14" y="${y(valor) + 4}">${valor}</text>`).join('');
    const rotulos = horas.map((hora, i) => `
      <text x="${x(i)}" y="183" text-anchor="middle">${hora}</text>
      <circle cx="${x(i)}" cy="${y(previsao[i])}" r="4" fill="#076e68"/>`).join('');
    const descricao = horas.map((hora, i) => hora + ': ' + formato.format(previsao[i])).join(', ');
    // O gráfico é composto exclusivamente com a série numérica definida no arquivo.
    grafico.innerHTML = `<svg viewBox="0 0 465 196" role="img" aria-label="Previsão em mg/L. ${descricao}">
      ${grade}<line x1="38" y1="${y(3.7)}" x2="438" y2="${y(3.7)}" stroke="#b85623" stroke-dasharray="5 6"/>
      <polyline points="${pontos}" fill="none" stroke="#076e68" stroke-width="3" stroke-linejoin="round"/>
      ${rotulos}</svg>`;
    grafico.append(elemento('p', 'Linha tracejada · referência do cenário de 3,7 mg/L', 'subtle'));
  }

  function desenharAlerta(id) {
    const risco = Math.min(...dados[id].previsao) < 3.7;
    const box = elemento('div', undefined, risco ? 'alert' : 'alert ok');
    const confirmado = confirmados.has(id);
    box.append(
      elemento('strong', risco ? 'Atenção · queda às 02h' : 'Sem alerta neste cenário'),
      elemento('p', risco ? 'A projeção simulada cai abaixo de 3,7 mg/L às 02h.' : 'A projeção permanece acima da referência do cenário.')
    );
    alertas.replaceChildren(box);
    if (!risco) return;
    if (confirmado) {
      const status = elemento('p', 'Alerta visto nesta sessão.', 'subtle');
      status.setAttribute('role', 'status');
      status.tabIndex = -1;
      alertas.append(status);
      return;
    }
    const botao = elemento('button', 'Marcar como visto', 'button secondary');
    botao.type = 'button';
    botao.addEventListener('click', () => {
      confirmados.add(id);
      desenharAlerta(id);
      alertas.querySelector('[role="status"]').focus();
    });
    alertas.append(botao);
  }

  function desenharHistorico(viveiro, leituras) {
    if (!leituras.length) {
      historico.replaceChildren(elemento('p', 'Nenhuma leitura manual registrada para este viveiro.', 'subtle'));
      return;
    }
    const tabela = elemento('table');
    const cabecalho = tabela.createTHead().insertRow();
    for (const nome of colunasHistorico) {
      const th = elemento('th', nome);
      th.scope = 'col';
      cabecalho.append(th);
    }
    const corpo = tabela.createTBody();
    for (const registro of leituras) {
      const linha = corpo.insertRow();
      linha.insertCell().textContent = data.format(new Date(registro.criado_em));
      for (const [chave] of medidas) linha.insertCell().textContent = formato.format(registro[chave]);
    }
    const baixar = elemento('button', 'Baixar histórico em CSV', 'button secondary');
    baixar.type = 'button';
    baixar.addEventListener('click', () => baixarHistorico(viveiro, leituras));
    historico.replaceChildren(baixar, tabela);
  }

  async function carregar() {
    const id = Number(seletor.value);
    const pedido = ++revisao;
    desenharMedidas(dados[id]);
    desenharGrafico(dados[id].previsao);
    desenharAlerta(id);
    historico.replaceChildren(elemento('p', 'Carregando leituras…', 'subtle'));
    try {
      const leituras = await api('leituras?viveiro=' + id);
      if (pedido !== revisao) return;
      desenharHistorico(id, leituras);
      if (leituras.length) desenharMedidas(leituras[0]);
    } catch {
      if (pedido === revisao) historico.replaceChildren(elemento('p', 'Não foi possível carregar o histórico.'));
    }
  }

  seletor.addEventListener('change', carregar);
  document.querySelector('#nova-leitura').addEventListener('click', () => {
    form.reset();
    escrever(form, '');
    document.querySelector('#leitura-local').textContent = 'Viveiro 0' + seletor.value + ' · use valores fictícios';
    dialog.showModal();
  });
  form.addEventListener('submit', evento => {
    evento.preventDefault();
    const valores = Object.fromEntries([...new FormData(form)].map(([campo, valor]) => [campo, Number(valor)]));
    processar(evento.submitter, async () => {
      try {
        await api('leituras', { ...valores, viveiro: Number(seletor.value) });
        form.reset();
        await carregar();
        historico.closest('details').open = true;
        escrever(form, 'Leitura salva. Feche esta janela para ver o histórico.');
      } catch (erro) {
        escrever(form, erro.message, true);
      }
    });
  });
  carregar();
}

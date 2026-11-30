# AquaPI
## Protótipo web de monitoramento de viveiros de camarão

**Faculdade Estadual Piauí · Instituto de Tecnologia (PIT)**  
**Curso Superior de Tecnologia em Inteligência Artificial**  
**AV3 · Desenvolvimento Web para IA e Banco de Dados**  
**Integrantes** · Matheus Wesley, Antonio Hélio, Renata Oliveira  
**Ano** · 2026

## Resumo

O AquaPI é um protótipo web para visualizar parâmetros de água e demonstrar cenários de risco na carcinicultura. O sistema reúne site responsivo, catálogo, pedidos simulados, registro persistente de medidas e integração opcional com a API Gemini. São usadas séries fictícias para apresentar o risco de queda de oxigênio. A persistência de leituras e pedidos é implementada em SQLite.

## 1. Problema, objetivo e público-alvo

O documento técnico Aqua-PI descreve a janela de acompanhamento entre as medições realizadas às 6h e às 18h. A queda de oxigênio na madrugada pode passar despercebida. O objetivo do protótipo é comunicar esse cenário e apoiar a experimentação de uma interface de acompanhamento. O público-alvo abrange tratadores de plantão, produtores e técnicos de campo.

Para cumprir o requisito de apresentação e venda de um produto digital da AV3, os recursos foram agrupados em três planos com preços ilustrativos. O fluxo registra pedidos simulados, sem pagamento.

## 2. Arquitetura e interface

```text
Navegador (HTML, CSS, módulos JS)
     │ HTTP local, JSON
     ▼
Servidor (Node.js)
     ├── SQLite local · catálogo, pedidos, clientes e leituras
     └── Gemini API · resposta da Lia, quando configurada
```

O HTML usa cabeçalho, navegação, seções, formulários rotulados, diálogos e rodapé. O CSS separa regras de base, layout, componentes e media queries. Flexbox distribui ações e elementos da navegação. Grid organiza o hero, os cards, o painel e os indicadores. Os pontos de quebra ajustam as colunas à largura da tela. O gráfico traz uma descrição textual dos pontos da série.

O painel mostra três viveiros, parâmetros de água, projeções fixas, alertas e as sete etapas do ciclo. O formulário de leitura integra o painel ao banco. O registro mais recente substitui os indicadores iniciais daquele viveiro e aparece no histórico. O gráfico de projeção demonstra um cenário independente da leitura inserida.

## 3. Integração com IA

A persona Lia é uma atendente objetiva do AquaPI. Seu contexto inclui funcionamento do site, catálogo consultado no banco, pedidos simulados e indicadores de água. O servidor envia as regras pela instrução de sistema e a pergunta em um campo separado. A IA orienta a navegação, redireciona temas externos e recebe instruções para restringir afirmações ao contexto. O modelo não possui ferramentas para gravar dados ou operar viveiros.

| Pergunta de demonstração | Comportamento esperado |
| --- | --- |
| Como solicito um plano? | Explicar que o visitante deve abrir Planos, escolher um pacote e enviar o formulário. |
| Onde salvo uma leitura? | Indicar Painel e Nova leitura. |
| Qual é a capital da França? | Redirecionar ao escopo do AquaPI. |

A integração segue o padrão da oficina do professor Tiago Martins, com persona separada e chave no servidor. Usa a API REST do Gemini no lugar do SDK do exemplo. O modo local usa respostas por assunto e é identificado na interface. O cenário de RAG, métricas de previsão e verificação numérica do documento de referência constituem contexto do projeto Aqua-PI.

## 4. Banco de Dados e Backend

```text
CLIENTES (1) ─── (N) PEDIDOS (N) ─── (1) PRODUTOS
LEITURAS · identificadas por viveiro demonstrativo de 1 a 3
```

| Tabela | Atributos, tipos e restrições principais |
| --- | --- |
| clientes | id INTEGER PK; nome TEXT obrigatório; email TEXT obrigatório e único |
| produtos | id INTEGER PK; nome TEXT único; descricao TEXT; centavos INTEGER com CHECK de faixa |
| pedidos | id INTEGER PK; cliente_id e produto_id INTEGER FKs obrigatórias; criado_em TEXT UTC; status TEXT com CHECK |
| leituras | id INTEGER PK; viveiro INTEGER de 1 a 3; cinco campos REAL obrigatórios com CHECK; criado_em TEXT UTC |

SQLite foi escolhido pela persistência em arquivo e pela execução com o driver nativo do Node.js. O servidor valida tipos, faixas e obrigatoriedade. As operações parametrizam valores de entrada. O cadastro de cliente e pedido ocorre na mesma transação. A consulta e o cancelamento exigem o e-mail associado ao protocolo no ambiente local de demonstração. `.env` e os arquivos de banco ficam fora do versionamento.

| Método e rota | Entrada de exemplo | Resultado |
| --- | --- | --- |
| GET /api/produtos | — | Catálogo com id, descrição e preço em centavos |
| POST /api/produtos | `{"nome":"Plano Teste","descricao":"Exemplo fictício","centavos":1000}` | 201 e id |
| POST /api/pedidos | `{"nome":"Ana Demo","email":"ana@example.com","produto":1}` | 201 e id do pedido |
| GET /api/pedidos?status=aberto | Status na URL | Protocolos, datas e status sem identificação do cliente |
| POST /api/pedidos/consulta | `{"id":1,"email":"ana@example.com"}` | Dados do pedido se encontrados |
| PATCH /api/pedidos/cancelamento | `{"id":1,"email":"ana@example.com"}` | Pedido com status cancelado |
| POST /api/leituras | `{"viveiro":1,"oxigenio":5.3,"temperatura":28,"ph":7.8,"salinidade":20,"amonia":0.15}` | 201 e leitura gravada |
| GET /api/leituras?viveiro=1 | Viveiro na URL | Até dez leituras recentes |
| POST /api/chat | `{"mensagem":"Como solicito um plano?"}` | Resposta e modo da Lia |

### Consulta com JOIN

```sql
SELECT pedidos.id, clientes.nome AS cliente, produtos.nome AS produto,
       pedidos.status, pedidos.criado_em
FROM pedidos
JOIN clientes ON clientes.id = pedidos.cliente_id
JOIN produtos ON produtos.id = pedidos.produto_id
WHERE pedidos.id = ? AND clientes.email = ?;
```

### Consulta com filtro e comparação de planos

```sql
SELECT id, criado_em, status FROM pedidos
WHERE status = ? ORDER BY criado_em DESC, id DESC;

CREATE INDEX idx_pedidos_status_data
ON pedidos(status, criado_em DESC, id DESC);
```

Com `npm run db:plan`, uma base em memória recebe três pedidos fictícios. Antes do índice, `EXPLAIN QUERY PLAN` retornou `SCAN pedidos` e `USE TEMP B-TREE FOR ORDER BY`. Depois, retornou `SEARCH pedidos USING COVERING INDEX idx_pedidos_status_data (status=?)`. A ordem do índice atende ao filtro e à ordenação e cobre as colunas selecionadas no cenário. O experimento compara estratégias do SQLite.

### Reprodução e evidências

Na raiz, rode `npm start`. Os arquivos `sql/schema.sql`, `sql/seed.sql` e `sql/indexes.sql` inicializam o banco. O roteiro descreve o fluxo completo. As evidências do protótipo estão em [EVIDENCIAS.md](EVIDENCIAS.md).

## 5. Decisões técnicas e conclusão

A dependência de um serviço externo motivou a adoção de um modo local identificado para a demonstração. Separar leituras registradas de séries fictícias permitiu demonstrar a persistência e a visualização de risco com cenários reproduzíveis. A divisão do CSS permite mostrar o comportamento de componentes e grades durante a apresentação.

O protótipo concretiza a interação entre interface, backend e banco e apresenta o atendimento contextual do AquaPI. Sensores reais, previsão automatizada, notificações e RAG compõem a evolução descrita no contexto técnico.

## Referências

FACULDADE ESTADUAL PIAUÍ. *AV3 — Projeto Final Interdisciplinar*. Material das disciplinas Desenvolvimento Web para IA e Banco de Dados, 2026.

FACULDADE ESTADUAL PIAUÍ. *AV3 — Parte 1: Projeto e Entrega do Código*. Material da disciplina Desenvolvimento Web para IA, 2026.

AQUA-PI. *Contexto Técnico e Operacional do Projeto*. Documento de referência, [s.d.].

RIBEIRO, Tiago Martins. *Oficina do Atendente Virtual*. Material da disciplina Desenvolvimento Web para IA, [s.d.].

GOOGLE. *Gemini API: Generate content*. Disponível em https://ai.google.dev/api/generate-content.

SQLITE. *EXPLAIN QUERY PLAN*. Disponível em https://sqlite.org/eqp.html.

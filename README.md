# AquaPI

Protótipo acadêmico de monitoramento da qualidade da água em viveiros de camarão. A demonstração tem como cenário Cajueiro da Praia (PI) e atende a tratadores, produtores e técnicos de campo.

**AV3 Interdisciplinar** · Desenvolvimento Web para IA e Banco de Dados · Instituto de Tecnologia (PIT)  
**Professor de Desenvolvimento Web para IA:** Tiago Martins Ribeiro

## Integrantes

- Matheus Wesley
- Antonio Hélio
- Renata Oliveira

## Para rodar no VS Code:

Instale o **Node.js 24 LTS**. Extraia o ZIP e abra a pasta **AquaPI** no VS Code. No terminal integrado, execute:

```bash
node --version
npm start
```

Abra **http://localhost:3000** no navegador. Use o servidor do projeto para acessar a API e o banco. O Node oferece o driver SQLite e o projeto funciona sem instalar dependências adicionais. Se a porta 3000 estiver ocupada, defina outra em `.env`, reinicie e abra a porta indicada no terminal.

O primeiro uso cria `data/aquapi.sqlite` e preenche o catálogo com três planos. Pedidos e leituras permanecem após atualizar a página ou reiniciar o servidor. Digite apenas dados fictícios. Para interromper, pressione **Ctrl+C** no terminal.

## Funcionalidades

| Área | O que demonstrar |
| --- | --- |
| Início e A solução | Identidade AquaPI, cenário da madrugada, público e cards em CSS Grid |
| Painel | Troca de viveiro, indicadores, projeções simuladas, alertas e ciclo de cultivo |
| Nova leitura | Validação e gravação de medidas fictícias. A nova leitura é exibida no histórico e nos indicadores |
| Planos e Pedidos | Catálogo SQLite, solicitação sem cobrança, consulta por protocolo e e-mail e cancelamento |
| Assistente | Lia, persona de suporte ao site com integração Gemini e modo local de demonstração |

Os planos e cenários são fictícios. A linha tracejada no gráfico é uma referência do cenário acadêmico. Projeção, alertas e ciclo são demonstrativos. A confirmação do alerta dura a sessão da página. O protótipo não controla aeradores nem envia mensagens pelo WhatsApp.

## Ativar o Gemini

1. Copie `.env.example` para `.env` na raiz.
2. Preencha `GEMINI_API_KEY` com uma chave válida e mantenha `GEMINI_MODEL=gemini-2.5-flash`, ou escolha um modelo Gemini Flash compatível com a conta.
3. Reinicie com `npm start` e pergunte à Lia **“Como solicito um plano?”**. O chat mostra **“Conectada ao Gemini”** após uma resposta bem-sucedida.

O navegador envia a pergunta ao servidor local. O servidor fornece persona e catálogo ao Gemini e retorna texto. A chave fica no servidor e é ignorada pelo Git. Envie somente perguntas fictícias porque a mensagem é transmitida ao provedor quando a integração está ativa. Sem chave, falta de rede ou falha no serviço, a interface identifica o modo demonstrativo local. Esse modo usa regras, sem geração por IA.

## Organização do projeto

```text
AquaPI/
├── public/
│   ├── index.html           # HTML semântico e diálogos
│   ├── css/
│   │   ├── base.css         # Variáveis, tipografia e foco
│   │   ├── layout.css       # Seções, Flexbox e Grid
│   │   ├── components.css  # Cards, botões, painel, formulários e chat
│   │   └── responsive.css  # Pontos de quebra de 850 px e 580 px
│   ├── js/                  # API, painel, pedidos e chat
│   └── img/                 # Ativos locais em WebP
├── src/                     # Servidor HTTP, módulo Gemini, SQLite e EXPLAIN
├── sql/                     # Esquema, carga inicial e índice
├── docs/                    # Relatório, roteiro e evidências
├── .env.example
├── .gitignore
└── package.json
```

## Tecnologias e créditos

HTML5, CSS3, JavaScript em módulos, Node.js 24, SQLite e Gemini API.

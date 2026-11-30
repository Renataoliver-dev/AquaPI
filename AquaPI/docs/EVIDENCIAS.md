# Evidências da execução local

Os testes a seguir foram executados com Node.js 24 e dados fictícios. O servidor foi iniciado, consultado via HTTP, interrompido e iniciado novamente no mesmo diretório.

## Fluxos HTTP e persistência

```text
HTTP 200: página HTML e todos os recursos locais.
Catálogo: três planos iniciais, cadastro de plano e leitura pela API confirmados.
Pedido consultado (JOIN): {"id": 1, "cliente": "Ana Demo", "produto": "Monitoramento", "status": "aberto", "criado_em": "2026-11-30T07:29:56.790Z"}
Leitura gravada: {"id": 1, "viveiro": 1, "oxigenio": 5.3, "temperatura": 28, "ph": 7.8, "salinidade": 20, "amonia": 0.15, "criado_em": "2026-11-30T07:29:56.800Z"}
Lia: resposta sobre planos e redirecionamento fora de escopo no modo demonstração.
Após reiniciar: pedido e leitura preservados. Cancelamento gravado e consultado com sucesso.
```

## Plano de execução do SQLite

Saída de `npm run db:plan`, em banco de teste independente.

```text
Antes do índice
┌─────────┬────┬────────┬─────────┬────────────────────────────────┐
│ (index) │ id │ parent │ notused │ detail                         │
├─────────┼────┼────────┼─────────┼────────────────────────────────┤
│ 0       │ 3  │ 0      │ 216     │ 'SCAN pedidos'                 │
│ 1       │ 13 │ 0      │ 0       │ 'USE TEMP B-TREE FOR ORDER BY' │
└─────────┴────┴────────┴─────────┴────────────────────────────────┘
Depois do índice
┌─────────┬────┬────────┬─────────┬──────────────────────────────────────────────────────────────────────────┐
│ (index) │ id │ parent │ notused │ detail                                                                   │
├─────────┼────┼────────┼─────────┼──────────────────────────────────────────────────────────────────────────┤
│ 0       │ 3  │ 0      │ 56      │ 'SEARCH pedidos USING COVERING INDEX idx_pedidos_status_data (status=?)' │
└─────────┴────┴────────┴─────────┴──────────────────────────────────────────────────────────────────────────┘
Pedidos de exemplo retornados
┌─────────┬────┬────────────────────────────┬──────────┐
│ (index) │ id │ criado_em                  │ status   │
├─────────┼────┼────────────────────────────┼──────────┤
│ 0       │ 3  │ '2026-11-30T07:30:38.186Z' │ 'aberto' │
│ 1       │ 1  │ '2026-11-30T07:30:38.186Z' │ 'aberto' │
└─────────┴────┴────────────────────────────┴──────────┘
```

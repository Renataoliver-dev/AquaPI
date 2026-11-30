import { DatabaseSync } from 'node:sqlite';
import { pedidosPorStatus, sql } from './db.js';

const demo = new DatabaseSync(':memory:');
demo.exec(sql('schema'));
demo.exec(sql('seed'));
demo.exec(`
  INSERT INTO clientes VALUES (1, 'Pessoa Fictícia', 'exemplo@example.com');
  INSERT INTO pedidos (cliente_id, produto_id, status) VALUES
    (1, 1, 'aberto'), (1, 2, 'cancelado'), (1, 3, 'aberto');
`);
const consulta = () => demo.prepare('EXPLAIN QUERY PLAN ' + pedidosPorStatus).all('aberto');
console.log('Antes do índice');
console.table(consulta());
demo.exec(sql('indexes'));
console.log('Depois do índice');
console.table(consulta());
console.log('Pedidos de exemplo retornados');
console.table(demo.prepare(pedidosPorStatus).all('aberto'));
demo.close();

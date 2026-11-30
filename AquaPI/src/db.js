import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';

export const sql = name => readFileSync(new URL('../sql/' + name + '.sql', import.meta.url), 'utf8');

mkdirSync(new URL('../data/', import.meta.url), { recursive: true });
export const db = new DatabaseSync(new URL('../data/aquapi.sqlite', import.meta.url));
db.exec(sql('schema'));
db.exec(sql('seed'));
db.exec(sql('indexes'));

export const pedidosPorStatus = `
  SELECT id, criado_em, status FROM pedidos
  WHERE status = ? ORDER BY criado_em DESC, id DESC
`;

export function criarPedido(nome, email, produto) {
  db.exec('BEGIN');
  try {
    const cliente = db.prepare(`
      INSERT INTO clientes (nome, email) VALUES (?, ?)
      ON CONFLICT(email) DO UPDATE SET nome = excluded.nome RETURNING id
    `).get(nome, email);
    const pedido = db.prepare('INSERT INTO pedidos (cliente_id, produto_id) VALUES (?, ?) RETURNING id')
      .get(cliente.id, produto);
    db.exec('COMMIT');
    return pedido;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

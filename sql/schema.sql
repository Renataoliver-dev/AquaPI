PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS clientes (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL CHECK(length(nome) BETWEEN 2 AND 80),
  email TEXT NOT NULL UNIQUE CHECK(length(email) BETWEEN 5 AND 160)
);
CREATE TABLE IF NOT EXISTS produtos (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE CHECK(length(nome) BETWEEN 2 AND 60),
  descricao TEXT NOT NULL CHECK(length(descricao) BETWEEN 4 AND 200),
  centavos INTEGER NOT NULL CHECK(centavos BETWEEN 0 AND 1000000)
);
CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id),
  produto_id INTEGER NOT NULL REFERENCES produtos(id),
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  status TEXT NOT NULL DEFAULT 'aberto' CHECK(status IN ('aberto', 'cancelado'))
);
CREATE TABLE IF NOT EXISTS leituras (
  id INTEGER PRIMARY KEY,
  viveiro INTEGER NOT NULL CHECK(viveiro BETWEEN 1 AND 3),
  oxigenio REAL NOT NULL CHECK(oxigenio BETWEEN 0 AND 30),
  temperatura REAL NOT NULL CHECK(temperatura BETWEEN 0 AND 55),
  ph REAL NOT NULL CHECK(ph BETWEEN 0 AND 14),
  salinidade REAL NOT NULL CHECK(salinidade BETWEEN 0 AND 80),
  amonia REAL NOT NULL CHECK(amonia BETWEEN 0 AND 50),
  criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

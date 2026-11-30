CREATE INDEX IF NOT EXISTS idx_pedidos_status_data
ON pedidos(status, criado_em DESC, id DESC);

-- Keryx - Gestão Inteligente de Encomendas e Precificação
-- Banco de Dados Relacional MySQL 8.x

CREATE DATABASE IF NOT EXISTS keryx_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE keryx_db;

CREATE TABLE IF NOT EXISTS lojas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome_fantasia VARCHAR(120) NOT NULL,
  whatsapp VARCHAR(20) NOT NULL DEFAULT '',
  chave_pix VARCHAR(140) NOT NULL DEFAULT '',
  percentual_sinal_padrao DECIMAL(5,2) NOT NULL DEFAULT 50.00,
  capacidade_diaria_padrao INT NOT NULL DEFAULT 5,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loja_id INT NOT NULL,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_usuarios_email (email),
  KEY idx_usuarios_loja (loja_id),
  CONSTRAINT fk_usuarios_loja FOREIGN KEY (loja_id) REFERENCES lojas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS insumos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loja_id INT NOT NULL,
  nome VARCHAR(120) NOT NULL,
  categoria VARCHAR(60) NOT NULL DEFAULT 'Ingrediente',
  unidade_compra ENUM('kg','g','L','ml','un') NOT NULL,
  quantidade_embalagem DECIMAL(10,3) NOT NULL,
  preco_pago DECIMAL(10,2) NOT NULL,
  custo_unidade_base DECIMAL(10,4) NOT NULL,
  atualizado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_insumos_loja (loja_id),
  CONSTRAINT fk_insumos_loja FOREIGN KEY (loja_id) REFERENCES lojas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loja_id INT NOT NULL,
  nome VARCHAR(120) NOT NULL,
  categoria VARCHAR(60) NOT NULL DEFAULT 'Geral',
  descricao TEXT NULL,
  preco_venda DECIMAL(10,2) NOT NULL,
  prazo_minimo_dias INT NOT NULL DEFAULT 1,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  KEY idx_produtos_loja (loja_id),
  CONSTRAINT fk_produtos_loja FOREIGN KEY (loja_id) REFERENCES lojas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS fichas_tecnicas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  produto_id INT NOT NULL,
  rendimento DECIMAL(10,2) NOT NULL DEFAULT 1.00,
  custo_indireto_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  margem_desejada_pct DECIMAL(5,2) NOT NULL DEFAULT 40.00,
  custo_total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  custo_unitario DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  preco_sugerido DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  UNIQUE KEY uk_fichas_produto (produto_id),
  CONSTRAINT fk_fichas_produto FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ficha_itens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ficha_tecnica_id INT NOT NULL,
  insumo_id INT NOT NULL,
  quantidade_usada_base DECIMAL(10,3) NOT NULL,
  subtotal_custo DECIMAL(10,2) NOT NULL,
  KEY idx_ficha_itens_ficha (ficha_tecnica_id),
  KEY idx_ficha_itens_insumo (insumo_id),
  CONSTRAINT fk_ficha_itens_ficha FOREIGN KEY (ficha_tecnica_id) REFERENCES fichas_tecnicas(id) ON DELETE CASCADE,
  CONSTRAINT fk_ficha_itens_insumo FOREIGN KEY (insumo_id) REFERENCES insumos(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loja_id INT NOT NULL,
  nome VARCHAR(120) NOT NULL,
  whatsapp VARCHAR(20) NOT NULL,
  endereco VARCHAR(255) NULL,
  observacoes TEXT NULL,
  KEY idx_clientes_loja (loja_id),
  KEY idx_clientes_whatsapp (loja_id, whatsapp),
  CONSTRAINT fk_clientes_loja FOREIGN KEY (loja_id) REFERENCES lojas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS encomendas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loja_id INT NOT NULL,
  cliente_id INT NOT NULL,
  codigo_publico CHAR(36) NOT NULL,
  data_entrega DATETIME NOT NULL,
  status ENUM('ORCAMENTO','AGUARDANDO_SINAL','CONFIRMADO','EM_PRODUCAO','PRONTO','ENTREGUE','CANCELADO') NOT NULL DEFAULT 'AGUARDANDO_SINAL',
  valor_frete DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  valor_desconto DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  valor_total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  valor_sinal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  sinal_pago TINYINT(1) NOT NULL DEFAULT 0,
  quitado TINYINT(1) NOT NULL DEFAULT 0,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_encomendas_codigo_publico (codigo_publico),
  KEY idx_encomendas_loja_data (loja_id, data_entrega),
  KEY idx_encomendas_cliente (cliente_id),
  CONSTRAINT fk_encomendas_loja FOREIGN KEY (loja_id) REFERENCES lojas(id) ON DELETE CASCADE,
  CONSTRAINT fk_encomendas_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS encomenda_itens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  encomenda_id INT NOT NULL,
  produto_id INT NOT NULL,
  quantidade DECIMAL(10,2) NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  observacao_personalizacao TEXT NULL,
  KEY idx_encomenda_itens_encomenda (encomenda_id),
  CONSTRAINT fk_encomenda_itens_encomenda FOREIGN KEY (encomenda_id) REFERENCES encomendas(id) ON DELETE CASCADE,
  CONSTRAINT fk_encomenda_itens_produto FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS movimentacoes_financeiras (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loja_id INT NOT NULL,
  encomenda_id INT NULL,
  tipo ENUM('ENTRADA','SAIDA') NOT NULL,
  categoria VARCHAR(60) NOT NULL DEFAULT 'Geral',
  descricao VARCHAR(160) NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  data_movimento DATE NOT NULL,
  origem_automatica TINYINT(1) NOT NULL DEFAULT 0,
  KEY idx_mov_loja_data (loja_id, data_movimento),
  KEY idx_mov_encomenda (encomenda_id),
  CONSTRAINT fk_mov_loja FOREIGN KEY (loja_id) REFERENCES lojas(id) ON DELETE CASCADE,
  CONSTRAINT fk_mov_encomenda FOREIGN KEY (encomenda_id) REFERENCES encomendas(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS telemetria_ux (
  id INT AUTO_INCREMENT PRIMARY KEY,
  loja_id INT NOT NULL,
  usuario_id INT NULL,
  tipo ENUM('PAGINA_VISITADA', 'ACAO_CLICADA', 'MODAL_ABERTO', 'RELATORIO_GERADO') NOT NULL,
  modulo VARCHAR(60) NOT NULL,
  rota VARCHAR(120) NOT NULL,
  elemento VARCHAR(120) NULL,
  duracao_ms INT NOT NULL DEFAULT 0,
  metadados JSON NULL,
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_telemetria_loja_data (loja_id, criado_em),
  KEY idx_telemetria_modulo (modulo),
  CONSTRAINT fk_telemetria_loja FOREIGN KEY (loja_id) REFERENCES lojas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

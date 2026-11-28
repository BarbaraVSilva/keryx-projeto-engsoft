-- Keryx - Dados de Demonstração (Seed)
-- Senha do usuário demo (camila@doces.com): demo1234
USE keryx_db;

INSERT INTO lojas (id, nome_fantasia, whatsapp, chave_pix, percentual_sinal_padrao, capacidade_diaria_padrao)
VALUES (1, 'Ateliê Doce Camila', '11999990000', 'camila@doces.com', 50.00, 5)
ON DUPLICATE KEY UPDATE nome_fantasia = VALUES(nome_fantasia);

-- Hash bcryptjs de "demo1234" (custo 10)
INSERT INTO usuarios (id, loja_id, nome, email, senha_hash)
VALUES (1, 1, 'Camila Souza', 'camila@doces.com', '$2a$10$kbnodZTxusjdBTSvH6wLpe.O0DPpJnUN6I11Dn7BHNz8fhgFphDIe')
ON DUPLICATE KEY UPDATE nome = VALUES(nome);

INSERT INTO insumos (id, loja_id, nome, categoria, unidade_compra, quantidade_embalagem, preco_pago, custo_unidade_base) VALUES
(1, 1, 'Leite Condensado Integral 395g', 'Ingrediente', 'g', 395.000, 6.49, 0.0164),
(2, 1, 'Chocolate Nobre Branco 1kg', 'Ingrediente', 'kg', 1.000, 54.90, 0.0549),
(3, 1, 'Leite em Pó Ninho 400g', 'Ingrediente', 'g', 400.000, 18.90, 0.0473),
(4, 1, 'Caixa Bolo Decorado 25cm', 'Embalagem', 'un', 10.000, 38.00, 3.8000)
ON DUPLICATE KEY UPDATE preco_pago = VALUES(preco_pago);

INSERT INTO produtos (id, loja_id, nome, categoria, descricao, preco_venda, prazo_minimo_dias, ativo) VALUES
(1, 1, 'Bolo Vulcão de Ninho (1,5kg)', 'Bolos', 'Massa fofinha com cobertura cremosa de leite Ninho', 85.00, 2, 1),
(2, 1, 'Kit 50 Docinhos Gourmet', 'Doces', 'Brigadeiro tradicional e Ninho com Nutella', 75.00, 2, 1)
ON DUPLICATE KEY UPDATE preco_venda = VALUES(preco_venda);

INSERT INTO fichas_tecnicas (id, produto_id, rendimento, custo_indireto_pct, margem_desejada_pct, custo_total, custo_unitario, preco_sugerido) VALUES
(1, 1, 1.00, 15.00, 45.00, 38.79, 38.79, 70.53)
ON DUPLICATE KEY UPDATE custo_total = VALUES(custo_total);

INSERT INTO ficha_itens (id, ficha_tecnica_id, insumo_id, quantidade_usada_base, subtotal_custo) VALUES
(1, 1, 1, 790.000, 12.96),
(2, 1, 2, 200.000, 10.98),
(3, 1, 3, 120.000, 5.68),
(4, 1, 4, 1.000, 3.80)
ON DUPLICATE KEY UPDATE subtotal_custo = VALUES(subtotal_custo);

INSERT INTO clientes (id, loja_id, nome, whatsapp, endereco, observacoes) VALUES
(1, 1, 'Rafael Mendes', '11988881111', 'Rua Goiás, 420 - São Caetano do Sul', 'Prefere pouco açúcar na cobertura')
ON DUPLICATE KEY UPDATE nome = VALUES(nome);

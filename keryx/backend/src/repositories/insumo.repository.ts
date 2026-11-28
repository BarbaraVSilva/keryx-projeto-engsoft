import { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/db';
import { UnidadeCompra } from '../utils/decimal';

export interface InsumoRow extends RowDataPacket {
  id: number;
  loja_id: number;
  nome: string;
  categoria: string;
  unidade_compra: UnidadeCompra;
  quantidade_embalagem: number;
  preco_pago: number;
  custo_unidade_base: number;
  atualizado_em: Date;
}

export const insumoRepository = {
  async listarPorLoja(lojaId: number, busca?: string): Promise<InsumoRow[]> {
    if (busca && busca.trim()) {
      const like = `%${busca.trim()}%`;
      const [rows] = await pool.query<InsumoRow[]>(
        'SELECT * FROM insumos WHERE loja_id = ? AND nome LIKE ? ORDER BY nome ASC',
        [lojaId, like],
      );
      return rows;
    }
    const [rows] = await pool.query<InsumoRow[]>(
      'SELECT * FROM insumos WHERE loja_id = ? ORDER BY nome ASC',
      [lojaId],
    );
    return rows;
  },

  async buscarPorId(id: number, lojaId: number): Promise<InsumoRow | null> {
    const [rows] = await pool.query<InsumoRow[]>(
      'SELECT * FROM insumos WHERE id = ? AND loja_id = ? LIMIT 1',
      [id, lojaId],
    );
    return rows[0] ?? null;
  },

  async criar(
    lojaId: number,
    dados: {
      nome: string;
      categoria: string;
      unidade_compra: UnidadeCompra;
      quantidade_embalagem: number;
      preco_pago: number;
      custo_unidade_base: number;
    },
  ): Promise<InsumoRow> {
    const [res] = await pool.query<ResultSetHeader>(
      `INSERT INTO insumos (loja_id, nome, categoria, unidade_compra, quantidade_embalagem, preco_pago, custo_unidade_base)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        lojaId,
        dados.nome,
        dados.categoria,
        dados.unidade_compra,
        dados.quantidade_embalagem,
        dados.preco_pago,
        dados.custo_unidade_base,
      ],
    );
    const criado = await this.buscarPorId(res.insertId, lojaId);
    if (!criado) throw new Error('Falha ao recuperar insumo criado.');
    return criado;
  },

  async atualizar(
    conn: PoolConnection,
    id: number,
    lojaId: number,
    dados: {
      nome: string;
      categoria: string;
      unidade_compra: UnidadeCompra;
      quantidade_embalagem: number;
      preco_pago: number;
      custo_unidade_base: number;
    },
  ): Promise<void> {
    await conn.query(
      `UPDATE insumos
       SET nome = ?, categoria = ?, unidade_compra = ?,
           quantidade_embalagem = ?, preco_pago = ?, custo_unidade_base = ?
       WHERE id = ? AND loja_id = ?`,
      [
        dados.nome,
        dados.categoria,
        dados.unidade_compra,
        dados.quantidade_embalagem,
        dados.preco_pago,
        dados.custo_unidade_base,
        id,
        lojaId,
      ],
    );
  },

  async excluir(id: number, lojaId: number): Promise<boolean> {
    const [res] = await pool.query<ResultSetHeader>(
      'DELETE FROM insumos WHERE id = ? AND loja_id = ?',
      [id, lojaId],
    );
    return res.affectedRows > 0;
  },
};

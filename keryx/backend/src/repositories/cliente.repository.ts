import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/db';

export interface ClienteRow extends RowDataPacket {
  id: number;
  loja_id: number;
  nome: string;
  whatsapp: string;
  endereco: string | null;
  observacoes: string | null;
  total_pedidos?: number;
  total_comprado?: number;
}

export const clienteRepository = {
  async listarPorLoja(lojaId: number, busca?: string): Promise<ClienteRow[]> {
    const params: unknown[] = [lojaId];
    let filtro = '';
    if (busca && busca.trim()) {
      const like = `%${busca.trim()}%`;
      filtro = 'AND (c.nome LIKE ? OR c.whatsapp LIKE ?)';
      params.push(like, like);
    }

    const [rows] = await pool.query<ClienteRow[]>(
      `SELECT c.*,
              COUNT(e.id) AS total_pedidos,
              COALESCE(SUM(CASE WHEN e.status <> 'CANCELADO' THEN e.valor_total ELSE 0 END), 0) AS total_comprado
       FROM clientes c
       LEFT JOIN encomendas e ON e.cliente_id = c.id
       WHERE c.loja_id = ? ${filtro}
       GROUP BY c.id
       ORDER BY c.nome ASC`,
      params,
    );
    return rows;
  },

  async buscarPorId(id: number, lojaId: number): Promise<ClienteRow | null> {
    const [rows] = await pool.query<ClienteRow[]>(
      'SELECT * FROM clientes WHERE id = ? AND loja_id = ? LIMIT 1',
      [id, lojaId],
    );
    return rows[0] ?? null;
  },

  async buscarPorWhatsapp(lojaId: number, whatsapp: string): Promise<ClienteRow | null> {
    const [rows] = await pool.query<ClienteRow[]>(
      'SELECT * FROM clientes WHERE loja_id = ? AND whatsapp = ? LIMIT 1',
      [lojaId, whatsapp],
    );
    return rows[0] ?? null;
  },

  async criar(
    lojaId: number,
    dados: { nome: string; whatsapp: string; endereco?: string | null; observacoes?: string | null },
  ): Promise<ClienteRow> {
    const [res] = await pool.query<ResultSetHeader>(
      'INSERT INTO clientes (loja_id, nome, whatsapp, endereco, observacoes) VALUES (?, ?, ?, ?, ?)',
      [lojaId, dados.nome, dados.whatsapp, dados.endereco ?? null, dados.observacoes ?? null],
    );
    const cliente = await this.buscarPorId(res.insertId, lojaId);
    if (!cliente) throw new Error('Falha ao recuperar cliente criado.');
    return cliente;
  },

  async atualizar(
    id: number,
    lojaId: number,
    dados: { nome: string; whatsapp: string; endereco?: string | null; observacoes?: string | null },
  ): Promise<ClienteRow | null> {
    await pool.query(
      'UPDATE clientes SET nome = ?, whatsapp = ?, endereco = ?, observacoes = ? WHERE id = ? AND loja_id = ?',
      [dados.nome, dados.whatsapp, dados.endereco ?? null, dados.observacoes ?? null, id, lojaId],
    );
    return this.buscarPorId(id, lojaId);
  },
};

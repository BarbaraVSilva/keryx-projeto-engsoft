import { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/db';

export interface MovimentacaoRow extends RowDataPacket {
  id: number;
  loja_id: number;
  encomenda_id: number | null;
  tipo: 'ENTRADA' | 'SAIDA';
  categoria: string;
  descricao: string;
  valor: number;
  data_movimento: Date;
  origem_automatica: number;
}

export const financeiroRepository = {
  async listar(
    lojaId: number,
    filtros?: { inicio?: string; fim?: string; tipo?: 'ENTRADA' | 'SAIDA' },
  ): Promise<MovimentacaoRow[]> {
    const conds = ['loja_id = ?'];
    const params: unknown[] = [lojaId];

    if (filtros?.inicio) {
      conds.push('data_movimento >= ?');
      params.push(filtros.inicio);
    }
    if (filtros?.fim) {
      conds.push('data_movimento <= ?');
      params.push(filtros.fim);
    }
    if (filtros?.tipo) {
      conds.push('tipo = ?');
      params.push(filtros.tipo);
    }

    const [rows] = await pool.query<MovimentacaoRow[]>(
      `SELECT * FROM movimentacoes_financeiras
       WHERE ${conds.join(' AND ')}
       ORDER BY data_movimento DESC, id DESC`,
      params,
    );
    return rows;
  },

  async inserir(
    dados: {
      lojaId: number;
      encomendaId?: number | null;
      tipo: 'ENTRADA' | 'SAIDA';
      categoria: string;
      descricao: string;
      valor: number;
      dataMovimento: string;
      origemAutomatica: boolean;
    },
    conn?: PoolConnection,
  ): Promise<number> {
    const executor = conn ?? pool;
    const [res] = await executor.query<ResultSetHeader>(
      `INSERT INTO movimentacoes_financeiras
       (loja_id, encomenda_id, tipo, categoria, descricao, valor, data_movimento, origem_automatica)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.lojaId,
        dados.encomendaId ?? null,
        dados.tipo,
        dados.categoria,
        dados.descricao,
        dados.valor,
        dados.dataMovimento,
        dados.origemAutomatica ? 1 : 0,
      ],
    );
    return res.insertId;
  },

  async excluirManual(id: number, lojaId: number): Promise<boolean> {
    const [res] = await pool.query<ResultSetHeader>(
      'DELETE FROM movimentacoes_financeiras WHERE id = ? AND loja_id = ? AND origem_automatica = 0',
      [id, lojaId],
    );
    return res.affectedRows > 0;
  },

  async resumoPeriodo(lojaId: number, inicio: string, fim: string) {
    const [totais] = await pool.query<
      (RowDataPacket & { entradas: number; saidas: number })[]
    >(
      `SELECT
         COALESCE(SUM(CASE WHEN tipo = 'ENTRADA' THEN valor ELSE 0 END), 0) AS entradas,
         COALESCE(SUM(CASE WHEN tipo = 'SAIDA' THEN valor ELSE 0 END), 0) AS saidas
       FROM movimentacoes_financeiras
       WHERE loja_id = ? AND data_movimento BETWEEN ? AND ?`,
      [lojaId, inicio, fim],
    );

    const [aReceber] = await pool.query<(RowDataPacket & { pendente: number })[]>(
      `SELECT COALESCE(SUM(
         CASE
           WHEN quitado = 1 THEN 0
           WHEN sinal_pago = 1 THEN (valor_total - valor_sinal)
           ELSE valor_total
         END
       ), 0) AS pendente
       FROM encomendas
       WHERE loja_id = ? AND status NOT IN ('CANCELADO', 'ORCAMENTO')`,
      [lojaId],
    );

    const entradas = Number(totais[0]?.entradas ?? 0);
    const saidas = Number(totais[0]?.saidas ?? 0);
    const lucroLiquido = Number((entradas - saidas).toFixed(2));
    const pendente = Number(aReceber[0]?.pendente ?? 0);

    return { entradas, saidas, lucroLiquido, aReceber: pendente };
  },
};

import { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/db';

export type StatusEncomenda =
  | 'ORCAMENTO'
  | 'AGUARDANDO_SINAL'
  | 'CONFIRMADO'
  | 'EM_PRODUCAO'
  | 'PRONTO'
  | 'ENTREGUE'
  | 'CANCELADO';

export interface EncomendaRow extends RowDataPacket {
  id: number;
  loja_id: number;
  cliente_id: number;
  cliente_nome?: string;
  cliente_whatsapp?: string;
  codigo_publico: string;
  data_entrega: Date;
  status: StatusEncomenda;
  valor_frete: number;
  valor_desconto: number;
  valor_total: number;
  valor_sinal: number;
  sinal_pago: number;
  quitado: number;
  criado_em: Date;
}

export interface ItemEncomendaRow extends RowDataPacket {
  id: number;
  encomenda_id: number;
  produto_id: number;
  produto_nome: string;
  quantidade: number;
  preco_unitario: number;
  observacao_personalizacao: string | null;
}

export const encomendaRepository = {
  async listarPorLoja(
    lojaId: number,
    filtros?: { data?: string; status?: StatusEncomenda; clienteId?: number },
  ): Promise<EncomendaRow[]> {
    const conds = ['e.loja_id = ?'];
    const params: unknown[] = [lojaId];

    if (filtros?.data) {
      conds.push('DATE(e.data_entrega) = ?');
      params.push(filtros.data);
    }
    if (filtros?.status) {
      conds.push('e.status = ?');
      params.push(filtros.status);
    }
    if (filtros?.clienteId) {
      conds.push('e.cliente_id = ?');
      params.push(filtros.clienteId);
    }

    const [rows] = await pool.query<EncomendaRow[]>(
      `SELECT e.*, c.nome AS cliente_nome, c.whatsapp AS cliente_whatsapp
       FROM encomendas e
       INNER JOIN clientes c ON c.id = e.cliente_id
       WHERE ${conds.join(' AND ')}
       ORDER BY e.data_entrega ASC`,
      params,
    );
    return rows;
  },

  async buscarPorId(id: number, lojaId: number): Promise<EncomendaRow | null> {
    const [rows] = await pool.query<EncomendaRow[]>(
      `SELECT e.*, c.nome AS cliente_nome, c.whatsapp AS cliente_whatsapp
       FROM encomendas e
       INNER JOIN clientes c ON c.id = e.cliente_id
       WHERE e.id = ? AND e.loja_id = ? LIMIT 1`,
      [id, lojaId],
    );
    return rows[0] ?? null;
  },

  async listarItens(encomendaId: number): Promise<ItemEncomendaRow[]> {
    const [rows] = await pool.query<ItemEncomendaRow[]>(
      `SELECT ei.*, p.nome AS produto_nome
       FROM encomenda_itens ei
       INNER JOIN produtos p ON p.id = ei.produto_id
       WHERE ei.encomenda_id = ?`,
      [encomendaId],
    );
    return rows;
  },

  async contarAtivasNaData(lojaId: number, dataISO: string): Promise<number> {
    const [rows] = await pool.query<(RowDataPacket & { total: number })[]>(
      `SELECT COUNT(*) AS total
       FROM encomendas
       WHERE loja_id = ? AND DATE(data_entrega) = DATE(?) AND status <> 'CANCELADO'`,
      [lojaId, dataISO],
    );
    return Number(rows[0]?.total ?? 0);
  },

  async inserirEmTransacao(
    conn: PoolConnection,
    dados: {
      lojaId: number;
      clienteId: number;
      codigoPublico: string;
      dataEntrega: string;
      status: StatusEncomenda;
      valorFrete: number;
      valorDesconto: number;
      valorTotal: number;
      valorSinal: number;
      itens: Array<{
        produtoId: number;
        quantidade: number;
        precoUnitario: number;
        observacaoPersonalizacao?: string | null;
      }>;
    },
  ): Promise<number> {
    const [res] = await conn.query<ResultSetHeader>(
      `INSERT INTO encomendas (loja_id, cliente_id, codigo_publico, data_entrega, status, valor_frete, valor_desconto, valor_total, valor_sinal)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.lojaId,
        dados.clienteId,
        dados.codigoPublico,
        dados.dataEntrega,
        dados.status,
        dados.valorFrete,
        dados.valorDesconto,
        dados.valorTotal,
        dados.valorSinal,
      ],
    );
    const encomendaId = res.insertId;

    for (const item of dados.itens) {
      await conn.query(
        `INSERT INTO encomenda_itens (encomenda_id, produto_id, quantidade, preco_unitario, observacao_personalizacao)
         VALUES (?, ?, ?, ?, ?)`,
        [
          encomendaId,
          item.produtoId,
          item.quantidade,
          item.precoUnitario,
          item.observacaoPersonalizacao ?? null,
        ],
      );
    }
    return encomendaId;
  },

  async atualizarStatus(id: number, lojaId: number, status: StatusEncomenda): Promise<void> {
    await pool.query('UPDATE encomendas SET status = ? WHERE id = ? AND loja_id = ?', [
      status,
      id,
      lojaId,
    ]);
  },

  async atualizarPagamentoEmTransacao(
    conn: PoolConnection,
    id: number,
    lojaId: number,
    dados: { sinalPago: boolean; quitado: boolean; status: StatusEncomenda },
  ): Promise<void> {
    await conn.query(
      'UPDATE encomendas SET sinal_pago = ?, quitado = ?, status = ? WHERE id = ? AND loja_id = ?',
      [dados.sinalPago ? 1 : 0, dados.quitado ? 1 : 0, dados.status, id, lojaId],
    );
  },

  async buscarPublicoPorCodigo(codigoPublico: string) {
    const [rows] = await pool.query<
      (RowDataPacket & {
        id: number;
        codigo_publico: string;
        data_entrega: Date;
        status: StatusEncomenda;
        valor_frete: number;
        valor_desconto: number;
        valor_total: number;
        valor_sinal: number;
        sinal_pago: number;
        quitado: number;
        cliente_primeiro_nome: string;
        nome_loja: string;
        chave_pix: string;
        whatsapp_loja: string;
      })[]
    >(
      `SELECT e.id, e.codigo_publico, e.data_entrega, e.status,
              e.valor_frete, e.valor_desconto, e.valor_total, e.valor_sinal,
              e.sinal_pago, e.quitado,
              SUBSTRING_INDEX(c.nome, ' ', 1) AS cliente_primeiro_nome,
              l.nome_fantasia AS nome_loja, l.chave_pix, l.whatsapp AS whatsapp_loja
       FROM encomendas e
       INNER JOIN clientes c ON c.id = e.cliente_id
       INNER JOIN lojas l ON l.id = e.loja_id
       WHERE e.codigo_publico = ?
       LIMIT 1`,
      [codigoPublico],
    );
    return rows[0] ?? null;
  },
};

import { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/db';

export interface ProdutoRow extends RowDataPacket {
  id: number;
  loja_id: number;
  nome: string;
  categoria: string;
  descricao: string | null;
  preco_venda: number;
  prazo_minimo_dias: number;
  ativo: number;
  ficha_id: number | null;
  custo_unitario: number | null;
  preco_sugerido: number | null;
  margem_desejada_pct: number | null;
}

export interface FichaTecnicaRow extends RowDataPacket {
  id: number;
  produto_id: number;
  rendimento: number;
  custo_indireto_pct: number;
  margem_desejada_pct: number;
  custo_total: number;
  custo_unitario: number;
  preco_sugerido: number;
}

export interface FichaItemRow extends RowDataPacket {
  id: number;
  ficha_tecnica_id: number;
  insumo_id: number;
  insumo_nome?: string;
  unidade_compra?: string;
  custo_unidade_base?: number;
  quantidade_usada_base: number;
  subtotal_custo: number;
}

export const produtoRepository = {
  async listarPorLoja(lojaId: number, apenasAtivos = false): Promise<ProdutoRow[]> {
    const filtroAtivo = apenasAtivos ? 'AND p.ativo = 1' : '';
    const [rows] = await pool.query<ProdutoRow[]>(
      `SELECT p.*, f.id AS ficha_id, f.custo_unitario, f.preco_sugerido, f.margem_desejada_pct
       FROM produtos p
       LEFT JOIN fichas_tecnicas f ON f.produto_id = p.id
       WHERE p.loja_id = ? ${filtroAtivo}
       ORDER BY p.nome ASC`,
      [lojaId],
    );
    return rows;
  },

  async buscarPorId(id: number, lojaId: number): Promise<ProdutoRow | null> {
    const [rows] = await pool.query<ProdutoRow[]>(
      `SELECT p.*, f.id AS ficha_id, f.custo_unitario, f.preco_sugerido, f.margem_desejada_pct
       FROM produtos p
       LEFT JOIN fichas_tecnicas f ON f.produto_id = p.id
       WHERE p.id = ? AND p.loja_id = ?
       LIMIT 1`,
      [id, lojaId],
    );
    return rows[0] ?? null;
  },

  async criar(
    lojaId: number,
    dados: {
      nome: string;
      categoria: string;
      descricao?: string | null;
      preco_venda: number;
      prazo_minimo_dias: number;
      ativo: boolean;
    },
  ): Promise<ProdutoRow> {
    const [res] = await pool.query<ResultSetHeader>(
      `INSERT INTO produtos (loja_id, nome, categoria, descricao, preco_venda, prazo_minimo_dias, ativo)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        lojaId,
        dados.nome,
        dados.categoria,
        dados.descricao ?? null,
        dados.preco_venda,
        dados.prazo_minimo_dias,
        dados.ativo ? 1 : 0,
      ],
    );
    const produto = await this.buscarPorId(res.insertId, lojaId);
    if (!produto) throw new Error('Falha ao recuperar produto criado.');
    return produto;
  },

  async atualizar(
    id: number,
    lojaId: number,
    dados: {
      nome: string;
      categoria: string;
      descricao?: string | null;
      preco_venda: number;
      prazo_minimo_dias: number;
      ativo: boolean;
    },
  ): Promise<ProdutoRow | null> {
    await pool.query(
      `UPDATE produtos
       SET nome = ?, categoria = ?, descricao = ?, preco_venda = ?, prazo_minimo_dias = ?, ativo = ?
       WHERE id = ? AND loja_id = ?`,
      [
        dados.nome,
        dados.categoria,
        dados.descricao ?? null,
        dados.preco_venda,
        dados.prazo_minimo_dias,
        dados.ativo ? 1 : 0,
        id,
        lojaId,
      ],
    );
    return this.buscarPorId(id, lojaId);
  },

  async buscarFichaPorProduto(produtoId: number): Promise<FichaTecnicaRow | null> {
    const [rows] = await pool.query<FichaTecnicaRow[]>(
      'SELECT * FROM fichas_tecnicas WHERE produto_id = ? LIMIT 1',
      [produtoId],
    );
    return rows[0] ?? null;
  },

  async listarItensFicha(fichaId: number, conn?: PoolConnection): Promise<FichaItemRow[]> {
    const executor = conn ?? pool;
    const [rows] = await executor.query<FichaItemRow[]>(
      `SELECT fi.*, i.nome AS insumo_nome, i.unidade_compra, i.custo_unidade_base
       FROM ficha_itens fi
       INNER JOIN insumos i ON i.id = fi.insumo_id
       WHERE fi.ficha_tecnica_id = ?`,
      [fichaId],
    );
    return rows;
  },

  async salvarFichaEmTransacao(
    conn: PoolConnection,
    params: {
      produtoId: number;
      rendimento: number;
      custoIndiretoPct: number;
      margemDesejadaPct: number;
      custoTotal: number;
      custoUnitario: number;
      precoSugerido: number;
      precoVendaFinal?: number;
      itens: Array<{ insumoId: number; quantidadeUsadaBase: number; subtotalCusto: number }>;
    },
  ): Promise<number> {
    const [existentes] = await conn.query<FichaTecnicaRow[]>(
      'SELECT id FROM fichas_tecnicas WHERE produto_id = ? LIMIT 1',
      [params.produtoId],
    );

    let fichaId: number;
    if (existentes[0]) {
      fichaId = existentes[0].id;
      await conn.query(
        `UPDATE fichas_tecnicas
         SET rendimento = ?, custo_indireto_pct = ?, margem_desejada_pct = ?,
             custo_total = ?, custo_unitario = ?, preco_sugerido = ?
         WHERE id = ?`,
        [
          params.rendimento,
          params.custoIndiretoPct,
          params.margemDesejadaPct,
          params.custoTotal,
          params.custoUnitario,
          params.precoSugerido,
          fichaId,
        ],
      );
      await conn.query('DELETE FROM ficha_itens WHERE ficha_tecnica_id = ?', [fichaId]);
    } else {
      const [res] = await conn.query<ResultSetHeader>(
        `INSERT INTO fichas_tecnicas (produto_id, rendimento, custo_indireto_pct, margem_desejada_pct, custo_total, custo_unitario, preco_sugerido)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          params.produtoId,
          params.rendimento,
          params.custoIndiretoPct,
          params.margemDesejadaPct,
          params.custoTotal,
          params.custoUnitario,
          params.precoSugerido,
        ],
      );
      fichaId = res.insertId;
    }

    for (const item of params.itens) {
      await conn.query(
        `INSERT INTO ficha_itens (ficha_tecnica_id, insumo_id, quantidade_usada_base, subtotal_custo)
         VALUES (?, ?, ?, ?)`,
        [fichaId, item.insumoId, item.quantidadeUsadaBase, item.subtotalCusto],
      );
    }

    if (params.precoVendaFinal !== undefined) {
      await conn.query('UPDATE produtos SET preco_venda = ? WHERE id = ?', [
        params.precoVendaFinal,
        params.produtoId,
      ]);
    }

    return fichaId;
  },

  async buscarFichasPorInsumo(conn: PoolConnection, insumoId: number, lojaId: number) {
    const [rows] = await conn.query<(FichaTecnicaRow & { produto_nome: string; preco_venda: number })[]>(
      `SELECT DISTINCT f.*, p.nome AS produto_nome, p.preco_venda
       FROM fichas_tecnicas f
       INNER JOIN produtos p ON p.id = f.produto_id
       INNER JOIN ficha_itens fi ON fi.ficha_tecnica_id = f.id
       WHERE fi.insumo_id = ? AND p.loja_id = ?`,
      [insumoId, lojaId],
    );
    return rows;
  },

  async atualizarCustosFichaRecalculada(
    conn: PoolConnection,
    fichaId: number,
    dados: {
      custoTotal: number;
      custoUnitario: number;
      precoSugerido: number;
      itensAtualizados: Array<{ id: number; subtotalCusto: number }>;
    },
  ): Promise<void> {
    await conn.query(
      `UPDATE fichas_tecnicas SET custo_total = ?, custo_unitario = ?, preco_sugerido = ? WHERE id = ?`,
      [dados.custoTotal, dados.custoUnitario, dados.precoSugerido, fichaId],
    );
    for (const item of dados.itensAtualizados) {
      await conn.query('UPDATE ficha_itens SET subtotal_custo = ? WHERE id = ?', [
        item.subtotalCusto,
        item.id,
      ]);
    }
  },
};

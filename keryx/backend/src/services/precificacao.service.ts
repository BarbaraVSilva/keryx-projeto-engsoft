import { withTransaction } from '../config/db';
import { insumoRepository } from '../repositories/insumo.repository';
import { produtoRepository } from '../repositories/produto.repository';
import {
  calcularCustoUnidadeBase,
  calcularFichaTecnica,
  UnidadeCompra,
} from '../utils/decimal';
import { AppError } from '../utils/errors';

export interface AlertaMargem {
  produtoId: number;
  produtoNome: string;
  precoVendaAtual: number;
  novoPrecoSugerido: number;
}

/**
 * Serviço de insumos, fichas técnicas e precificação automática (UC03, UC04, UC05).
 */
export const precificacaoService = {
  async listarInsumos(lojaId: number, busca?: string) {
    return insumoRepository.listarPorLoja(lojaId, busca);
  },

  async criarInsumo(
    lojaId: number,
    dados: {
      nome: string;
      categoria: string;
      unidade_compra: UnidadeCompra;
      quantidade_embalagem: number;
      preco_pago: number;
    },
  ) {
    const custoBase = calcularCustoUnidadeBase(
      dados.unidade_compra,
      dados.quantidade_embalagem,
      dados.preco_pago,
    );
    return insumoRepository.criar(lojaId, { ...dados, custo_unidade_base: custoBase });
  },

  async atualizarInsumoERecalcular(
    id: number,
    lojaId: number,
    dados: {
      nome: string;
      categoria: string;
      unidade_compra: UnidadeCompra;
      quantidade_embalagem: number;
      preco_pago: number;
    },
  ) {
    const existente = await insumoRepository.buscarPorId(id, lojaId);
    if (!existente) {
      throw new AppError('Insumo não encontrado.', 404, 'INSUMO_NOT_FOUND');
    }

    const custoBase = calcularCustoUnidadeBase(
      dados.unidade_compra,
      dados.quantidade_embalagem,
      dados.preco_pago,
    );

    const resultado = await withTransaction(async (conn) => {
      await insumoRepository.atualizar(conn, id, lojaId, {
        ...dados,
        custo_unidade_base: custoBase,
      });

      const fichasVinculadas = await produtoRepository.buscarFichasPorInsumo(conn, id, lojaId);
      const alertasMargem: AlertaMargem[] = [];

      for (const ficha of fichasVinculadas) {
        const itens = await produtoRepository.listarItensFicha(ficha.id, conn);
        const calc = calcularFichaTecnica({
          itens: itens.map((item) => ({
            quantidadeUsadaBase: item.quantidade_usada_base,
            custoUnidadeBase: item.custo_unidade_base ?? 0,
          })),
          rendimento: ficha.rendimento,
          custoIndiretoPct: ficha.custo_indireto_pct,
          margemDesejadaPct: ficha.margem_desejada_pct,
        });

        await produtoRepository.atualizarCustosFichaRecalculada(conn, ficha.id, {
          custoTotal: calc.custoTotal,
          custoUnitario: calc.custoUnitario,
          precoSugerido: calc.precoSugerido,
          itensAtualizados: itens.map((item, idx) => ({
            id: item.id,
            subtotalCusto: calc.itensSubtotais[idx],
          })),
        });

        if (Number(ficha.preco_venda) < calc.precoSugerido) {
          alertasMargem.push({
            produtoId: ficha.produto_id,
            produtoNome: ficha.produto_nome,
            precoVendaAtual: Number(ficha.preco_venda),
            novoPrecoSugerido: calc.precoSugerido,
          });
        }
      }

      return {
        fichasRecalculadas: fichasVinculadas.length,
        alertasMargem,
      };
    });

    const insumoAtualizado = await insumoRepository.buscarPorId(id, lojaId);
    return { insumo: insumoAtualizado, ...resultado };
  },

  async excluirInsumo(id: number, lojaId: number) {
    const ok = await insumoRepository.excluir(id, lojaId);
    if (!ok) {
      throw new AppError('Insumo não encontrado.', 404, 'INSUMO_NOT_FOUND');
    }
  },

  async listarProdutos(lojaId: number, apenasAtivos = false) {
    const produtos = await produtoRepository.listarPorLoja(lojaId, apenasAtivos);
    return produtos.map((p) => ({
      ...p,
      ativo: Boolean(p.ativo),
      alerta_margem:
        p.preco_sugerido !== null && Number(p.preco_venda) < Number(p.preco_sugerido),
    }));
  },

  async criarProduto(
    lojaId: number,
    dados: {
      nome: string;
      categoria: string;
      descricao?: string | null;
      preco_venda: number;
      prazo_minimo_dias: number;
      ativo: boolean;
    },
  ) {
    return produtoRepository.criar(lojaId, dados);
  },

  async atualizarProduto(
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
  ) {
    const atualizado = await produtoRepository.atualizar(id, lojaId, dados);
    if (!atualizado) {
      throw new AppError('Produto não encontrado.', 404, 'PRODUTO_NOT_FOUND');
    }
    return atualizado;
  },

  async obterFichaTecnica(produtoId: number, lojaId: number) {
    const produto = await produtoRepository.buscarPorId(produtoId, lojaId);
    if (!produto) {
      throw new AppError('Produto não encontrado.', 404, 'PRODUTO_NOT_FOUND');
    }
    const ficha = await produtoRepository.buscarFichaPorProduto(produtoId);
    if (!ficha) {
      return { produto, ficha: null, itens: [] };
    }
    const itens = await produtoRepository.listarItensFicha(ficha.id);
    return { produto, ficha, itens };
  },

  async salvarFichaTecnica(
    produtoId: number,
    lojaId: number,
    dados: {
      rendimento: number;
      custo_indireto_pct: number;
      margem_desejada_pct: number;
      preco_venda_final?: number;
      itens: Array<{ insumo_id: number; quantidade_usada_base: number }>;
    },
  ) {
    const produto = await produtoRepository.buscarPorId(produtoId, lojaId);
    if (!produto) {
      throw new AppError('Produto não encontrado.', 404, 'PRODUTO_NOT_FOUND');
    }

    const insumosDaLoja = await Promise.all(
      dados.itens.map(async (item) => {
        const insumo = await insumoRepository.buscarPorId(item.insumo_id, lojaId);
        if (!insumo) {
          throw new AppError(
            `Insumo #${item.insumo_id} não encontrado na sua loja.`,
            404,
            'INSUMO_NOT_FOUND',
          );
        }
        return {
          insumoId: insumo.id,
          quantidadeUsadaBase: item.quantidade_usada_base,
          custoUnidadeBase: insumo.custo_unidade_base,
        };
      }),
    );

    const calc = calcularFichaTecnica({
      itens: insumosDaLoja.map((i) => ({
        quantidadeUsadaBase: i.quantidadeUsadaBase,
        custoUnidadeBase: i.custoUnidadeBase,
      })),
      rendimento: dados.rendimento,
      custoIndiretoPct: dados.custo_indireto_pct,
      margemDesejadaPct: dados.margem_desejada_pct,
    });

    await withTransaction((conn) =>
      produtoRepository.salvarFichaEmTransacao(conn, {
        produtoId,
        rendimento: dados.rendimento,
        custoIndiretoPct: dados.custo_indireto_pct,
        margemDesejadaPct: dados.margem_desejada_pct,
        custoTotal: calc.custoTotal,
        custoUnitario: calc.custoUnitario,
        precoSugerido: calc.precoSugerido,
        precoVendaFinal: dados.preco_venda_final ?? calc.precoSugerido,
        itens: insumosDaLoja.map((item, idx) => ({
          insumoId: item.insumoId,
          quantidadeUsadaBase: item.quantidadeUsadaBase,
          subtotalCusto: calc.itensSubtotais[idx],
        })),
      }),
    );

    return this.obterFichaTecnica(produtoId, lojaId);
  },
};

import { encomendaRepository } from '../repositories/encomenda.repository';
import { financeiroRepository } from '../repositories/financeiro.repository';
import { precificacaoService } from './precificacao.service';
import { AppError } from '../utils/errors';

/**
 * Serviço de fluxo de caixa e indicadores consolidados do Dashboard (UC11).
 */
export const financeiroService = {
  async listarMovimentacoes(
    lojaId: number,
    filtros?: { inicio?: string; fim?: string; tipo?: 'ENTRADA' | 'SAIDA' },
  ) {
    return financeiroRepository.listar(lojaId, filtros);
  },

  async registrarManual(
    lojaId: number,
    dados: {
      tipo: 'ENTRADA' | 'SAIDA';
      categoria: string;
      descricao: string;
      valor: number;
      data_movimento: string;
    },
  ) {
    const id = await financeiroRepository.inserir({
      lojaId,
      tipo: dados.tipo,
      categoria: dados.categoria,
      descricao: dados.descricao,
      valor: dados.valor,
      dataMovimento: dados.data_movimento,
      origemAutomatica: false,
    });
    return { id, ...dados };
  },

  async excluirManual(id: number, lojaId: number) {
    const ok = await financeiroRepository.excluirManual(id, lojaId);
    if (!ok) {
      throw new AppError(
        'Movimentação não encontrada ou gerada automaticamente por encomenda.',
        404,
        'MOVIMENTACAO_NOT_DELETABLE',
      );
    }
  },

  async obterDashboard(lojaId: number, inicio: string, fim: string) {
    const resumo = await financeiroRepository.resumoPeriodo(lojaId, inicio, fim);
    const todasEncomendas = await encomendaRepository.listarPorLoja(lojaId);
    const produtos = await precificacaoService.listarProdutos(lojaId, true);

    const agora = new Date();
    const proximasEntregas = todasEncomendas
      .filter(
        (e) =>
          e.status !== 'ENTREGUE' &&
          e.status !== 'CANCELADO' &&
          new Date(e.data_entrega) >= new Date(agora.toDateString()),
      )
      .slice(0, 8);

    const pendentesSinal = todasEncomendas.filter(
      (e) => e.status === 'AGUARDANDO_SINAL' && !e.sinal_pago,
    );

    const alertasMargem = produtos.filter((p) => p.alerta_margem);

    return {
      resumo,
      proximasEntregas,
      pendentesSinal,
      alertasMargem,
    };
  },
};

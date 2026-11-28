import {
  telemetriaRepository,
  EventoUXInput,
  TipoEventoUX,
} from '../repositories/telemetria.repository';

export interface MetricasUXResumo {
  periodoDias: number;
  totalEventos: number;
  totalPageViews: number;
  totalAcoes: number;
  razaoInteracaoPorTela: number;
  telasMaisAcessadas: Array<{
    rota: string;
    modulo: string;
    total: number;
    percentual: number;
  }>;
  acoesMaisUtilizadas: Array<{
    elemento: string;
    modulo: string;
    total: number;
    percentual: number;
  }>;
  horarioPico: { hora: number; total: number } | null;
  distribuicaoHoraria: Array<{ hora: number; total: number }>;
  tempoMedioPorModulo: Array<{ modulo: string; tempoMedioSegundos: number }>;
  ultimosEventos: Array<{
    id: number;
    tipo: TipoEventoUX;
    modulo: string;
    rota: string;
    elemento: string | null;
    duracao_ms: number;
    criado_em: string;
  }>;
}

export const telemetriaService = {
  async registrarEvento(dados: EventoUXInput): Promise<number> {
    const moduloNormalizado = (dados.modulo || 'Geral').trim().slice(0, 60);
    const rotaNormalizada = (dados.rota || '/').trim().slice(0, 120);
    const elementoNormalizado = dados.elemento ? dados.elemento.trim().slice(0, 120) : null;
    const duracaoNormalizada = Math.max(0, Math.min(dados.duracao_ms ?? 0, 86400000));

    return telemetriaRepository.salvar({
      loja_id: dados.loja_id,
      usuario_id: dados.usuario_id ?? null,
      tipo: dados.tipo,
      modulo: moduloNormalizado,
      rota: rotaNormalizada,
      elemento: elementoNormalizado,
      duracao_ms: duracaoNormalizada,
      metadados: dados.metadados ?? null,
    });
  },

  async obterPainelMetricas(lojaId: number, dias = 30): Promise<MetricasUXResumo> {
    const periodo = Math.max(1, Math.min(dias, 365));

    const [
      totalGeral,
      telas,
      acoes,
      distribuicao,
      tempoModulos,
      recentes,
    ] = await Promise.all([
      telemetriaRepository.contarTotal(lojaId, periodo),
      telemetriaRepository.telasMaisAcessadas(lojaId, periodo, 8),
      telemetriaRepository.acoesMaisUtilizadas(lojaId, periodo, 8),
      telemetriaRepository.distribuicaoPorHora(lojaId, periodo),
      telemetriaRepository.tempoMedioPorModulo(lojaId, periodo),
      telemetriaRepository.listarRecentes(lojaId, 30),
    ]);

    const totalPageViews = telas.reduce((acc, t) => acc + t.total, 0);
    const totalAcoes = acoes.reduce((acc, a) => acc + a.total, 0);

    const telasComPct = telas.map((t) => ({
      ...t,
      percentual: totalPageViews > 0 ? Number(((t.total / totalPageViews) * 100).toFixed(1)) : 0,
    }));

    const acoesComPct = acoes.map((a) => ({
      ...a,
      percentual: totalAcoes > 0 ? Number(((a.total / totalAcoes) * 100).toFixed(1)) : 0,
    }));

    let pico: { hora: number; total: number } | null = null;
    for (const h of distribuicao) {
      if (!pico || h.total > pico.total) {
        if (h.total > 0) pico = h;
      }
    }

    const razaoInteracaoPorTela =
      totalPageViews > 0 ? Number((totalAcoes / totalPageViews).toFixed(2)) : 0;

    return {
      periodoDias: periodo,
      totalEventos: totalGeral,
      totalPageViews,
      totalAcoes,
      razaoInteracaoPorTela,
      telasMaisAcessadas: telasComPct,
      acoesMaisUtilizadas: acoesComPct,
      horarioPico: pico,
      distribuicaoHoraria: distribuicao,
      tempoMedioPorModulo: tempoModulos,
      ultimosEventos: recentes.map((r) => ({
        id: r.id,
        tipo: r.tipo,
        modulo: r.modulo,
        rota: r.rota,
        elemento: r.elemento,
        duracao_ms: r.duracao_ms,
        criado_em: r.criado_em,
      })),
    };
  },

  async gerarCSV(lojaId: number, dias = 30): Promise<string> {
    const rows = await telemetriaRepository.exportarTodos(lojaId, dias);
    const cabecalho = 'id;tipo;modulo;rota;elemento;duracao_ms;criado_em\n';
    const linhas = rows
      .map(
        (r) =>
          `${r.id};"${r.tipo}";"${r.modulo}";"${r.rota}";"${(r.elemento || '').replace(/"/g, '""')}";${r.duracao_ms};"${r.criado_em}"`,
      )
      .join('\n');
    return cabecalho + linhas;
  },
};

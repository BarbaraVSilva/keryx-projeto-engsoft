import api from './api';

export type TipoEventoUX =
  | 'PAGINA_VISITADA'
  | 'ACAO_CLICADA'
  | 'MODAL_ABERTO'
  | 'RELATORIO_GERADO';

export interface EventoUXPayload {
  tipo: TipoEventoUX;
  modulo: string;
  rota: string;
  elemento?: string | null;
  duracao_ms?: number;
  metadados?: Record<string, unknown> | null;
}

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

export const telemetryService = {
  async registrarEvento(payload: EventoUXPayload): Promise<void> {
    try {
      // Envia em segundo plano sem travar a interface
      await api.post('/telemetria/evento', payload);
    } catch {
      // Falha silenciosa em caso de offline para não afetar o usuário
    }
  },

  async obterMetricas(dias = 30): Promise<MetricasUXResumo> {
    const { data } = await api.get<MetricasUXResumo>('/telemetria/metricas', {
      params: { dias },
    });
    return data;
  },

  async baixarExportacao(dias = 30, formato: 'csv' | 'json' = 'csv'): Promise<void> {
    const response = await api.get('/telemetria/exportar', {
      params: { dias, formato },
      responseType: 'blob',
    });

    const blob = new Blob([response.data], {
      type: formato === 'json' ? 'application/json' : 'text/csv;charset=utf-8;',
    });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keryx-metricas-ux-${dias}dias.${formato}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  },
};

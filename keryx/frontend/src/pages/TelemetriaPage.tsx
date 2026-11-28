import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  MousePointerClick,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { MetricasUXResumo, telemetryService } from '../services/telemetry';
import { formatarDataHora } from '../utils/format';
import { BlueprintEmptyState } from '../components/BlueprintEmptyState';

export function TelemetriaPage() {
  const [dias, setDias] = useState<number>(30);
  const [metricas, setMetricas] = useState<MetricasUXResumo | null>(null);
  const [carregando, setCarregando] = useState<boolean>(true);
  const [exportando, setExportando] = useState<boolean>(false);

  async function carregar() {
    setCarregando(true);
    try {
      const data = await telemetryService.obterMetricas(dias);
      setMetricas(data);
    } catch {
      // Ignora falha silenciosamente
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [dias]);

  async function handleExportar(formato: 'csv' | 'json') {
    setExportando(true);
    try {
      await telemetryService.baixarExportacao(dias, formato);
    } finally {
      setExportando(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-[#06B6D4] border border-cyan-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              Telemetria &amp; Auditoria de UX
            </span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight mt-1">
            Métricas de Interação Humano-Computador (IHC)
          </h1>
          <p className="text-sm text-slate-500">
            Acompanhe o comportamento de navegação, telas mais visitadas, ações mais executadas e horários de pico.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={dias}
            onChange={(e) => setDias(Number(e.target.value))}
            className="px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-xs font-semibold text-slate-700 shadow-xs"
          >
            <option value={7}>Últimos 7 dias</option>
            <option value={15}>Últimos 15 dias</option>
            <option value={30}>Últimos 30 dias</option>
            <option value={90}>Últimos 90 dias</option>
          </select>

          <button
            onClick={() => handleExportar('csv')}
            disabled={exportando}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#CBD5E1] hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            title="Exportar dados de telemetria em CSV para o TCC"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            Exportar CSV
          </button>

          <button
            onClick={() => handleExportar('json')}
            disabled={exportando}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#CBD5E1] hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            title="Exportar dados estruturados em JSON"
          >
            <Download className="w-3.5 h-3.5 text-[#06B6D4]" />
            JSON
          </button>

          <button
            onClick={carregar}
            disabled={carregando}
            className="p-2 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-slate-600 cursor-pointer shadow-xs"
            title="Recarregar métricas"
          >
            <RefreshCw className={`w-4 h-4 ${carregando ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 4 Cards Principais de IHC */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total de Eventos Registrados</span>
            <Activity className="w-4 h-4 text-[#06B6D4]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] font-mono-num">
            {carregando ? '...' : (metricas?.totalEventos ?? 0).toLocaleString('pt-BR')}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Trilha completa de auditoria de uso
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Visualizações de Tela</span>
            <Eye className="w-4 h-4 text-[#0EA5E9]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] font-mono-num">
            {carregando ? '...' : (metricas?.totalPageViews ?? 0).toLocaleString('pt-BR')}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Páginas e rotas navegadas
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Ações e Cliques Críticos</span>
            <MousePointerClick className="w-4 h-4 text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#10B981] font-mono-num">
            {carregando ? '...' : (metricas?.totalAcoes ?? 0).toLocaleString('pt-BR')}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Botões, cálculos e emissão de OS
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Índice de Engajamento IHC</span>
            <BarChart3 className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] font-mono-num">
            {carregando ? '...' : `${metricas?.razaoInteracaoPorTela ?? 0}x`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Média de ações executadas por tela
          </p>
        </div>
      </div>

      {/* Grid de Telas Mais Acessadas vs Ações Mais Utilizadas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Telas Mais Acessadas */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Telas Mais Acessadas
              </h2>
              <p className="text-xs text-slate-500">
                Rotas com maior volume de page views no período.
              </p>
            </div>
          </div>

          {!carregando && (metricas?.telasMaisAcessadas.length ?? 0) === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center border border-dashed border-[#E2E8F0] rounded-lg">
              Nenhuma visualização de tela registrada no período.
            </p>
          ) : (
            <div className="space-y-3">
              {(metricas?.telasMaisAcessadas ?? []).map((t, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate max-w-xs sm:max-w-md">
                      <span className="font-mono-num font-semibold text-slate-500">
                        {t.rota}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                        {t.modulo}
                      </span>
                    </div>
                    <span className="font-mono-num text-slate-700 font-semibold shrink-0">
                      {t.total} ({t.percentual}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#06B6D4] rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, t.percentual)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ações Mais Utilizadas */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Funcionalidades &amp; Ações Mais Utilizadas
              </h2>
              <p className="text-xs text-slate-500">
                Operações de negócio mais acionadas pelos operadores.
              </p>
            </div>
          </div>

          {!carregando && (metricas?.acoesMaisUtilizadas.length ?? 0) === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center border border-dashed border-[#E2E8F0] rounded-lg">
              Nenhuma ação interativa registrada no período.
            </p>
          ) : (
            <div className="space-y-3">
              {(metricas?.acoesMaisUtilizadas ?? []).map((a, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate max-w-xs sm:max-w-md">
                      <span className="font-semibold text-[#0F172A] truncate">
                        {a.elemento}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-cyan-50 text-cyan-800 border border-cyan-200 shrink-0">
                        {a.modulo}
                      </span>
                    </div>
                    <span className="font-mono-num text-slate-700 font-semibold shrink-0">
                      {a.total} ({a.percentual}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#10B981] rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, a.percentual)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Histograma de Distribuição Horária (Horários de Pico) */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Distribuição de Uso por Hora do Dia (Horários de Pico)
            </h2>
            <p className="text-xs text-slate-500">
              Identifica a concentração de turnos de trabalho e produção no ateliê.
            </p>
          </div>
          {metricas?.horarioPico && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200">
              <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
              Pico às {String(metricas.horarioPico.hora).padStart(2, '0')}:00h ({metricas.horarioPico.total} eventos)
            </span>
          )}
        </div>

        <div className="pt-4 pb-2 overflow-x-auto">
          <div className="min-w-[600px] flex items-end justify-between gap-1.5 h-36 border-b border-[#E2E8F0] pb-2">
            {(metricas?.distribuicaoHoraria ?? []).map((item) => {
              const max = Math.max(1, ...(metricas?.distribuicaoHoraria.map((x) => x.total) ?? [1]));
              const alturaPct = Math.round((item.total / max) * 100);
              const ehPico = metricas?.horarioPico?.hora === item.hora && item.total > 0;

              return (
                <div
                  key={item.hora}
                  className="flex-1 flex flex-col items-center justify-end h-full group"
                  title={`${String(item.hora).padStart(2, '0')}:00h - ${item.total} eventos`}
                >
                  <span className="text-[10px] font-mono-num text-slate-400 group-hover:text-slate-800 transition-colors mb-1">
                    {item.total > 0 ? item.total : ''}
                  </span>
                  <div
                    className={`w-full max-w-[20px] rounded-t transition-all ${
                      ehPico
                        ? 'bg-[#06B6D4]'
                        : item.total > 0
                          ? 'bg-slate-700 hover:bg-slate-900'
                          : 'bg-slate-100'
                    }`}
                    style={{ height: `${Math.max(4, alturaPct)}%` }}
                  />
                  <span className="text-[10px] font-mono-num text-slate-500 mt-2">
                    {String(item.hora).padStart(2, '0')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Trilha de Auditoria Recente de UX */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Trilha Recente de Auditoria e Telemetria
            </h2>
            <p className="text-xs text-slate-500">
              Registro cronológico dos últimos eventos de uso da plataforma.
            </p>
          </div>
          <span className="text-xs font-mono-num text-slate-400">
            Últimos {metricas?.ultimosEventos.length ?? 0} registros
          </span>
        </div>

        {!carregando && (metricas?.ultimosEventos.length ?? 0) === 0 ? (
          <div className="p-8">
            <BlueprintEmptyState
              titulo="Nenhum evento registrado ainda"
              descricao="Conforme você e seus clientes utilizarem o Keryx, os dados de telemetria e auditoria aparecerão aqui em tempo real."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Data / Hora</th>
                  <th className="py-3 px-4 font-semibold">Tipo de Evento</th>
                  <th className="py-3 px-4 font-semibold">Módulo</th>
                  <th className="py-3 px-4 font-semibold">Rota</th>
                  <th className="py-3 px-4 font-semibold">Elemento / Ação</th>
                  <th className="py-3 px-4 font-semibold text-right">Duração</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {(metricas?.ultimosEventos ?? []).map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono-num text-slate-600">
                      {formatarDataHora(ev.criado_em)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          ev.tipo === 'ACAO_CLICADA'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : ev.tipo === 'MODAL_ABERTO'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : ev.tipo === 'RELATORIO_GERADO'
                                ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {ev.tipo}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-[#0F172A]">
                      {ev.modulo}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-600">
                      {ev.rota}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {ev.elemento || '—'}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-right text-slate-500">
                      {ev.duracao_ms > 0 ? `${(ev.duracao_ms / 1000).toFixed(1)}s` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

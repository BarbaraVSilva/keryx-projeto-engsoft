import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  DollarSign,
  Gauge,
  Plus,
  TrendingUp,
} from 'lucide-react';
import api from '../services/api';
import { Encomenda, Produto } from '../types';
import {
  calcularLeadTime,
  formatarBRL,
  formatarDataHora,
} from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { BlueprintEmptyState } from '../components/BlueprintEmptyState';
import { useAuth } from '../contexts/AuthContext';

interface DashboardResponse {
  resumo: {
    entradas: number;
    saidas: number;
    lucroLiquido: number;
    aReceber: number;
  };
  proximasEntregas: Encomenda[];
  pendentesSinal: Encomenda[];
  alertasMargem: Produto[];
}

export function DashboardPage() {
  const navigate = useNavigate();
  const { loja } = useAuth();

  const hoje = new Date();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)
    .toISOString()
    .slice(0, 10);

  const [inicio, setInicio] = useState(inicioMes);
  const [fim, setFim] = useState(fimMes);
  const [dados, setDados] = useState<DashboardResponse | null>(null);
  const [capacidadeHoje, setCapacidadeHoje] = useState<{
    ocupadas: number;
    limite: number;
  }>({ ocupadas: 0, limite: loja?.capacidade_diaria_padrao ?? 5 });
  const [carregando, setCarregando] = useState(true);

  async function carregar() {
    setCarregando(true);
    try {
      const hojeISO = new Date().toISOString().slice(0, 10);
      const [dashRes, capRes] = await Promise.all([
        api.get<DashboardResponse>('/financeiro/dashboard', {
          params: { inicio, fim },
        }),
        api.get<{ ocupadas: number; limite: number }>('/encomendas/capacidade', {
          params: { data: hojeISO },
        }),
      ]);
      setDados(dashRes.data);
      setCapacidadeHoje(capRes.data);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [inicio, fim]);

  const entradas = dados?.resumo?.entradas ?? 0;
  const lucro = dados?.resumo?.lucroLiquido ?? 0;
  const aReceber = dados?.resumo?.aReceber ?? 0;
  const margemPeriodo = entradas > 0 ? Math.round((lucro / entradas) * 100) : 0;
  const ocupacaoPct =
    capacidadeHoje.limite > 0
      ? Math.min(100, Math.round((capacidadeHoje.ocupadas / capacidadeHoje.limite) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Cabeçalho e filtro de período */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Painel Operacional
          </h1>
          <p className="text-sm text-slate-500">
            Visão consolidada de entregas, rentabilidade e capacidade de produção.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs font-mono-num text-slate-700"
          />
          <span className="text-xs text-slate-400">até</span>
          <input
            type="date"
            value={fim}
            onChange={(e) => setFim(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs font-mono-num text-slate-700"
          />
          <button
            onClick={() => navigate('/encomendas')}
            className="ml-1 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nova Encomenda
          </button>
        </div>
      </div>

      {/* 4 KPIs principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Entradas no Período</span>
            <DollarSign className="w-4 h-4 text-[#06B6D4]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] font-mono-num">
            {carregando ? '...' : formatarBRL(entradas)}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono-num">
            Saídas: {formatarBRL(dados?.resumo?.saidas ?? 0)}
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Lucro Líquido &amp; Margem</span>
            <TrendingUp className="w-4 h-4 text-[#10B981]" />
          </div>
          <p
            className={`mt-2 text-2xl font-bold font-mono-num ${
              lucro >= 0 ? 'text-[#10B981]' : 'text-rose-600'
            }`}
          >
            {carregando ? '...' : formatarBRL(lucro)}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono-num">
            Margem consolidada: {margemPeriodo}%
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Saldo a Receber</span>
            <Clock className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] font-mono-num">
            {carregando ? '...' : formatarBRL(aReceber)}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono-num">
            {dados?.pendentesSinal.length ?? 0} pedido(s) aguardando sinal
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Capacidade Ocupada (Hoje)</span>
            <Gauge className="w-4 h-4 text-[#0EA5E9]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] font-mono-num">
            {capacidadeHoje.ocupadas} / {capacidadeHoje.limite}
          </p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                ocupacaoPct >= 100
                  ? 'bg-[#F59E0B]'
                  : 'bg-[#06B6D4]'
              }`}
              style={{ width: `${ocupacaoPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Alertas de Margem (Produtos abaixo da meta após reajuste de insumo) */}
      {(dados?.alertasMargem.length ?? 0) > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                {dados!.alertasMargem.length} produto(s) com preço abaixo da margem desejada
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                {dados!.alertasMargem
                  .slice(0, 3)
                  .map(
                    (p) =>
                      `${p.nome} (atual ${formatarBRL(p.preco_venda)} vs. sugerido ${formatarBRL(p.preco_sugerido)})`,
                  )
                  .join(' · ')}
              </p>
            </div>
          </div>
          <Link
            to="/produtos"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100/60 shrink-0"
          >
            Revisar Catálogo <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Grid Inferior: Próximas Entregas + Aguardando Sinal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Próximas Entregas na Fila
              </h2>
              <p className="text-xs text-slate-500">
                Ordenadas por Lead Time (prazo restante até entrega).
              </p>
            </div>
            <Link
              to="/encomendas"
              className="text-xs font-semibold text-[#06B6D4] hover:underline flex items-center gap-1"
            >
              Abrir Fila <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!carregando && (dados?.proximasEntregas.length ?? 0) === 0 ? (
            <BlueprintEmptyState
              titulo="Nenhuma entrega ativa no radar"
              descricao="Cadastre sua primeira encomenda para acompanhar prazos e produção aqui."
              acaoLabel="Criar Encomenda"
              onAcao={() => navigate('/encomendas')}
            />
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {(dados?.proximasEntregas ?? []).map((enc) => {
                const lead = calcularLeadTime(enc.data_entrega);
                return (
                  <div
                    key={enc.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-xs font-semibold text-slate-500">
                          #{enc.codigo_publico}
                        </span>
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {enc.cliente_nome || `Cliente #${enc.cliente_id}`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono-num">
                        Entrega: {formatarDataHora(enc.data_entrega)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-mono-num font-medium border ${
                          lead.atrasado
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : lead.urgente
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {lead.texto}
                      </span>
                      <StatusBadge status={enc.status} />
                      <span className="text-sm font-semibold text-[#0F172A] font-mono-num min-w-20 text-right">
                        {formatarBRL(enc.valor_total)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <h2 className="text-base font-semibold text-[#0F172A] mb-1">
            Aguardando Sinal
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Pedidos aguardando confirmação de entrada.
          </p>

          {(dados?.pendentesSinal.length ?? 0) === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center border border-dashed border-[#E2E8F0] rounded-lg">
              Nenhum sinal pendente no momento.
            </p>
          ) : (
            <div className="space-y-3">
              {dados!.pendentesSinal.map((enc) => (
                <Link
                  key={enc.id}
                  to="/encomendas"
                  className="block p-3 rounded-lg border border-[#E2E8F0] hover:border-[#06B6D4] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-num font-semibold text-slate-500">
                      #{enc.codigo_publico}
                    </span>
                    <span className="text-xs font-mono-num font-semibold text-[#F59E0B]">
                      Sinal {formatarBRL(enc.valor_sinal)}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-[#0F172A] mt-1">
                    {enc.cliente_nome}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

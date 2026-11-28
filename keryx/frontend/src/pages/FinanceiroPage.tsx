import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import api from '../services/api';
import { MovimentacaoFinanceira } from '../types';
import { formatarBRL, formatarDataCurta } from '../utils/format';
import { BlueprintEmptyState } from '../components/BlueprintEmptyState';

export function FinanceiroPage() {
  const hoje = new Date();
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)
    .toISOString()
    .slice(0, 10);

  const [inicio, setInicio] = useState(inicioMes);
  const [fim, setFim] = useState(fimMes);
  const [tipoFiltro, setTipoFiltro] = useState<'' | 'ENTRADA' | 'SAIDA'>('');
  const [movimentacoes, setMovimentacoes] = useState<MovimentacaoFinanceira[]>([]);
  const [carregando, setCarregando] = useState(true);

  const [modalAberto, setModalAberto] = useState(false);
  const [tipo, setTipo] = useState<'ENTRADA' | 'SAIDA'>('SAIDA');
  const [categoria, setCategoria] = useState('Compra de Insumos');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [dataMovimento, setDataMovimento] = useState(
    hoje.toISOString().slice(0, 10),
  );
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    setCarregando(true);
    try {
      const { data } = await api.get<MovimentacaoFinanceira[]>(
        '/financeiro/movimentacoes',
        {
          params: {
            inicio,
            fim,
            tipo: tipoFiltro || undefined,
          },
        },
      );
      setMovimentacoes(data);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [inicio, fim, tipoFiltro]);

  const totais = useMemo(() => {
    let entradas = 0;
    let saidas = 0;
    for (const m of movimentacoes) {
      if (m.tipo === 'ENTRADA') entradas += Number(m.valor);
      else saidas += Number(m.valor);
    }
    return { entradas, saidas, saldo: entradas - saidas };
  }, [movimentacoes]);

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      await api.post('/financeiro/movimentacoes', {
        tipo,
        categoria,
        descricao,
        valor: Number(valor),
        data_movimento: dataMovimento,
      });
      setModalAberto(false);
      setDescricao('');
      setValor('');
      await carregar();
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluir(m: MovimentacaoFinanceira) {
    if (Boolean(m.origem_automatica)) return;
    if (!window.confirm(`Excluir lançamento "${m.descricao}"?`)) return;
    await api.delete(`/financeiro/movimentacoes/${m.id}`);
    await carregar();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Fluxo de Caixa
          </h1>
          <p className="text-sm text-slate-500">
            Entradas automáticas de sinais/quitações e despesas operacionais da produção.
          </p>
        </div>

        <button
          onClick={() => setModalAberto(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Novo Lançamento
        </button>
      </div>

      {/* Cards Resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <ArrowUpCircle className="w-4 h-4 text-[#10B981]" />
            Total de Entradas
          </span>
          <p className="mt-1.5 text-xl font-bold font-mono-num text-[#10B981]">
            {formatarBRL(totais.entradas)}
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <ArrowDownCircle className="w-4 h-4 text-rose-500" />
            Total de Saídas
          </span>
          <p className="mt-1.5 text-xl font-bold font-mono-num text-rose-600">
            {formatarBRL(totais.saidas)}
          </p>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <span className="text-xs font-medium text-slate-500">
            Saldo Líquido Filtrado
          </span>
          <p
            className={`mt-1.5 text-xl font-bold font-mono-num ${
              totais.saldo >= 0 ? 'text-[#0F172A]' : 'text-rose-600'
            }`}
          >
            {formatarBRL(totais.saldo)}
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-2.5 bg-white border border-[#E2E8F0] rounded-xl p-3.5">
        <input
          type="date"
          value={inicio}
          onChange={(e) => setInicio(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-mono-num"
        />
        <span className="text-xs text-slate-400">até</span>
        <input
          type="date"
          value={fim}
          onChange={(e) => setFim(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-mono-num"
        />
        <select
          value={tipoFiltro}
          onChange={(e) => setTipoFiltro(e.target.value as '' | 'ENTRADA' | 'SAIDA')}
          className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs"
        >
          <option value="">Entradas e Saídas</option>
          <option value="ENTRADA">Somente Entradas</option>
          <option value="SAIDA">Somente Saídas</option>
        </select>
      </div>

      {!carregando && movimentacoes.length === 0 ? (
        <BlueprintEmptyState
          titulo="Nenhuma movimentação no período"
          descricao="Confirme sinais em encomendas ou registre compras e despesas manuais para acompanhar seu saldo."
          acaoLabel="Registrar Lançamento"
          onAcao={() => setModalAberto(true)}
        />
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Data</th>
                  <th className="py-3 px-4 font-semibold">Descrição</th>
                  <th className="py-3 px-4 font-semibold">Categoria</th>
                  <th className="py-3 px-4 font-semibold">Origem</th>
                  <th className="py-3 px-4 font-semibold text-right">Valor</th>
                  <th className="py-3 px-4 font-semibold text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {movimentacoes.map((m) => {
                  const auto = Boolean(m.origem_automatica);
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono-num text-xs text-slate-600">
                        {formatarDataCurta(m.data_movimento)}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#0F172A]">
                        {m.descricao}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        {m.categoria}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            auto
                              ? 'bg-cyan-50 text-cyan-800 border-cyan-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {auto ? 'Automático' : 'Manual'}
                        </span>
                      </td>
                      <td
                        className={`py-3 px-4 font-mono-num text-right font-semibold ${
                          m.tipo === 'ENTRADA' ? 'text-[#10B981]' : 'text-rose-600'
                        }`}
                      >
                        {m.tipo === 'ENTRADA' ? '+' : '-'}{' '}
                        {formatarBRL(m.valor)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        {!auto ? (
                          <button
                            onClick={() => handleExcluir(m)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Excluir lançamento manual"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-300">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Novo Lançamento */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">
                Novo Lançamento Financeiro
              </h2>
              <button
                onClick={() => setModalAberto(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvar} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Tipo
                  </label>
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value as 'ENTRADA' | 'SAIDA')}
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm"
                  >
                    <option value="SAIDA">Saída / Despesa</option>
                    <option value="ENTRADA">Entrada Avulsa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Data
                  </label>
                  <input
                    type="date"
                    required
                    value={dataMovimento}
                    onChange={(e) => setDataMovimento(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Categoria
                </label>
                <input
                  type="text"
                  required
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Descrição
                </label>
                <input
                  type="text"
                  required
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Ex.: Compra de embalagens atacado"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Valor (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-sm font-semibold cursor-pointer"
                >
                  {salvando ? 'Salvando...' : 'Salvar Lançamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

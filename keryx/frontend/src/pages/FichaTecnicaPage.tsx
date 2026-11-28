import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import api from '../services/api';
import { FichaItem, FichaTecnica, Insumo, Produto } from '../types';
import { formatarBRL, rotuloUnidadeBase } from '../utils/format';
import { useUXTracking } from '../hooks/useUXTracking';

interface ItemEditavel {
  insumo_id: number;
  quantidade_usada_base: number;
}

export function FichaTecnicaPage() {
  const { id } = useParams<{ id: string }>();

  const [produto, setProduto] = useState<Produto | null>(null);
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [rendimento, setRendimento] = useState('1');
  const [custoIndiretoPct, setCustoIndiretoPct] = useState('15');
  const [margemDesejadaPct, setMargemDesejadaPct] = useState('45');
  const [precoFinal, setPrecoFinal] = useState('');
  const [itens, setItens] = useState<ItemEditavel[]>([]);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [salvoMsg, setSalvoMsg] = useState('');
  const [erro, setErro] = useState('');
  const { trackAction } = useUXTracking();

  useEffect(() => {
    async function carregar() {
      setCarregando(true);
      try {
        const [fichaRes, insumosRes] = await Promise.all([
          api.get<{
            produto: Produto;
            ficha: FichaTecnica | null;
            itens: FichaItem[];
          }>(`/produtos/${id}/ficha-tecnica`),
          api.get<Insumo[]>('/insumos'),
        ]);
        setProduto(fichaRes.data.produto);
        setInsumos(insumosRes.data);

        if (fichaRes.data.ficha) {
          setRendimento(String(fichaRes.data.ficha.rendimento));
          setCustoIndiretoPct(String(fichaRes.data.ficha.custo_indireto_pct));
          setMargemDesejadaPct(String(fichaRes.data.ficha.margem_desejada_pct));
        }
        setPrecoFinal(String(fichaRes.data.produto.preco_venda ?? 0));
        setItens(
          fichaRes.data.itens.map((it: FichaItem) => ({
            insumo_id: it.insumo_id,
            quantidade_usada_base: Number(it.quantidade_usada_base),
          })),
        );
      } catch (err: any) {
        setErro(
          err?.response?.data?.message ||
            err?.response?.data?.error ||
            'Erro ao carregar ficha técnica.',
        );
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [id]);

  const mapaInsumos = useMemo(() => {
    const map = new Map<number, Insumo>();
    insumos.forEach((ins) => map.set(ins.id, ins));
    return map;
  }, [insumos]);

  // Cálculo dinâmico em tempo real (espelha a fórmula do backend)
  const metricas = useMemo(() => {
    const custoDireto = itens.reduce((acc, item) => {
      const ins = mapaInsumos.get(item.insumo_id);
      if (!ins) return acc;
      return acc + Number(ins.custo_unidade_base) * Number(item.quantidade_usada_base || 0);
    }, 0);

    const indPct = Number(custoIndiretoPct) || 0;
    const rend = Math.max(1, Number(rendimento) || 1);
    const margemPct = Math.min(99, Math.max(0, Number(margemDesejadaPct) || 0));

    const custoTotal = custoDireto * (1 + indPct / 100);
    const custoUnitario = custoTotal / rend; // Ponto de equilíbrio unitário
    const divisor = 1 - margemPct / 100;
    const precoSugerido = divisor > 0 ? custoUnitario / divisor : custoUnitario;

    const precoPraticado = Number(precoFinal) > 0 ? Number(precoFinal) : precoSugerido;
    const lucroUnitario = precoPraticado - custoUnitario;
    const margemBrutaReal =
      precoPraticado > 0 ? ((precoPraticado - custoUnitario) / precoPraticado) * 100 : 0;
    const markup = custoUnitario > 0 ? precoPraticado / custoUnitario : 0;

    return {
      custoDireto,
      custoTotal,
      custoUnitario,
      precoSugerido,
      precoPraticado,
      lucroUnitario,
      margemBrutaReal,
      markup,
    };
  }, [itens, mapaInsumos, custoIndiretoPct, rendimento, margemDesejadaPct, precoFinal]);

  function adicionarInsumo() {
    if (insumos.length === 0) return;
    setItens((prev) => [
      ...prev,
      { insumo_id: insumos[0].id, quantidade_usada_base: 100 },
    ]);
  }

  function atualizarItem(index: number, patch: Partial<ItemEditavel>) {
    setItens((prev) =>
      prev.map((it, idx) => (idx === index ? { ...it, ...patch } : it)),
    );
  }

  function removerItem(index: number) {
    setItens((prev) => prev.filter((_, idx) => idx !== index));
  }

  function aplicarSugerido() {
    trackAction('Precificação', 'Usar Preço Sugerido pela Ficha');
    setPrecoFinal(metricas.precoSugerido.toFixed(2));
  }

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    trackAction('Precificação', 'Salvar Ficha Técnica & Preço', { produto_id: id });
    setErro('');
    setSalvoMsg('');
    setSalvando(true);
    try {
      const { data } = await api.put<{
        produto: Produto;
        ficha: FichaTecnica;
        itens: FichaItem[];
      }>(`/produtos/${id}/ficha-tecnica`, {
        rendimento: Number(rendimento),
        custo_indireto_pct: Number(custoIndiretoPct),
        margem_desejada_pct: Number(margemDesejadaPct),
        preco_venda_final: Number(precoFinal) > 0 ? Number(precoFinal) : undefined,
        itens,
      });
      setProduto(data.produto);
      setPrecoFinal(String(data.produto.preco_venda));
      setSalvoMsg('Ficha técnica e preço de venda atualizados com precisão.');
    } catch (err: any) {
      setErro(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Erro ao salvar ficha técnica.',
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Carregando calculadora de precificação...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <Link
            to="/produtos"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0F172A] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar ao Catálogo
          </Link>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Painel de Precificação: {produto?.nome}
          </h1>
          <p className="text-sm text-slate-500">
            Calculadora dinâmica de custos, ponto de equilíbrio, markup e margem bruta.
          </p>
        </div>
      </div>

      {erro && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {erro}
        </div>
      )}
      {salvoMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          {salvoMsg}
        </div>
      )}

      {/* Split 60/40 */}
      <form onSubmit={handleSalvar} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lado Esquerdo (60% -> 7 cols): Inputs de Fabricação */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  1. Insumos &amp; Consumo Fracionado
                </h2>
                <p className="text-xs text-slate-500">
                  Informe a quantidade utilizada na receita/lote em unidade base (g, ml ou un).
                </p>
              </div>
              <button
                type="button"
                onClick={adicionarInsumo}
                disabled={insumos.length === 0}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#06B6D4]" />
                Adicionar Insumo
              </button>
            </div>

            {insumos.length === 0 ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-dashed border-[#CBD5E1] text-xs text-slate-500">
                Cadastre insumos na aba{' '}
                <Link to="/insumos" className="text-[#06B6D4] font-semibold underline">
                  Insumos
                </Link>{' '}
                antes de montar a ficha técnica.
              </div>
            ) : itens.length === 0 ? (
              <div className="p-6 text-center rounded-lg border border-dashed border-[#CBD5E1] text-xs text-slate-500">
                Nenhum insumo adicionado nesta ficha. Clique em &ldquo;Adicionar Insumo&rdquo;.
              </div>
            ) : (
              <div className="space-y-2.5">
                {itens.map((item, idx) => {
                  const ins = mapaInsumos.get(item.insumo_id);
                  const base = ins ? rotuloUnidadeBase(ins.unidade_compra) : 'un';
                  const subtotal = ins
                    ? Number(ins.custo_unidade_base) * Number(item.quantidade_usada_base || 0)
                    : 0;
                  return (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <div className="col-span-12 sm:col-span-6">
                        <select
                          value={item.insumo_id}
                          onChange={(e) =>
                            atualizarItem(idx, { insumo_id: Number(e.target.value) })
                          }
                          className="w-full px-2.5 py-1.5 rounded-md border border-[#CBD5E1] bg-white text-xs text-[#0F172A]"
                        >
                          {insumos.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.nome} ({rotuloUnidadeBase(opt.unidade_compra)})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3 relative">
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={item.quantidade_usada_base}
                          onChange={(e) =>
                            atualizarItem(idx, {
                              quantidade_usada_base: Number(e.target.value),
                            })
                          }
                          className="w-full pl-2.5 pr-8 py-1.5 rounded-md border border-[#CBD5E1] bg-white text-xs font-mono-num"
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-mono-num text-slate-400">
                          {base}
                        </span>
                      </div>

                      <div className="col-span-4 sm:col-span-2 text-right font-mono-num text-xs font-semibold text-[#0F172A]">
                        {formatarBRL(subtotal)}
                      </div>

                      <div className="col-span-2 sm:col-span-1 text-right">
                        <button
                          type="button"
                          onClick={() => removerItem(idx)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-[#0F172A]">
              2. Parâmetros Operacionais &amp; Rateio
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Rendimento (unidades)
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={rendimento}
                  onChange={(e) => setRendimento(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
                />
                <span className="text-[11px] text-slate-400">
                  Ex.: 1 bolo ou 100 docinhos
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Custos Indiretos / Mão de Obra (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="500"
                  required
                  value={custoIndiretoPct}
                  onChange={(e) => setCustoIndiretoPct(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
                />
                <span className="text-[11px] text-slate-400">
                  Energia, gás, depreciação, taxas
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Margem Alvo (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="95"
                  required
                  value={margemDesejadaPct}
                  onChange={(e) => setMargemDesejadaPct(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
                />
                <span className="text-[11px] text-slate-400">
                  Margem sobre preço final
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Lado Direito (40% -> 5 cols): Sticky Card de Margem & Preço Final */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 bg-[#0F172A] text-white rounded-2xl p-6 border border-slate-800 space-y-5 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-[#06B6D4] font-semibold">
                Simulador em Tempo Real
              </span>
              <h2 className="text-lg font-bold mt-0.5">Margem &amp; Preço Final</h2>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-slate-800 text-xs font-mono-num text-slate-300">
              Markup {metricas.markup.toFixed(2)}x
            </span>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-slate-300">
              <span>Custo Direto (Insumos)</span>
              <span className="font-mono-num">{formatarBRL(metricas.custoDireto)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>Custo Total c/ Rateio ({custoIndiretoPct}%)</span>
              <span className="font-mono-num">{formatarBRL(metricas.custoTotal)}</span>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="font-medium text-slate-200">
                Ponto de Equilíbrio (Custo Unit.)
              </span>
              <span className="font-mono-num font-bold text-white">
                {formatarBRL(metricas.custoUnitario)}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Preço Sugerido ({margemDesejadaPct}% margem)
              </span>
              <button
                type="button"
                onClick={aplicarSugerido}
                className="text-xs font-semibold text-[#06B6D4] hover:underline cursor-pointer"
              >
                Usar sugerido
              </button>
            </div>
            <p className="text-2xl font-bold font-mono-num text-[#06B6D4]">
              {formatarBRL(metricas.precoSugerido)}
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Preço de Venda Praticado (R$)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={precoFinal}
              onChange={(e) => setPrecoFinal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-lg font-bold font-mono-num focus:outline-none focus:border-[#06B6D4]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800">
              <span className="text-[11px] text-slate-400 block">Lucro Unitário</span>
              <span
                className={`text-base font-bold font-mono-num ${
                  metricas.lucroUnitario >= 0 ? 'text-[#10B981]' : 'text-rose-400'
                }`}
              >
                {formatarBRL(metricas.lucroUnitario)}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/70 border border-slate-800">
              <span className="text-[11px] text-slate-400 block">Margem Bruta Real</span>
              <span
                className={`text-base font-bold font-mono-num ${
                  metricas.margemBrutaReal >= Number(margemDesejadaPct)
                    ? 'text-[#10B981]'
                    : 'text-[#F59E0B]'
                }`}
              >
                {metricas.margemBrutaReal.toFixed(1)}%
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={salvando}
            className="w-full py-2.5 px-4 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {salvando ? 'Salvando Ficha...' : 'Salvar Ficha e Atualizar Preço'}
          </button>
        </div>
      </form>
    </div>
  );
}

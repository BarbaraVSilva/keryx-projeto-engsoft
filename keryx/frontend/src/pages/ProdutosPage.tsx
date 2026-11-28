import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calculator,
  Pencil,
  Plus,
  X,
} from 'lucide-react';
import api from '../services/api';
import { Produto } from '../types';
import { formatarBRL } from '../utils/format';
import { BlueprintEmptyState } from '../components/BlueprintEmptyState';

export function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Produto | null>(null);
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('Sob Encomenda');
  const [descricao, setDescricao] = useState('');
  const [precoVenda, setPrecoVenda] = useState('0');
  const [prazoMinimo, setPrazoMinimo] = useState('2');
  const [ativo, setAtivo] = useState(true);
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    setCarregando(true);
    try {
      const { data } = await api.get<Produto[]>('/produtos');
      setProdutos(data);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function abrirNovo() {
    setEditando(null);
    setNome('');
    setCategoria('Sob Encomenda');
    setDescricao('');
    setPrecoVenda('0');
    setPrazoMinimo('2');
    setAtivo(true);
    setModalAberto(true);
  }

  function abrirEdicao(p: Produto) {
    setEditando(p);
    setNome(p.nome);
    setCategoria(p.categoria);
    setDescricao(p.descricao ?? '');
    setPrecoVenda(String(p.preco_venda));
    setPrazoMinimo(String(p.prazo_minimo_dias));
    setAtivo(Boolean(p.ativo));
    setModalAberto(true);
  }

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      const payload = {
        nome,
        categoria,
        descricao: descricao || null,
        preco_venda: Number(precoVenda),
        prazo_minimo_dias: Number(prazoMinimo),
        ativo,
      };
      if (editando) {
        await api.put(`/produtos/${editando.id}`, payload);
      } else {
        await api.post('/produtos', payload);
      }
      setModalAberto(false);
      await carregar();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Produtos &amp; Catálogo
          </h1>
          <p className="text-sm text-slate-500">
            Configure seu catálogo sob demanda e abra a Ficha Técnica para precificação dinâmica.
          </p>
        </div>
        <button
          onClick={abrirNovo}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Novo Produto
        </button>
      </div>

      {!carregando && produtos.length === 0 ? (
        <BlueprintEmptyState
          titulo="Catálogo ainda vazio"
          descricao="Cadastre seu primeiro produto para vincular insumos na Ficha Técnica e calcular o preço de venda."
          acaoLabel="Cadastrar Produto"
          onAcao={abrirNovo}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {produtos.map((p) => {
            const custo = Number(p.custo_unitario ?? 0);
            const preco = Number(p.preco_venda);
            const margemAtual =
              preco > 0 && p.custo_unitario !== null
                ? Math.round(((preco - custo) / preco) * 100)
                : null;

            return (
              <div
                key={p.id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                        {p.categoria}
                      </span>
                      <h3 className="text-base font-bold text-[#0F172A] mt-0.5">
                        {p.nome}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {p.alerta_margem && (
                        <span
                          title="Preço atual abaixo do sugerido pela ficha técnica"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200"
                        >
                          <AlertTriangle className="w-3 h-3" />
                          Margem baixa
                        </span>
                      )}
                      {!p.ativo && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
                          Inativo
                        </span>
                      )}
                    </div>
                  </div>

                  {p.descricao && (
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                      {p.descricao}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-3 gap-2 p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div>
                      <span className="text-[11px] text-slate-500 block">Custo Unit.</span>
                      <span className="text-xs font-semibold font-mono-num text-[#0F172A]">
                        {p.custo_unitario !== null ? formatarBRL(custo) : '—'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">Preço Venda</span>
                      <span className="text-xs font-semibold font-mono-num text-[#0F172A]">
                        {formatarBRL(preco)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">Margem</span>
                      <span
                        className={`text-xs font-semibold font-mono-num ${
                          margemAtual === null
                            ? 'text-slate-400'
                            : p.alerta_margem
                              ? 'text-[#F59E0B]'
                              : 'text-[#10B981]'
                        }`}
                      >
                        {margemAtual !== null ? `${margemAtual}%` : '—'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                  <span className="text-xs text-slate-500 font-mono-num">
                    Prazo mín.: {p.prazo_minimo_dias}d
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => abrirEdicao(p)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>
                    <Link
                      to={`/produtos/${p.id}/ficha`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold"
                    >
                      <Calculator className="w-3.5 h-3.5 text-[#06B6D4]" />
                      Ficha Técnica
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Produto */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">
                {editando ? 'Editar Produto' : 'Novo Produto'}
              </h2>
              <button
                onClick={() => setModalAberto(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSalvar} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nome do Produto
                </label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: Bolo Red Velvet 2kg"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Categoria
                  </label>
                  <input
                    type="text"
                    required
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Prazo Mínimo (dias)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={prazoMinimo}
                    onChange={(e) => setPrazoMinimo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Preço de Venda Inicial (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={precoVenda}
                  onChange={(e) => setPrecoVenda(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Descrição (opcional)
                </label>
                <textarea
                  rows={2}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={(e) => setAtivo(e.target.checked)}
                  className="rounded border-[#CBD5E1]"
                />
                Produto ativo para novas encomendas
              </label>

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
                  {salvando ? 'Salvando...' : 'Salvar Produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

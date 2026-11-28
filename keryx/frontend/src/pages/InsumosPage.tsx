import { FormEvent, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import api from '../services/api';
import { Insumo, UnidadeCompra } from '../types';
import { formatarBRL, rotuloUnidadeBase } from '../utils/format';
import { BlueprintEmptyState } from '../components/BlueprintEmptyState';

interface AlertaRecalculo {
  fichasRecalculadas: number;
  alertasMargem: Array<{
    produtoId: number;
    produtoNome: string;
    precoVendaAtual: number;
    novoPrecoSugerido: number;
  }>;
}

export function InsumosPage() {
  const [insumos, setInsumos] = useState<Insumo[]>([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Insumo | null>(null);
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('Matéria-prima');
  const [unidadeCompra, setUnidadeCompra] = useState<UnidadeCompra>('kg');
  const [quantidadeEmbalagem, setQuantidadeEmbalagem] = useState('1');
  const [precoPago, setPrecoPago] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const [avisoCascata, setAvisoCascata] = useState<AlertaRecalculo | null>(null);

  async function carregar(termo = busca) {
    setCarregando(true);
    try {
      const { data } = await api.get<Insumo[]>('/insumos', {
        params: termo ? { busca: termo } : undefined,
      });
      setInsumos(data);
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
    setCategoria('Matéria-prima');
    setUnidadeCompra('kg');
    setQuantidadeEmbalagem('1');
    setPrecoPago('');
    setErro('');
    setModalAberto(true);
  }

  function abrirEdicao(ins: Insumo) {
    setEditando(ins);
    setNome(ins.nome);
    setCategoria(ins.categoria);
    setUnidadeCompra(ins.unidade_compra);
    setQuantidadeEmbalagem(String(ins.quantidade_embalagem));
    setPrecoPago(String(ins.preco_pago));
    setErro('');
    setModalAberto(true);
  }

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      const payload = {
        nome,
        categoria,
        unidade_compra: unidadeCompra,
        quantidade_embalagem: Number(quantidadeEmbalagem),
        preco_pago: Number(precoPago),
      };

      if (editando) {
        const { data } = await api.put<{
          insumo: Insumo;
          fichasRecalculadas: number;
          alertasMargem: AlertaRecalculo['alertasMargem'];
        }>(`/insumos/${editando.id}`, payload);
        if (data.fichasRecalculadas > 0 || data.alertasMargem.length > 0) {
          setAvisoCascata({
            fichasRecalculadas: data.fichasRecalculadas,
            alertasMargem: data.alertasMargem,
          });
        }
      } else {
        await api.post('/insumos', payload);
      }
      setModalAberto(false);
      await carregar();
    } catch (err: any) {
      setErro(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Erro ao salvar insumo.',
      );
    } finally {
      setSalvando(false);
    }
  }

  async function handleExcluir(ins: Insumo) {
    if (!window.confirm(`Excluir o insumo "${ins.nome}"?`)) return;
    try {
      await api.delete(`/insumos/${ins.id}`);
      await carregar();
    } catch (err: any) {
      alert(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Não é possível excluir insumo vinculado a uma ficha técnica.',
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Insumos &amp; Matérias-Primas
          </h1>
          <p className="text-sm text-slate-500">
            Conversão automática para unidade base (<span className="font-mono-num">g</span>,{' '}
            <span className="font-mono-num">ml</span>, <span className="font-mono-num">un</span>) e recálculo em cascata nas fichas.
          </p>
        </div>

        <button
          onClick={abrirNovo}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Novo Insumo
        </button>
      </div>

      {/* Feedback de recálculo em cascata */}
      {avisoCascata && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-1">
              <p className="font-semibold text-sm">
                Recálculo em cascata concluído: {avisoCascata.fichasRecalculadas} ficha(s) atualizada(s).
              </p>
              {avisoCascata.alertasMargem.length > 0 && (
                <ul className="list-disc pl-4 space-y-0.5">
                  {avisoCascata.alertasMargem.map((a) => (
                    <li key={a.produtoId}>
                      <strong>{a.produtoNome}</strong>: preço atual{' '}
                      <span className="font-mono-num">{formatarBRL(a.precoVendaAtual)}</span>{' '}
                      ficou abaixo do sugerido{' '}
                      <span className="font-mono-num font-semibold">
                        {formatarBRL(a.novoPrecoSugerido)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <button
            onClick={() => setAvisoCascata(null)}
            className="text-amber-700 hover:text-amber-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Barra de busca */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          carregar(busca);
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar insumo por nome ou categoria..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:border-[#06B6D4]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          Buscar
        </button>
      </form>

      {!carregando && insumos.length === 0 ? (
        <BlueprintEmptyState
          titulo="Nenhum insumo cadastrado"
          descricao="Cadastre ingredientes, tecidos, embalagens ou componentes para montar suas fichas técnicas com custo exato."
          acaoLabel="Cadastrar Primeiro Insumo"
          onAcao={abrirNovo}
        />
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Insumo</th>
                  <th className="py-3 px-4 font-semibold">Categoria</th>
                  <th className="py-3 px-4 font-semibold">Embalagem</th>
                  <th className="py-3 px-4 font-semibold text-right">Preço Pago</th>
                  <th className="py-3 px-4 font-semibold text-right">Custo Unit. Base</th>
                  <th className="py-3 px-4 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {insumos.map((ins) => {
                  const base = rotuloUnidadeBase(ins.unidade_compra);
                  return (
                    <tr key={ins.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-medium text-[#0F172A]">
                        {ins.nome}
                      </td>
                      <td className="py-3 px-4 text-slate-500">{ins.categoria}</td>
                      <td className="py-3 px-4 font-mono-num text-slate-700">
                        {ins.quantidade_embalagem} {ins.unidade_compra}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-right text-slate-700">
                        {formatarBRL(ins.preco_pago)}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-right">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-[#0F172A] text-xs font-medium">
                          R$ {Number(ins.custo_unidade_base).toFixed(4)} / {base}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => abrirEdicao(ins)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                            title="Editar"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleExcluir(ins)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Criar / Editar Insumo */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">
                {editando ? 'Editar Insumo' : 'Novo Insumo'}
              </h2>
              <button
                onClick={() => setModalAberto(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {erro && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {erro}
              </div>
            )}

            <form onSubmit={handleSalvar} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nome do Insumo
                </label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex.: Chocolate Meio Amargo 50%"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
                />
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
                  placeholder="Ex.: Chocolates, Embalagens..."
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Unidade de Compra
                  </label>
                  <select
                    value={unidadeCompra}
                    onChange={(e) => setUnidadeCompra(e.target.value as UnidadeCompra)}
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm bg-white focus:outline-none focus:border-[#06B6D4]"
                  >
                    <option value="kg">Quilograma (kg)</option>
                    <option value="g">Grama (g)</option>
                    <option value="L">Litro (L)</option>
                    <option value="ml">Mililitro (ml)</option>
                    <option value="un">Unidade (un)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Qtd. da Embalagem
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    required
                    value={quantidadeEmbalagem}
                    onChange={(e) => setQuantidadeEmbalagem(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Preço Pago na Embalagem (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={precoPago}
                  onChange={(e) => setPrecoPago(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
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
                  {salvando ? 'Salvando...' : 'Salvar Insumo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

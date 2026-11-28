import { FormEvent, useEffect, useState } from 'react';
import { History, Pencil, Plus, Search, X } from 'lucide-react';
import api from '../services/api';
import { Cliente, Encomenda } from '../types';
import { formatarBRL, formatarDataHora } from '../utils/format';
import { BlueprintEmptyState } from '../components/BlueprintEmptyState';
import { StatusBadge } from '../components/StatusBadge';

export function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);

  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [endereco, setEndereco] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const [historicoCliente, setHistoricoCliente] = useState<{
    cliente: Cliente;
    encomendas: Encomenda[];
  } | null>(null);

  async function carregar(termo = busca) {
    setCarregando(true);
    try {
      const { data } = await api.get<Cliente[]>('/clientes', {
        params: termo ? { busca: termo } : undefined,
      });
      setClientes(data);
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
    setWhatsapp('');
    setEndereco('');
    setObservacoes('');
    setErro('');
    setModalAberto(true);
  }

  function abrirEdicao(c: Cliente) {
    setEditando(c);
    setNome(c.nome);
    setWhatsapp(c.whatsapp);
    setEndereco(c.endereco ?? '');
    setObservacoes(c.observacoes ?? '');
    setErro('');
    setModalAberto(true);
  }

  async function abrirHistorico(c: Cliente) {
    const { data } = await api.get<{ cliente: Cliente; encomendas: Encomenda[] }>(
      `/clientes/${c.id}`,
    );
    setHistoricoCliente(data);
  }

  async function handleSalvar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setSalvando(true);
    try {
      const payload = {
        nome,
        whatsapp,
        endereco: endereco || undefined,
        observacoes: observacoes || undefined,
      };
      if (editando) {
        await api.put(`/clientes/${editando.id}`, payload);
      } else {
        await api.post('/clientes', payload);
      }
      setModalAberto(false);
      await carregar();
    } catch (err: any) {
      setErro(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Erro ao salvar cliente. Verifique o WhatsApp informado.',
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Clientes
          </h1>
          <p className="text-sm text-slate-500">
            Cadastro centralizado por WhatsApp, preferências e histórico de encomendas.
          </p>
        </div>

        <button
          onClick={abrirNovo}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Novo Cliente
        </button>
      </div>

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
            placeholder="Buscar por nome ou WhatsApp..."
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

      {!carregando && clientes.length === 0 ? (
        <BlueprintEmptyState
          titulo="Nenhum cliente cadastrado"
          descricao="Adicione clientes para registrar pedidos rapidamente e acompanhar o histórico de compras."
          acaoLabel="Cadastrar Cliente"
          onAcao={abrirNovo}
        />
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Nome</th>
                  <th className="py-3 px-4 font-semibold">WhatsApp</th>
                  <th className="py-3 px-4 font-semibold">Observações</th>
                  <th className="py-3 px-4 font-semibold text-right">Pedidos</th>
                  <th className="py-3 px-4 font-semibold text-right">Total Comprado</th>
                  <th className="py-3 px-4 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {clientes.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-medium text-[#0F172A]">{c.nome}</td>
                    <td className="py-3 px-4 font-mono-num text-slate-700">
                      {c.whatsapp}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 max-w-xs truncate">
                      {c.observacoes || '—'}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-right text-slate-700">
                      {c.total_pedidos ?? 0}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-right font-semibold text-[#0F172A]">
                      {formatarBRL(c.total_comprado ?? 0)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => abrirHistorico(c)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#06B6D4] hover:bg-slate-100 cursor-pointer"
                          title="Histórico de Pedidos"
                        >
                          <History className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => abrirEdicao(c)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                          title="Editar"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Criar / Editar Cliente */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">
                {editando ? 'Editar Cliente' : 'Novo Cliente'}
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
                  Nome Completo
                </label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  WhatsApp
                </label>
                <input
                  type="text"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="11999999999"
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num focus:outline-none focus:border-[#06B6D4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Endereço (opcional)
                </label>
                <input
                  type="text"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Observações / Restrições
                </label>
                <textarea
                  rows={2}
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  placeholder="Alergias, preferências de entrega..."
                  className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#06B6D4]"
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
                  {salvando ? 'Salvando...' : 'Salvar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Histórico do Cliente */}
      {historicoCliente && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Histórico: {historicoCliente.cliente.nome}
                </h2>
                <p className="text-xs text-slate-500 font-mono-num">
                  WhatsApp: {historicoCliente.cliente.whatsapp}
                </p>
              </div>
              <button
                onClick={() => setHistoricoCliente(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {historicoCliente.encomendas.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Este cliente ainda não possui encomendas registradas.
              </p>
            ) : (
              <div className="max-h-80 overflow-y-auto divide-y divide-[#E2E8F0]">
                {historicoCliente.encomendas.map((enc) => (
                  <div
                    key={enc.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="font-mono-num text-xs font-semibold text-slate-500">
                        #{enc.codigo_publico}
                      </span>
                      <p className="text-xs text-slate-600 font-mono-num mt-0.5">
                        Entrega: {formatarDataHora(enc.data_entrega)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={enc.status} />
                      <span className="font-mono-num text-sm font-semibold text-[#0F172A]">
                        {formatarBRL(enc.valor_total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

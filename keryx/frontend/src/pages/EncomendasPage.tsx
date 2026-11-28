import { FormEvent, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Columns3,
  Plus,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import api from '../services/api';
import {
  Cliente,
  Encomenda,
  Produto,
  StatusEncomenda,
} from '../types';
import {
  calcularLeadTime,
  formatarBRL,
  formatarDataHora,
} from '../utils/format';
import { StatusBadge } from '../components/StatusBadge';
import { BlueprintEmptyState } from '../components/BlueprintEmptyState';
import { DetalheEncomenda, OrderDrawer } from '../components/OrderDrawer';
import { useAuth } from '../contexts/AuthContext';

const COLUNAS_KANBAN: Array<{ status: StatusEncomenda; titulo: string }> = [
  { status: 'ORCAMENTO', titulo: 'Orçamento' },
  { status: 'AGUARDANDO_SINAL', titulo: 'Aguardando Sinal' },
  { status: 'CONFIRMADO', titulo: 'Confirmado' },
  { status: 'EM_PRODUCAO', titulo: 'Em Produção' },
  { status: 'PRONTO', titulo: 'Pronto p/ Envio' },
  { status: 'ENTREGUE', titulo: 'Entregue' },
];

interface ItemFormulario {
  produto_id: number;
  quantidade: number;
  preco_unitario: number;
  observacao_personalizacao: string;
}

export function EncomendasPage() {
  const { loja } = useAuth();

  const [encomendas, setEncomendas] = useState<Encomenda[]>([]);
  const [capacidade, setCapacidade] = useState<{
    data: string;
    ocupadas: number;
    limite: number;
  } | null>(null);
  const [filtroData, setFiltroData] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [visao, setVisao] = useState<'KANBAN' | 'TABELA'>('KANBAN');
  const [carregando, setCarregando] = useState(true);

  const [drawerDetalhe, setDrawerDetalhe] = useState<DetalheEncomenda | null>(null);

  // Estado do Modal Nova Encomenda
  const [modalAberto, setModalAberto] = useState(false);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [clienteId, setClienteId] = useState<number | ''>('');
  const [dataEntrega, setDataEntrega] = useState('');
  const [valorFrete, setValorFrete] = useState('0');
  const [valorDesconto, setValorDesconto] = useState('0');
  const [percentualSinal, setPercentualSinal] = useState(
    String(loja?.percentual_sinal_padrao ?? 50),
  );
  const [itensForm, setItensForm] = useState<ItemFormulario[]>([]);
  const [capCheck, setCapCheck] = useState<{
    ocupadas: number;
    limite: number;
    excedida: boolean;
  } | null>(null);
  const [confirmarEncaixe, setConfirmarEncaixe] = useState(false);
  const [erroForm, setErroForm] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    setCarregando(true);
    try {
      const { data } = await api.get<{
        encomendas: Encomenda[];
        capacidade: { data: string; ocupadas: number; limite: number } | null;
      }>('/encomendas', {
        params: {
          data: filtroData || undefined,
          status: filtroStatus || undefined,
        },
      });
      setEncomendas(data.encomendas);
      setCapacidade(data.capacidade);
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, [filtroData, filtroStatus]);

  async function abrirDrawer(id: number) {
    const { data } = await api.get<DetalheEncomenda>(`/encomendas/${id}`);
    setDrawerDetalhe(data);
  }

  async function abrirModalNova() {
    setErroForm('');
    setConfirmarEncaixe(false);
    setCapCheck(null);
    setValorFrete('0');
    setValorDesconto('0');
    setPercentualSinal(String(loja?.percentual_sinal_padrao ?? 50));

    // Data padrão: amanhã às 14:00
    const amanha = new Date(Date.now() + 86400000);
    amanha.setHours(14, 0, 0, 0);
    const localISO = new Date(amanha.getTime() - amanha.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setDataEntrega(localISO);

    const [cliRes, prodRes] = await Promise.all([
      api.get<Cliente[]>('/clientes'),
      api.get<Produto[]>('/produtos', { params: { ativos: 'true' } }),
    ]);
    setClientes(cliRes.data);
    setProdutos(prodRes.data);
    setClienteId(cliRes.data[0]?.id ?? '');
    if (prodRes.data[0]) {
      setItensForm([
        {
          produto_id: prodRes.data[0].id,
          quantidade: 1,
          preco_unitario: Number(prodRes.data[0].preco_venda),
          observacao_personalizacao: '',
        },
      ]);
    } else {
      setItensForm([]);
    }
    setModalAberto(true);
    checarCapacidade(localISO.slice(0, 10));
  }

  async function checarCapacidade(dataDia: string) {
    if (!dataDia) return;
    try {
      const { data } = await api.get<{
        ocupadas: number;
        limite: number;
        excedida: boolean;
      }>('/encomendas/capacidade', { params: { data: dataDia } });
      setCapCheck(data);
    } catch {
      setCapCheck(null);
    }
  }

  function adicionarItemForm() {
    if (produtos.length === 0) return;
    const prod = produtos[0];
    setItensForm((prev) => [
      ...prev,
      {
        produto_id: prod.id,
        quantidade: 1,
        preco_unitario: Number(prod.preco_venda),
        observacao_personalizacao: '',
      },
    ]);
  }

  function atualizarItemForm(index: number, patch: Partial<ItemFormulario>) {
    setItensForm((prev) =>
      prev.map((it, idx) => {
        if (idx !== index) return it;
        const atualizado = { ...it, ...patch };
        if (patch.produto_id !== undefined) {
          const p = produtos.find((x) => x.id === patch.produto_id);
          if (p) atualizado.preco_unitario = Number(p.preco_venda);
        }
        return atualizado;
      }),
    );
  }

  const subtotalItens = itensForm.reduce(
    (acc, it) => acc + Number(it.quantidade) * Number(it.preco_unitario),
    0,
  );
  const totalCalculado = Math.max(
    0,
    subtotalItens + Number(valorFrete || 0) - Number(valorDesconto || 0),
  );
  const sinalCalculado = (totalCalculado * Number(percentualSinal || 0)) / 100;

  async function handleCriarEncomenda(e: FormEvent) {
    e.preventDefault();
    if (!clienteId || itensForm.length === 0) {
      setErroForm('Selecione um cliente e adicione pelo menos 1 item.');
      return;
    }
    setErroForm('');
    setSalvando(true);
    try {
      const { data } = await api.post<DetalheEncomenda>('/encomendas', {
        cliente_id: Number(clienteId),
        data_entrega: new Date(dataEntrega).toISOString(),
        valor_frete: Number(valorFrete || 0),
        valor_desconto: Number(valorDesconto || 0),
        percentual_sinal: Number(percentualSinal || 0),
        confirmar_encaixe: confirmarEncaixe,
        itens: itensForm.map((it) => ({
          produto_id: it.produto_id,
          quantidade: Number(it.quantidade),
          preco_unitario: Number(it.preco_unitario),
          observacao_personalizacao: it.observacao_personalizacao || undefined,
        })),
      });
      setModalAberto(false);
      await carregar();
      setDrawerDetalhe(data);
    } catch (err: any) {
      const code = err?.response?.data?.error;
      const msg = err?.response?.data?.message || code;
      if (code === 'CAPACIDADE_EXCEDIDA') {
        setErroForm(
          `${msg} Marque "Confirmar encaixe" acima para prosseguir mesmo assim.`,
        );
      } else {
        setErroForm(msg || 'Erro ao criar encomenda.');
      }
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
            Fila de Produção &amp; Encomendas
          </h1>
          <p className="text-sm text-slate-500">
            Acompanhe etapas por Kanban ou Tabela de alta densidade e abra a Ordem de Serviço.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#CBD5E1] bg-white p-0.5">
            <button
              onClick={() => setVisao('KANBAN')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                visao === 'KANBAN'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              Kanban
            </button>
            <button
              onClick={() => setVisao('TABELA')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                visao === 'TABELA'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              Tabela
            </button>
          </div>

          <button
            onClick={abrirModalNova}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nova Encomenda
          </button>
        </div>
      </div>

      {/* Filtros + Medidor de Capacidade da data selecionada */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E2E8F0] rounded-xl p-3.5 print:hidden">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            value={filtroData}
            onChange={(e) => setFiltroData(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-mono-num"
          />
          <select
            value={filtroStatus}
            onChange={(e) => setFiltroStatus(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs"
          >
            <option value="">Todos os status</option>
            {COLUNAS_KANBAN.map((c) => (
              <option key={c.status} value={c.status}>
                {c.titulo}
              </option>
            ))}
            <option value="CANCELADO">Cancelado</option>
          </select>
          {(filtroData || filtroStatus) && (
            <button
              onClick={() => {
                setFiltroData('');
                setFiltroStatus('');
              }}
              className="text-xs text-[#06B6D4] hover:underline font-medium cursor-pointer"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {capacidade && (
          <div className="text-xs font-mono-num text-slate-600">
            Capacidade em {capacidade.data}:{' '}
            <strong
              className={
                capacidade.ocupadas >= capacidade.limite
                  ? 'text-[#F59E0B]'
                  : 'text-[#10B981]'
              }
            >
              {capacidade.ocupadas}/{capacidade.limite} pedidos
            </strong>
          </div>
        )}
      </div>

      {/* Conteúdo Principal */}
      {!carregando && encomendas.length === 0 ? (
        <BlueprintEmptyState
          titulo="Nenhuma encomenda encontrada"
          descricao="Crie uma nova encomenda ou ajuste os filtros de data e etapa para visualizar a fila."
          acaoLabel="Registrar Nova Encomenda"
          onAcao={abrirModalNova}
        />
      ) : visao === 'KANBAN' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6 gap-4 items-start print:hidden">
          {COLUNAS_KANBAN.map((col) => {
            const lista = encomendas.filter((e) => e.status === col.status);
            return (
              <div
                key={col.status}
                className="bg-slate-100/80 border border-[#E2E8F0] rounded-xl p-3 space-y-2.5 min-h-40"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-[#0F172A]">
                    {col.titulo}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[11px] font-mono-num text-slate-600">
                    {lista.length}
                  </span>
                </div>

                {lista.map((enc) => {
                  const lead = calcularLeadTime(enc.data_entrega);
                  return (
                    <button
                      key={enc.id}
                      type="button"
                      onClick={() => abrirDrawer(enc.id)}
                      className="w-full text-left bg-white border border-[#E2E8F0] hover:border-[#06B6D4] rounded-lg p-3 space-y-2 shadow-2xs transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-num text-[11px] font-semibold text-slate-500">
                          #{enc.codigo_publico}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono-num font-semibold border ${
                            lead.atrasado
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : lead.urgente
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {lead.texto}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {enc.cliente_nome || `Cliente #${enc.cliente_id}`}
                      </p>
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                        <span className="font-mono-num font-bold text-[#0F172A]">
                          {formatarBRL(enc.valor_total)}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono-num">
                          {Boolean(enc.quitado)
                            ? 'Quitado'
                            : Boolean(enc.sinal_pago)
                              ? 'Sinal OK'
                              : 'Sem sinal'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden print:hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 font-semibold">Código</th>
                  <th className="py-3 px-4 font-semibold">Cliente</th>
                  <th className="py-3 px-4 font-semibold">Entrega</th>
                  <th className="py-3 px-4 font-semibold">Lead Time</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {encomendas.map((enc) => {
                  const lead = calcularLeadTime(enc.data_entrega);
                  return (
                    <tr
                      key={enc.id}
                      onClick={() => abrirDrawer(enc.id)}
                      className="hover:bg-slate-50 cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono-num text-xs font-semibold text-slate-500">
                        #{enc.codigo_publico}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#0F172A]">
                        {enc.cliente_nome}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-xs text-slate-600">
                        {formatarDataHora(enc.data_entrega)}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-xs">
                        <span
                          className={`px-2 py-0.5 rounded border ${
                            lead.atrasado
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : lead.urgente
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {lead.texto}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={enc.status} />
                      </td>
                      <td className="py-3 px-4 font-mono-num text-right font-semibold text-[#0F172A]">
                        {formatarBRL(enc.valor_total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-over Drawer Ficha da Encomenda / OS */}
      <OrderDrawer
        detalhe={drawerDetalhe}
        onClose={() => setDrawerDetalhe(null)}
        onAtualizado={(novo) => {
          setDrawerDetalhe(novo);
          carregar();
        }}
      />

      {/* Modal Nova Encomenda */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 print:hidden">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">
                Registrar Nova Encomenda
              </h2>
              <button
                onClick={() => setModalAberto(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {erroForm && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {erroForm}
              </div>
            )}

            <form onSubmit={handleCriarEncomenda} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Cliente
                  </label>
                  <select
                    required
                    value={clienteId}
                    onChange={(e) => setClienteId(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm"
                  >
                    {clientes.length === 0 && (
                      <option value="">Cadastre um cliente primeiro</option>
                    )}
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome} ({c.whatsapp})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Data e Hora de Entrega
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={dataEntrega}
                    onChange={(e) => {
                      setDataEntrega(e.target.value);
                      checarCapacidade(e.target.value.slice(0, 10));
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-[#CBD5E1] text-sm font-mono-num"
                  />
                </div>
              </div>

              {/* Alerta de Trava de Capacidade */}
              {capCheck && (
                <div
                  className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                    capCheck.excedida
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-slate-50 border-[#E2E8F0] text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {capCheck.excedida && (
                      <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0" />
                    )}
                    <span>
                      Capacidade no dia:{' '}
                      <strong className="font-mono-num">
                        {capCheck.ocupadas}/{capCheck.limite}
                      </strong>{' '}
                      encomenda(s).
                    </span>
                  </div>
                  {capCheck.excedida && (
                    <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={confirmarEncaixe}
                        onChange={(e) => setConfirmarEncaixe(e.target.checked)}
                      />
                      Confirmar encaixe
                    </label>
                  )}
                </div>
              )}

              {/* Itens do Pedido */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Itens da Encomenda
                  </label>
                  <button
                    type="button"
                    onClick={adicionarItemForm}
                    className="text-xs font-semibold text-[#06B6D4] hover:underline cursor-pointer"
                  >
                    + Adicionar Item
                  </button>
                </div>

                {itensForm.map((it, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-2"
                  >
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <select
                        value={it.produto_id}
                        onChange={(e) =>
                          atualizarItemForm(idx, {
                            produto_id: Number(e.target.value),
                          })
                        }
                        className="col-span-6 px-2.5 py-1.5 rounded-md border border-[#CBD5E1] bg-white text-xs"
                      >
                        {produtos.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nome}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={it.quantidade}
                        onChange={(e) =>
                          atualizarItemForm(idx, {
                            quantidade: Number(e.target.value),
                          })
                        }
                        className="col-span-2 px-2 py-1.5 rounded-md border border-[#CBD5E1] bg-white text-xs font-mono-num"
                        placeholder="Qtd"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={it.preco_unitario}
                        onChange={(e) =>
                          atualizarItemForm(idx, {
                            preco_unitario: Number(e.target.value),
                          })
                        }
                        className="col-span-3 px-2 py-1.5 rounded-md border border-[#CBD5E1] bg-white text-xs font-mono-num"
                        placeholder="Unit R$"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setItensForm((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="col-span-1 text-slate-400 hover:text-rose-600 flex justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={it.observacao_personalizacao}
                      onChange={(e) =>
                        atualizarItemForm(idx, {
                          observacao_personalizacao: e.target.value,
                        })
                      }
                      placeholder="Personalização (ex.: massa chocolate, topo dourado, sem lactose)..."
                      className="w-full px-2.5 py-1.5 rounded-md border border-[#CBD5E1] bg-white text-xs"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Frete (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={valorFrete}
                    onChange={(e) => setValorFrete(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Desconto (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={valorDesconto}
                    onChange={(e) => setValorDesconto(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sinal (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={percentualSinal}
                    onChange={(e) => setPercentualSinal(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-sm font-mono-num"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0F172A] text-white flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Total do Pedido</span>
                  <span className="text-lg font-bold font-mono-num">
                    {formatarBRL(totalCalculado)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">
                    Sinal ({percentualSinal}%)
                  </span>
                  <span className="text-base font-bold font-mono-num text-[#06B6D4]">
                    {formatarBRL(sinalCalculado)}
                  </span>
                </div>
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
                  className="px-5 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-sm font-semibold cursor-pointer"
                >
                  {salvando ? 'Registrando...' : 'Confirmar Encomenda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  Printer,
  X,
} from 'lucide-react';
import api from '../services/api';
import { Encomenda, ItemEncomenda, Loja, StatusEncomenda } from '../types';
import {
  calcularLeadTime,
  formatarBRL,
  formatarDataHora,
} from '../utils/format';
import { StatusBadge, STATUS_LABEL_MAP } from './StatusBadge';
import { useUXTracking } from '../hooks/useUXTracking';

export interface DetalheEncomenda {
  encomenda: Encomenda;
  itens: ItemEncomenda[];
  loja: Loja;
}

interface OrderDrawerProps {
  detalhe: DetalheEncomenda | null;
  onClose: () => void;
  onAtualizado: (novo: DetalheEncomenda) => void;
}

const TODOS_STATUS: StatusEncomenda[] = [
  'ORCAMENTO',
  'AGUARDANDO_SINAL',
  'CONFIRMADO',
  'EM_PRODUCAO',
  'PRONTO',
  'ENTREGUE',
  'CANCELADO',
];

export function OrderDrawer({
  detalhe,
  onClose,
  onAtualizado,
}: OrderDrawerProps) {
  const [processando, setProcessando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const { trackAction } = useUXTracking();

  if (!detalhe) return null;

  const { encomenda, itens, loja } = detalhe;
  const lead = calcularLeadTime(encomenda.data_entrega);
  const sinalPago = Boolean(encomenda.sinal_pago);
  const quitado = Boolean(encomenda.quitado);
  const linkPublico = `${window.location.origin}${window.location.pathname}#/pedido/${encomenda.codigo_publico}`;

  async function alterarStatus(status: StatusEncomenda) {
    setProcessando(true);
    try {
      const { data } = await api.patch<DetalheEncomenda>(
        `/encomendas/${encomenda.id}/status`,
        { status },
      );
      onAtualizado(data);
    } finally {
      setProcessando(false);
    }
  }

  async function confirmarPagamento(tipo: 'SINAL' | 'QUITACAO') {
    setProcessando(true);
    try {
      trackAction(
        'Financeiro / Encomendas',
        tipo === 'SINAL' ? 'Confirmar Sinal' : 'Confirmar Quitação Total',
        { encomenda_id: encomenda.id, codigo: encomenda.codigo_publico },
      );
      const { data } = await api.patch<DetalheEncomenda>(
        `/encomendas/${encomenda.id}/pagamento`,
        { tipo },
      );
      onAtualizado(data);
    } finally {
      setProcessando(false);
    }
  }

  async function enviarWhatsApp() {
    setProcessando(true);
    try {
      trackAction('Comunicação', 'Enviar Resumo WhatsApp', {
        encomenda_id: encomenda.id,
      });
      const { data } = await api.get<{ mensagem: string; url: string }>(
        `/encomendas/${encomenda.id}/whatsapp`,
        { params: { baseUrl: window.location.origin } },
      );
      window.open(data.url, '_blank', 'noopener,noreferrer');
    } finally {
      setProcessando(false);
    }
  }

  function copiarLink() {
    trackAction('Comunicação', 'Copiar Link Público', {
      codigo: encomenda.codigo_publico,
    });
    navigator.clipboard.writeText(linkPublico);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  function imprimirOS() {
    trackAction('Chão de Fábrica', 'Imprimir Ordem de Serviço', {
      encomenda_id: encomenda.id,
      codigo: encomenda.codigo_publico,
    });
    window.print();
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 print:static print:bg-white">
      {/* Backdrop clicável apenas na tela */}
      <div className="flex-1 print:hidden" onClick={onClose} />

      {/* Painel lateral deslizante (Ficha da Encomenda / OS) */}
      <div className="w-full max-w-xl bg-white h-full overflow-y-auto border-l border-[#E2E8F0] shadow-2xl flex flex-col print:max-w-none print:border-0 print:shadow-none">
        {/* Cabeçalho */}
        <div className="px-6 py-5 bg-[#0F172A] text-white flex items-start justify-between gap-4 print:bg-white print:text-[#0F172A] print:border-b print:border-slate-300">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-num text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-[#06B6D4] print:bg-slate-100 print:text-[#0F172A]">
                OS #{encomenda.codigo_publico}
              </span>
              <span className="text-xs text-slate-400 print:text-slate-600">
                {loja.nome_fantasia}
              </span>
            </div>
            <h2 className="text-lg font-bold mt-2">
              {encomenda.cliente_nome || `Cliente #${encomenda.cliente_id}`}
            </h2>
            <p className="text-xs text-slate-300 font-mono-num mt-0.5 print:text-slate-600">
              Entrega: {formatarDataHora(encomenda.data_entrega)} ({lead.texto})
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white cursor-pointer print:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo */}
        <div className="p-6 space-y-6 flex-1">
          {/* Status e Controles */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-slate-500">Etapa:</span>
              <StatusBadge status={encomenda.status} />
            </div>

            <select
              disabled={processando}
              value={encomenda.status}
              onChange={(e) => alterarStatus(e.target.value as StatusEncomenda)}
              className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs font-medium text-[#0F172A] print:hidden"
            >
              {TODOS_STATUS.map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABEL_MAP[st]}
                </option>
              ))}
            </select>
          </div>

          {/* Especificações de Produção (Itens + Personalizações) */}
          <div>
            <h3 className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-3">
              Especificações de Produção ({itens.length} item(ns))
            </h3>
            <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
              {itens.map((item) => (
                <div key={item.id} className="p-3.5 bg-white">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-mono-num text-xs font-bold text-[#0F172A]">
                        {item.quantidade}x
                      </span>
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {item.produto_nome}
                      </span>
                    </div>
                    <span className="text-sm font-mono-num font-semibold text-[#0F172A]">
                      {formatarBRL(item.quantidade * item.preco_unitario)}
                    </span>
                  </div>
                  {item.observacao_personalizacao && (
                    <p className="mt-2 text-xs text-slate-600 bg-amber-50/70 border border-amber-200/80 rounded-lg px-3 py-2">
                      <strong>Personalização / Especificação:</strong>{' '}
                      {item.observacao_personalizacao}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Resumo Financeiro */}
          <div className="border border-[#E2E8F0] rounded-xl p-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Frete / Entrega</span>
              <span className="font-mono-num">{formatarBRL(encomenda.valor_frete)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Desconto</span>
              <span className="font-mono-num text-rose-600">
                - {formatarBRL(encomenda.valor_desconto)}
              </span>
            </div>
            <div className="flex justify-between font-bold text-base text-[#0F172A] pt-2 border-t border-[#E2E8F0]">
              <span>Valor Total</span>
              <span className="font-mono-num">{formatarBRL(encomenda.valor_total)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500 pt-1">
              <span>Sinal Previsto</span>
              <span className="font-mono-num">
                {formatarBRL(encomenda.valor_sinal)}{' '}
                {sinalPago ? '· PAGO' : '· PENDENTE'}
              </span>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Restante na Entrega</span>
              <span className="font-mono-num">
                {quitado
                  ? 'R$ 0,00 · QUITADO'
                  : formatarBRL(
                      Math.max(
                        0,
                        Number(encomenda.valor_total) -
                          (sinalPago ? Number(encomenda.valor_sinal) : 0),
                      ),
                    )}
              </span>
            </div>
          </div>

          {/* Ações Operacionais */}
          <div className="space-y-3 print:hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {!sinalPago && (
                <button
                  disabled={processando}
                  onClick={() => confirmarPagamento('SINAL')}
                  className="py-2.5 px-3 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Confirmar Sinal ({formatarBRL(encomenda.valor_sinal)})
                </button>
              )}

              {!quitado && (
                <button
                  disabled={processando}
                  onClick={() => confirmarPagamento('QUITACAO')}
                  className="py-2.5 px-3 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  Confirmar Quitação Total
                </button>
              )}
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">
                  Link Público de Acompanhamento:
                </span>
                <a
                  href={`#/pedido/${encomenda.codigo_publico}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#06B6D4] font-semibold inline-flex items-center gap-1 hover:underline"
                >
                  Abrir <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={linkPublico}
                  className="flex-1 px-2.5 py-1.5 rounded-md border border-[#CBD5E1] bg-white text-xs font-mono-num text-slate-600"
                />
                <button
                  type="button"
                  onClick={copiarLink}
                  className="px-3 py-1.5 rounded-md border border-[#CBD5E1] bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiado ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#10B981]" /> Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copiar
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={enviarWhatsApp}
                disabled={processando}
                className="py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar Resumo WhatsApp
              </button>
              <button
                type="button"
                onClick={imprimirOS}
                className="py-2.5 px-3 rounded-lg border border-[#CBD5E1] bg-white hover:bg-slate-50 text-[#0F172A] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Imprimir Ordem de Serviço
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

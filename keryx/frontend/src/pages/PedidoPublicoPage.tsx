import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  QrCode,
} from 'lucide-react';
import api from '../services/api';
import { PedidoPublico, StatusEncomenda } from '../types';
import { formatarBRL, formatarDataHora } from '../utils/format';
import { KeryxLogo } from '../components/KeryxLogo';
import { StatusBadge } from '../components/StatusBadge';

const ETAPAS_LINHA: Array<{ status: StatusEncomenda; label: string }> = [
  { status: 'AGUARDANDO_SINAL', label: 'Aguardando Sinal' },
  { status: 'CONFIRMADO', label: 'Confirmado' },
  { status: 'EM_PRODUCAO', label: 'Em Produção' },
  { status: 'PRONTO', label: 'Pronto' },
  { status: 'ENTREGUE', label: 'Entregue' },
];

export function PedidoPublicoPage() {
  const { codigo } = useParams<{ codigo: string }>();
  const [pedido, setPedido] = useState<PedidoPublico | null>(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [pixCopiado, setPixCopiado] = useState(false);

  useEffect(() => {
    async function carregar() {
      setCarregando(true);
      try {
        const { data } = await api.get<PedidoPublico>(`/publico/pedidos/${codigo}`);
        setPedido(data);
      } catch {
        setErro('Encomenda não encontrada. Verifique o código do link.');
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, [codigo]);

  function copiarPix() {
    if (!pedido?.chave_pix) return;
    navigator.clipboard.writeText(pedido.chave_pix);
    setPixCopiado(true);
    setTimeout(() => setPixCopiado(false), 2500);
  }

  if (carregando) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm text-slate-500">
        Carregando acompanhamento da encomenda...
      </div>
    );
  }

  if (erro || !pedido) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
        <KeryxLogo variant="dark" />
        <p className="mt-6 text-base font-semibold text-[#0F172A]">{erro}</p>
      </div>
    );
  }

  const idxAtual = ETAPAS_LINHA.findIndex((e) => e.status === pedido.status);
  const saldoRestante = pedido.quitado
    ? 0
    : Math.max(
        0,
        Number(pedido.valor_total) -
          (pedido.sinal_pago ? Number(pedido.valor_sinal) : 0),
      );
  const waDigits = (pedido.whatsapp_loja || '').replace(/\D/g, '');
  const waUrl = waDigits
    ? `https://wa.me/${waDigits.length <= 11 ? `55${waDigits}` : waDigits}?text=${encodeURIComponent(
        `Olá! Gostaria de falar sobre o pedido #${pedido.codigo_publico}.`,
      )}`
    : '';

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Topo da loja */}
        <div className="bg-[#0F172A] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-[#06B6D4] font-semibold">
              Acompanhamento de Pedido
            </span>
            <h1 className="text-xl font-bold mt-1">{pedido.nome_loja}</h1>
            <p className="text-xs text-slate-300 mt-1">
              Cliente: <strong>{pedido.cliente_nome}</strong>
            </p>
          </div>
          <div className="sm:text-right">
            <span className="inline-block font-mono-num text-xs px-2.5 py-1 rounded bg-slate-800 text-[#06B6D4] font-semibold">
              #{pedido.codigo_publico}
            </span>
            <p className="text-xs text-slate-300 font-mono-num mt-2">
              Entrega: {formatarDataHora(pedido.data_entrega)}
            </p>
          </div>
        </div>

        {/* Linha do tempo de status */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Status Atual da Produção
            </h2>
            <StatusBadge status={pedido.status} />
          </div>

          {pedido.status !== 'CANCELADO' && (
            <div className="grid grid-cols-5 gap-2 pt-2">
              {ETAPAS_LINHA.map((etapa, idx) => {
                const concluido = idxAtual >= idx;
                return (
                  <div key={etapa.status} className="text-center">
                    <div
                      className={`h-2 rounded-full mb-2 ${
                        concluido ? 'bg-[#06B6D4]' : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`text-[11px] leading-tight block ${
                        concluido
                          ? 'font-semibold text-[#0F172A]'
                          : 'text-slate-400'
                      }`}
                    >
                      {etapa.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Itens e Valores */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Itens da Encomenda
          </h2>
          <div className="divide-y divide-[#E2E8F0]">
            {pedido.itens.map((it, idx) => (
              <div key={idx} className="py-3 flex justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[#0F172A]">
                    <span className="font-mono-num font-bold mr-1.5">
                      {it.quantidade}x
                    </span>
                    {it.produto_nome}
                  </p>
                  {it.observacao_personalizacao && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Obs.: {it.observacao_personalizacao}
                    </p>
                  )}
                </div>
                <span className="font-mono-num text-sm font-semibold text-[#0F172A]">
                  {formatarBRL(it.quantidade * it.preco_unitario)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] space-y-1.5 text-sm">
            {Number(pedido.valor_frete) > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Frete</span>
                <span className="font-mono-num">{formatarBRL(pedido.valor_frete)}</span>
              </div>
            )}
            {Number(pedido.valor_desconto) > 0 && (
              <div className="flex justify-between text-slate-600">
                <span>Desconto</span>
                <span className="font-mono-num text-rose-600">
                  - {formatarBRL(pedido.valor_desconto)}
                </span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base text-[#0F172A] pt-1">
              <span>Total</span>
              <span className="font-mono-num">{formatarBRL(pedido.valor_total)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500 pt-1">
              <span>Sinal ({pedido.sinal_pago ? 'Pago' : 'Aguardando pagamento'})</span>
              <span className="font-mono-num">{formatarBRL(pedido.valor_sinal)}</span>
            </div>
            <div className="flex justify-between text-xs font-semibold text-[#0F172A]">
              <span>Saldo Restante</span>
              <span className="font-mono-num">{formatarBRL(saldoRestante)}</span>
            </div>
          </div>
        </div>

        {/* Pagamento Pix */}
        {!pedido.quitado && pedido.chave_pix && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <QrCode className="w-4 h-4 text-[#06B6D4]" />
              Pagamento via Pix
            </div>
            <p className="text-xs text-slate-500">
              {pedido.sinal_pago
                ? 'Sinal já confirmado. Utilize a chave abaixo caso deseje antecipar o saldo restante.'
                : `Copie a chave Pix abaixo para pagar o sinal de ${formatarBRL(pedido.valor_sinal)} e confirmar sua reserva:`}
            </p>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={pedido.chave_pix}
                className="flex-1 px-3 py-2 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] text-sm font-mono-num text-[#0F172A]"
              />
              <button
                type="button"
                onClick={copiarPix}
                className="px-4 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#0891B2] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {pixCopiado ? (
                  <>
                    <Check className="w-4 h-4" /> Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copiar Pix
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {pedido.quitado && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-2.5 text-sm font-medium text-emerald-900">
            <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
            Pagamento 100% quitado! Obrigado pela preferência.
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <KeryxLogo variant="dark" size="sm" />
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              Falar com {pedido.nome_loja} no WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

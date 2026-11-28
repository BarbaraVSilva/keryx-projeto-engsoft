import { StatusEncomenda } from '../types';

const STATUS_META: Record<
  StatusEncomenda,
  { label: string; classes: string }
> = {
  ORCAMENTO: {
    label: 'Orçamento',
    classes: 'bg-slate-100 text-slate-700 border-slate-300',
  },
  AGUARDANDO_SINAL: {
    label: 'Aguardando Sinal',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  CONFIRMADO: {
    label: 'Confirmado',
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  EM_PRODUCAO: {
    label: 'Em Produção',
    classes: 'bg-cyan-50 text-cyan-800 border-cyan-200',
  },
  PRONTO: {
    label: 'Pronto p/ Entrega',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  ENTREGUE: {
    label: 'Entregue',
    classes: 'bg-emerald-100/70 text-emerald-900 border-emerald-300',
  },
  CANCELADO: {
    label: 'Cancelado',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export function StatusBadge({ status }: { status: StatusEncomenda }) {
  const meta = STATUS_META[status] ?? STATUS_META.ORCAMENTO;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.classes}`}
    >
      {meta.label}
    </span>
  );
}

export const STATUS_LABEL_MAP = Object.fromEntries(
  Object.entries(STATUS_META).map(([k, v]) => [k, v.label]),
) as Record<StatusEncomenda, string>;

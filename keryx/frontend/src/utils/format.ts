import { UnidadeCompra } from '../types';

export function formatarBRL(valor: number | string | null | undefined): string {
  const num = Number(valor ?? 0);
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatarDataHora(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatarDataCurta(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

export function rotuloUnidadeBase(unidade: UnidadeCompra): 'g' | 'ml' | 'un' {
  if (unidade === 'kg' || unidade === 'g') return 'g';
  if (unidade === 'L' || unidade === 'ml') return 'ml';
  return 'un';
}

export function calcularLeadTime(dataEntregaISO: string): {
  texto: string;
  urgente: boolean;
  atrasado: boolean;
} {
  const alvo = new Date(dataEntregaISO).getTime();
  const agora = Date.now();
  const diffHoras = Math.round((alvo - agora) / 3600000);

  if (diffHoras < 0) {
    const atrasoH = Math.abs(diffHoras);
    const dias = Math.floor(atrasoH / 24);
    return {
      texto: dias > 0 ? `-${dias}d ${atrasoH % 24}h` : `-${atrasoH}h`,
      urgente: true,
      atrasado: true,
    };
  }
  const dias = Math.floor(diffHoras / 24);
  const horas = diffHoras % 24;
  if (dias === 0) {
    return { texto: `Hoje (${horas}h)`, urgente: true, atrasado: false };
  }
  return {
    texto: `${dias}d ${horas}h`,
    urgente: dias <= 1,
    atrasado: false,
  };
}

/**
 * Formata telefone brasileiro para link wa.me (DDI 55 + DDD + número).
 */
export function normalizarTelefoneWa(telefone: string): string {
  const digits = telefone.replace(/\D/g, '');
  if (digits.startsWith('55') && digits.length >= 12) {
    return digits;
  }
  return `55${digits}`;
}

/**
 * Constrói mensagem e URL oficial wa.me para compartilhamento de orçamento/encomenda (UC09).
 */
export function gerarLinkWhatsApp(params: {
  telefoneCliente: string;
  nomeCliente: string;
  nomeLoja: string;
  dataEntregaFormatada: string;
  valorTotal: number;
  valorSinal: number;
  sinalPago: boolean;
  chavePix: string;
  linkPublico: string;
}): { mensagem: string; url: string } {
  const brl = (v: number) =>
    v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const statusSinal = params.sinalPago
    ? `Sinal (${brl(params.valorSinal)}): PAGO`
    : `Sinal para confirmação: ${brl(params.valorSinal)}`;

  const linhas = [
    `Olá, ${params.nomeCliente}! Aqui é da *${params.nomeLoja}*.`,
    `Segue o resumo da sua encomenda:`,
    `- Entrega/Retirada: ${params.dataEntregaFormatada}`,
    `- Valor total: ${brl(params.valorTotal)}`,
    `- ${statusSinal}`,
    params.chavePix && !params.sinalPago ? `- Chave Pix: ${params.chavePix}` : '',
    `Acompanhe os detalhes e o andamento pelo link: ${params.linkPublico}`,
  ].filter(Boolean);

  const mensagem = linhas.join('\n');
  const fone = normalizarTelefoneWa(params.telefoneCliente);
  const url = `https://wa.me/${fone}?text=${encodeURIComponent(mensagem)}`;

  return { mensagem, url };
}

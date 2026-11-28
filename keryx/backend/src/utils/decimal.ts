import Decimal from 'decimal.js';

export type UnidadeCompra = 'kg' | 'g' | 'L' | 'ml' | 'un';

export interface ItemFichaCalculoInput {
  quantidadeUsadaBase: number | string;
  custoUnidadeBase: number | string;
}

export interface ResultadoFichaTecnica {
  itensSubtotais: number[];
  custoInsumos: number;
  custoTotal: number;
  custoUnitario: number;
  precoSugerido: number;
}

/**
 * Converte quantidade comprada para a unidade base correspondente (g, ml ou un).
 */
export function converterParaUnidadeBase(
  unidade: UnidadeCompra,
  quantidadeEmbalagem: number | string,
): Decimal {
  const qtd = new Decimal(quantidadeEmbalagem);
  if (qtd.lte(0)) {
    throw new Error('Quantidade da embalagem deve ser maior que zero.');
  }
  if (unidade === 'kg' || unidade === 'L') {
    return qtd.mul(1000);
  }
  return qtd;
}

/**
 * Retorna o rótulo da unidade base correspondente à unidade de compra.
 */
export function obterUnidadeBase(unidade: UnidadeCompra): 'g' | 'ml' | 'un' {
  if (unidade === 'kg' || unidade === 'g') return 'g';
  if (unidade === 'L' || unidade === 'ml') return 'ml';
  return 'un';
}

/**
 * Calcula o custo por unidade base (4 casas decimais) com aritmética decimal exata (RNF004).
 */
export function calcularCustoUnidadeBase(
  unidade: UnidadeCompra,
  quantidadeEmbalagem: number | string,
  precoPago: number | string,
): number {
  const preco = new Decimal(precoPago);
  if (preco.lt(0)) {
    throw new Error('Preço pago não pode ser negativo.');
  }
  const qtdBase = converterParaUnidadeBase(unidade, quantidadeEmbalagem);
  return Number(preco.div(qtdBase).toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toFixed(4));
}

/**
 * Calcula os custos e o preço de venda sugerido de uma ficha técnica (UC04 / RNF004).
 * Fórmula de margem sobre preço de venda: precoSugerido = custoUnitario / (1 - margem / 100).
 */
export function calcularFichaTecnica(params: {
  itens: ItemFichaCalculoInput[];
  rendimento: number | string;
  custoIndiretoPct: number | string;
  margemDesejadaPct: number | string;
}): ResultadoFichaTecnica {
  const rendimento = new Decimal(params.rendimento);
  const indiretoPct = new Decimal(params.custoIndiretoPct);
  const margemPct = new Decimal(params.margemDesejadaPct);

  if (rendimento.lte(0)) {
    throw new Error('Rendimento deve ser maior que zero.');
  }
  if (indiretoPct.lt(0) || indiretoPct.gt(100)) {
    throw new Error('Percentual de custos indiretos deve estar entre 0 e 100.');
  }
  if (margemPct.lt(0) || margemPct.gte(100)) {
    throw new Error('Margem desejada deve ser >= 0 e menor que 100.');
  }

  let somaInsumos = new Decimal(0);
  const itensSubtotais = params.itens.map((item) => {
    const subtotal = new Decimal(item.quantidadeUsadaBase)
      .mul(new Decimal(item.custoUnidadeBase))
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
    somaInsumos = somaInsumos.plus(subtotal);
    return Number(subtotal.toFixed(2));
  });

  const fatorIndireto = new Decimal(1).plus(indiretoPct.div(100));
  const custoTotal = somaInsumos.mul(fatorIndireto).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const custoUnitario = custoTotal.div(rendimento).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const divisorMargem = new Decimal(1).minus(margemPct.div(100));
  const precoSugerido = custoUnitario.div(divisorMargem).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  return {
    itensSubtotais,
    custoInsumos: Number(somaInsumos.toFixed(2)),
    custoTotal: Number(custoTotal.toFixed(2)),
    custoUnitario: Number(custoUnitario.toFixed(2)),
    precoSugerido: Number(precoSugerido.toFixed(2)),
  };
}

/**
 * Calcula valor total e valor de sinal de uma encomenda com precisão decimal.
 */
export function calcularTotaisEncomenda(params: {
  itens: Array<{ quantidade: number | string; precoUnitario: number | string }>;
  valorFrete: number | string;
  valorDesconto: number | string;
  percentualSinal: number | string;
}): { valorTotal: number; valorSinal: number; saldoRestante: number } {
  let subtotal = new Decimal(0);
  for (const item of params.itens) {
    subtotal = subtotal.plus(
      new Decimal(item.quantidade).mul(new Decimal(item.precoUnitario)),
    );
  }
  const totalBruto = subtotal
    .plus(new Decimal(params.valorFrete))
    .minus(new Decimal(params.valorDesconto));
  const valorTotal = Decimal.max(0, totalBruto).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const valorSinal = valorTotal
    .mul(new Decimal(params.percentualSinal).div(100))
    .toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const saldoRestante = valorTotal.minus(valorSinal).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

  return {
    valorTotal: Number(valorTotal.toFixed(2)),
    valorSinal: Number(valorSinal.toFixed(2)),
    saldoRestante: Number(saldoRestante.toFixed(2)),
  };
}

import { describe, expect, it } from 'vitest';
import { calcularTotaisEncomenda } from '../src/utils/decimal';

describe('Keryx - Suíte 02: Cálculos e Regras de Encomendas (TC07 a TC11)', () => {
  it('TC07: Calcula valor total com múltiplos itens, frete e desconto', () => {
    // 2 x R$ 75,50 (R$ 151) + 1 x R$ 29,00 = R$ 180 + Frete R$ 15 - Desconto R$ 5 = R$ 190
    const res = calcularTotaisEncomenda({
      itens: [
        { quantidade: 2, precoUnitario: 75.5 },
        { quantidade: 1, precoUnitario: 29.0 },
      ],
      valorFrete: 15,
      valorDesconto: 5,
      percentualSinal: 50,
    });

    expect(res.valorTotal).toBe(190);
    expect(res.valorSinal).toBe(95);
    expect(res.saldoRestante).toBe(95);
  });

  it('TC08: Suporta percentual de sinal customizado (ex: 30% de entrada)', () => {
    const res = calcularTotaisEncomenda({
      itens: [{ quantidade: 1, precoUnitario: 300.0 }],
      valorFrete: 0,
      valorDesconto: 0,
      percentualSinal: 30,
    });

    expect(res.valorTotal).toBe(300);
    expect(res.valorSinal).toBe(90);
    expect(res.saldoRestante).toBe(210);
  });

  it('TC09: Garante que desconto não torne o total da encomenda negativo', () => {
    const res = calcularTotaisEncomenda({
      itens: [{ quantidade: 1, precoUnitario: 50.0 }],
      valorFrete: 0,
      valorDesconto: 120.0,
      percentualSinal: 50,
    });

    expect(res.valorTotal).toBe(0);
    expect(res.valorSinal).toBe(0);
    expect(res.saldoRestante).toBe(0);
  });

  it('TC10: Suporta encomenda com 100% de sinal (pagamento integral antecipado)', () => {
    const res = calcularTotaisEncomenda({
      itens: [{ quantidade: 3, precoUnitario: 40.0 }],
      valorFrete: 20,
      valorDesconto: 0,
      percentualSinal: 100,
    });

    expect(res.valorTotal).toBe(140);
    expect(res.valorSinal).toBe(140);
    expect(res.saldoRestante).toBe(0);
  });

  it('TC11: Arredonda valores decimais de sinal conforme padrão monetário BRL', () => {
    // R$ 33,33 * 50% = R$ 16,665 -> arredonda para R$ 16,67
    const res = calcularTotaisEncomenda({
      itens: [{ quantidade: 1, precoUnitario: 33.33 }],
      valorFrete: 0,
      valorDesconto: 0,
      percentualSinal: 50,
    });

    expect(res.valorTotal).toBe(33.33);
    expect(res.valorSinal).toBe(16.67);
    expect(res.saldoRestante).toBe(16.66);
  });
});

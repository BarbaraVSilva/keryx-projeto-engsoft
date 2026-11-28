import { describe, expect, it } from 'vitest';
import {
  calcularCustoUnidadeBase,
  calcularFichaTecnica,
  calcularTotaisEncomenda,
} from '../src/utils/decimal';

describe('Keryx - Suíte 01: Regras de Precificação e Ficha Técnica (TC01 a TC06)', () => {
  it('TC01: Converte kg para gramas e calcula custo unitário exato', () => {
    const custo = calcularCustoUnidadeBase('kg', 1, 50.0);
    expect(custo).toBe(0.05);
  });

  it('TC02: Converte L para ml e preserva precisão decimal de quatro casas', () => {
    const custo = calcularCustoUnidadeBase('L', 2, 15.5);
    expect(custo).toBe(0.0078);
  });

  it('TC03: Calcula custo unitário para itens em unidade simples (un)', () => {
    // 50 caixas de acetato por R$ 45,00 -> R$ 0,90 cada
    const custo = calcularCustoUnidadeBase('un', 50, 45.0);
    expect(custo).toBe(0.9);
  });

  it('TC04: Calcula ficha técnica com rendimento unitário, custos indiretos e margem alvo', () => {
    // Insumos: 500g chocolate (R$ 0,04/g = R$ 20) + 200g creme (R$ 0,05/g = R$ 10) = R$ 30
    // Indireto 10% (R$ 3) -> Total R$ 33 | Rendimento 1 -> R$ 33 | Margem 50% -> Sugerido R$ 66
    const res = calcularFichaTecnica({
      itens: [
        { quantidadeUsadaBase: 500, custoUnidadeBase: 0.04 },
        { quantidadeUsadaBase: 200, custoUnidadeBase: 0.05 },
      ],
      rendimento: 1,
      custoIndiretoPct: 10,
      margemDesejadaPct: 50,
    });

    expect(res.custoInsumos).toBe(30);
    expect(res.custoTotal).toBe(33);
    expect(res.custoUnitario).toBe(33);
    expect(res.precoSugerido).toBe(66);
  });

  it('TC05: Calcula ponto de equilíbrio e rateio correto em lote de produção fracionado', () => {
    // Insumos R$ 40 + Indireto 25% (R$ 10) = R$ 50 | Rendimento 100 docinhos = R$ 0,50/unidade
    // Margem 60% -> Preço sugerido R$ 1,25/unidade
    const res = calcularFichaTecnica({
      itens: [{ quantidadeUsadaBase: 1000, custoUnidadeBase: 0.04 }],
      rendimento: 100,
      custoIndiretoPct: 25,
      margemDesejadaPct: 60,
    });

    expect(res.custoTotal).toBe(50);
    expect(res.custoUnitario).toBe(0.5);
    expect(res.precoSugerido).toBe(1.25);
  });

  it('TC06: Trata margem desejada de 0% retornando o próprio custo unitário como preço mínimo', () => {
    const res = calcularFichaTecnica({
      itens: [{ quantidadeUsadaBase: 100, custoUnidadeBase: 0.1 }],
      rendimento: 1,
      custoIndiretoPct: 0,
      margemDesejadaPct: 0,
    });

    expect(res.custoUnitario).toBe(10);
    expect(res.precoSugerido).toBe(10);
  });
});

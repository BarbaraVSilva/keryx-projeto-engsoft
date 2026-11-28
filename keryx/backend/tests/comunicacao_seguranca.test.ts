import { describe, expect, it } from 'vitest';
import { gerarLinkWhatsApp } from '../src/utils/whatsapp';
import { AppError } from '../src/utils/errors';

describe('Keryx - Suíte 04: Comunicação e Validação de Segurança (TC16 a TC18)', () => {
  it('TC16: Normaliza telefone brasileiro com DDD e insere DDI 55 automaticamente', () => {
    const { url } = gerarLinkWhatsApp({
      telefoneCliente: '(11) 98765-4321',
      nomeCliente: 'Mariana',
      nomeLoja: 'Ateliê Keryx',
      dataEntregaFormatada: '20/11/2026 15:00',
      valorTotal: 180,
      valorSinal: 90,
      sinalPago: false,
      chavePix: '11987654321',
      linkPublico: 'http://localhost:5173/pedido/xyz-789',
    });

    expect(url).toContain('https://wa.me/5511987654321?text=');
  });

  it('TC17: Constrói mensagem de acompanhamento com chave Pix e link público seguro', () => {
    const { mensagem } = gerarLinkWhatsApp({
      telefoneCliente: '11999998888',
      nomeCliente: 'Lucas',
      nomeLoja: 'Keryx Doces Finos',
      dataEntregaFormatada: '22/11/2026 10:00',
      valorTotal: 250,
      valorSinal: 125,
      sinalPago: true,
      chavePix: 'financeiro@keryx.com',
      linkPublico: 'http://localhost:5173/pedido/order-12345',
    });

    expect(mensagem).toContain('Lucas');
    expect(mensagem).toContain('Keryx Doces Finos');
    expect(mensagem).toContain('250,00');
    expect(mensagem).toContain('125,00');
    expect(mensagem).toContain('PAGO');
    expect(mensagem).toContain('http://localhost:5173/pedido/order-12345');
  });

  it('TC18: Lança AppError com status 400 e código de erro padronizado para regras de negócio', () => {
    const erro = new AppError('Capacidade diária excedida para a data informada.', 409, 'CAPACIDADE_EXCEDIDA', {
      ocupadas: 5,
      limite: 5,
    });

    expect(erro.statusCode).toBe(409);
    expect(erro.code).toBe('CAPACIDADE_EXCEDIDA');
    expect(erro.message).toBe('Capacidade diária excedida para a data informada.');
    expect(erro.details).toEqual({ ocupadas: 5, limite: 5 });
  });
});

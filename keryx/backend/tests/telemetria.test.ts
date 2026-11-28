import { describe, expect, it, vi } from 'vitest';
import { telemetriaService } from '../src/services/telemetria.service';
import { telemetriaRepository } from '../src/repositories/telemetria.repository';

describe('Keryx - Suíte 03: Telemetria & Métricas de UX (TC12 a TC15)', () => {
  it('TC12: Sanitiza dados de evento de navegação antes de persistir', async () => {
    const spySalvar = vi
      .spyOn(telemetriaRepository, 'salvar')
      .mockResolvedValueOnce(42);

    const id = await telemetriaService.registrarEvento({
      loja_id: 1,
      usuario_id: 10,
      tipo: 'PAGINA_VISITADA',
      modulo: '  Precificação  ',
      rota: '  /produtos/1/ficha  ',
      elemento: '  Botão Calcular Margem  ',
      duracao_ms: 15400,
      metadados: { origem: 'dashboard' },
    });

    expect(id).toBe(42);
    expect(spySalvar).toHaveBeenCalledWith({
      loja_id: 1,
      usuario_id: 10,
      tipo: 'PAGINA_VISITADA',
      modulo: 'Precificação',
      rota: '/produtos/1/ficha',
      elemento: 'Botão Calcular Margem',
      duracao_ms: 15400,
      metadados: { origem: 'dashboard' },
    });
  });

  it('TC13: Agrega métricas e calcula porcentagem de acessos por tela', async () => {
    vi.spyOn(telemetriaRepository, 'contarTotal').mockResolvedValueOnce(100);
    vi.spyOn(telemetriaRepository, 'telasMaisAcessadas').mockResolvedValueOnce([
      { rota: '/encomendas', modulo: 'Encomendas', total: 60 },
      { rota: '/produtos', modulo: 'Catálogo', total: 40 },
    ]);
    vi.spyOn(telemetriaRepository, 'acoesMaisUtilizadas').mockResolvedValueOnce([]);
    vi.spyOn(telemetriaRepository, 'distribuicaoPorHora').mockResolvedValueOnce([]);
    vi.spyOn(telemetriaRepository, 'tempoMedioPorModulo').mockResolvedValueOnce([]);
    vi.spyOn(telemetriaRepository, 'listarRecentes').mockResolvedValueOnce([]);

    const painel = await telemetriaService.obterPainelMetricas(1, 30);

    expect(painel.totalEventos).toBe(100);
    expect(painel.totalPageViews).toBe(100);
    expect(painel.telasMaisAcessadas[0].percentual).toBe(60);
    expect(painel.telasMaisAcessadas[1].percentual).toBe(40);
  });

  it('TC14: Identifica horário de pico de atividade do usuário com precisão', async () => {
    vi.spyOn(telemetriaRepository, 'contarTotal').mockResolvedValueOnce(50);
    vi.spyOn(telemetriaRepository, 'telasMaisAcessadas').mockResolvedValueOnce([]);
    vi.spyOn(telemetriaRepository, 'acoesMaisUtilizadas').mockResolvedValueOnce([
      { elemento: 'Confirmar Sinal', modulo: 'Encomendas', total: 25 },
    ]);
    vi.spyOn(telemetriaRepository, 'distribuicaoPorHora').mockResolvedValueOnce([
      { hora: 10, total: 5 },
      { hora: 14, total: 32 }, // Pico
      { hora: 18, total: 13 },
    ]);
    vi.spyOn(telemetriaRepository, 'tempoMedioPorModulo').mockResolvedValueOnce([]);
    vi.spyOn(telemetriaRepository, 'listarRecentes').mockResolvedValueOnce([]);

    const painel = await telemetriaService.obterPainelMetricas(1, 15);

    expect(painel.horarioPico).not.toBeNull();
    expect(painel.horarioPico?.hora).toBe(14);
    expect(painel.horarioPico?.total).toBe(32);
    expect(painel.totalAcoes).toBe(25);
  });

  it('TC15: Exporta trilha de telemetria em formato CSV padronizado para relatório acadêmico', async () => {
    vi.spyOn(telemetriaRepository, 'exportarTodos').mockResolvedValueOnce([
      {
        id: 1,
        loja_id: 1,
        usuario_id: 1,
        tipo: 'ACAO_CLICADA',
        modulo: 'Encomendas',
        rota: '/encomendas',
        elemento: 'Imprimir Ordem de Serviço',
        duracao_ms: 1200,
        metadados: null,
        criado_em: '2026-11-18 14:00:00',
      } as any,
    ]);

    const csv = await telemetriaService.gerarCSV(1, 30);

    expect(csv).toContain('id;tipo;modulo;rota;elemento;duracao_ms;criado_em');
    expect(csv).toContain('Imprimir Ordem de Serviço');
    expect(csv).toContain('/encomendas');
  });
});

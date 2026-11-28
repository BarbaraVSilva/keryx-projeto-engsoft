import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { telemetryService, TipoEventoUX } from '../services/telemetry';

function identificarModulo(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  if (pathname.startsWith('/encomendas')) return 'Encomendas';
  if (pathname.includes('/ficha')) return 'Precificação & Ficha Técnica';
  if (pathname.startsWith('/produtos')) return 'Catálogo de Produtos';
  if (pathname.startsWith('/insumos')) return 'Insumos';
  if (pathname.startsWith('/clientes')) return 'Clientes';
  if (pathname.startsWith('/financeiro')) return 'Fluxo de Caixa';
  if (pathname.startsWith('/configuracoes')) return 'Configurações';
  if (pathname.startsWith('/telemetria')) return 'Métricas de UX';
  if (pathname.startsWith('/pedido/')) return 'Portal do Cliente';
  return 'Geral';
}

export function useUXTracking() {
  const location = useLocation();
  const rotaAnteriorRef = useRef<string>(location.pathname);
  const inicioTimestampRef = useRef<number>(Date.now());

  useEffect(() => {
    const agora = Date.now();
    const rotaAtual = location.pathname;
    const duracaoMs = agora - inicioTimestampRef.current;
    const rotaAnterior = rotaAnteriorRef.current;

    // Registra tempo gasto na página anterior (se foi mais de 500ms)
    if (rotaAnterior && duracaoMs > 500) {
      telemetryService.registrarEvento({
        tipo: 'PAGINA_VISITADA',
        modulo: identificarModulo(rotaAnterior),
        rota: rotaAnterior,
        duracao_ms: duracaoMs,
      });
    }

    // Inicia contagem da nova página
    rotaAnteriorRef.current = rotaAtual;
    inicioTimestampRef.current = Date.now();

    // Registra entrada na página atual
    telemetryService.registrarEvento({
      tipo: 'PAGINA_VISITADA',
      modulo: identificarModulo(rotaAtual),
      rota: rotaAtual,
      duracao_ms: 0,
    });
  }, [location.pathname]);

  const trackAction = (modulo: string, elemento: string, metadados?: Record<string, unknown>) => {
    telemetryService.registrarEvento({
      tipo: 'ACAO_CLICADA',
      modulo,
      rota: location.pathname,
      elemento,
      metadados,
    });
  };

  const trackModal = (modulo: string, nomeModal: string) => {
    telemetryService.registrarEvento({
      tipo: 'MODAL_ABERTO',
      modulo,
      rota: location.pathname,
      elemento: `Modal: ${nomeModal}`,
    });
  };

  const trackReport = (modulo: string, nomeRelatorio: string) => {
    telemetryService.registrarEvento({
      tipo: 'RELATORIO_GERADO',
      modulo,
      rota: location.pathname,
      elemento: `Relatório: ${nomeRelatorio}`,
    });
  };

  return { trackAction, trackModal, trackReport };
}

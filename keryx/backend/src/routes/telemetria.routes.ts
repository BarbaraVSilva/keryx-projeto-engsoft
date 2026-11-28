import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middlewares/auth';
import { telemetriaService } from '../services/telemetria.service';
import { asyncHandler } from '../utils/asyncHandler';

export const telemetriaRoutes = Router();

const eventoSchema = z.object({
  tipo: z.enum(['PAGINA_VISITADA', 'ACAO_CLICADA', 'MODAL_ABERTO', 'RELATORIO_GERADO']),
  modulo: z.string().min(1).max(60),
  rota: z.string().min(1).max(120),
  elemento: z.string().max(120).optional().nullable(),
  duracao_ms: z.number().int().nonnegative().optional(),
  metadados: z.record(z.any()).optional().nullable(),
});

telemetriaRoutes.post(
  '/evento',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const dados = eventoSchema.parse(req.body);
    const lojaId = req.auth!.lojaId;
    const usuarioId = req.auth!.userId;

    const id = await telemetriaService.registrarEvento({
      ...dados,
      loja_id: lojaId,
      usuario_id: usuarioId,
    });

    res.status(201).json({ id, status: 'registrado' });
  }),
);

telemetriaRoutes.get(
  '/metricas',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const lojaId = req.auth!.lojaId;
    const dias = req.query.dias ? Number(req.query.dias) : 30;

    const metricas = await telemetriaService.obterPainelMetricas(lojaId, dias);
    res.json(metricas);
  }),
);

telemetriaRoutes.get(
  '/exportar',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const lojaId = req.auth!.lojaId;
    const dias = req.query.dias ? Number(req.query.dias) : 30;
    const formato = req.query.formato === 'json' ? 'json' : 'csv';

    if (formato === 'json') {
      const metricas = await telemetriaService.obterPainelMetricas(lojaId, dias);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="keryx-telemetria-ux-${dias}dias.json"`,
      );
      res.json(metricas);
      return;
    }

    const csv = await telemetriaService.gerarCSV(lojaId, dias);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="keryx-telemetria-ux-${dias}dias.csv"`,
    );
    res.send(csv);
  }),
);

import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middlewares/auth';
import { financeiroService } from '../services/financeiro.service';
import { asyncHandler } from '../utils/asyncHandler';

export const financeiroRoutes = Router();
financeiroRoutes.use(authMiddleware);

const lancamentoSchema = z.object({
  tipo: z.enum(['ENTRADA', 'SAIDA']),
  categoria: z.string().min(1).max(60),
  descricao: z.string().min(2).max(160),
  valor: z.number().positive(),
  data_movimento: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

financeiroRoutes.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const agora = new Date();
    const inicioPadrao = new Date(agora.getFullYear(), agora.getMonth(), 1)
      .toISOString()
      .slice(0, 10);
    const fimPadrao = new Date(agora.getFullYear(), agora.getMonth() + 1, 0)
      .toISOString()
      .slice(0, 10);

    const inicio = typeof req.query.inicio === 'string' ? req.query.inicio : inicioPadrao;
    const fim = typeof req.query.fim === 'string' ? req.query.fim : fimPadrao;

    const dados = await financeiroService.obterDashboard(req.auth!.lojaId, inicio, fim);
    res.json(dados);
  }),
);

financeiroRoutes.get(
  '/movimentacoes',
  asyncHandler(async (req, res) => {
    const inicio = typeof req.query.inicio === 'string' ? req.query.inicio : undefined;
    const fim = typeof req.query.fim === 'string' ? req.query.fim : undefined;
    const tipo =
      req.query.tipo === 'ENTRADA' || req.query.tipo === 'SAIDA'
        ? req.query.tipo
        : undefined;

    const lista = await financeiroService.listarMovimentacoes(req.auth!.lojaId, {
      inicio,
      fim,
      tipo,
    });
    res.json(lista);
  }),
);

financeiroRoutes.post(
  '/movimentacoes',
  asyncHandler(async (req, res) => {
    const body = lancamentoSchema.parse(req.body);
    const criado = await financeiroService.registrarManual(req.auth!.lojaId, body);
    res.status(201).json(criado);
  }),
);

financeiroRoutes.delete(
  '/movimentacoes/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await financeiroService.excluirManual(id, req.auth!.lojaId);
    res.status(204).send();
  }),
);

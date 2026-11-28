import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middlewares/auth';
import { lojaService } from '../services/loja.service';
import { asyncHandler } from '../utils/asyncHandler';

export const lojaRoutes = Router();
lojaRoutes.use(authMiddleware);

const configSchema = z.object({
  nome_fantasia: z.string().min(2).max(120),
  whatsapp: z.string().max(20).default(''),
  chave_pix: z.string().max(140).default(''),
  percentual_sinal_padrao: z.number().min(0).max(100),
  capacidade_diaria_padrao: z.number().int().min(1).max(1000),
});

lojaRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const loja = await lojaService.obterPerfil(req.auth!.lojaId);
    res.json(loja);
  }),
);

lojaRoutes.put(
  '/',
  asyncHandler(async (req, res) => {
    const body = configSchema.parse(req.body);
    const atualizada = await lojaService.atualizarParametros(req.auth!.lojaId, body);
    res.json(atualizada);
  }),
);

import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middlewares/auth';
import { precificacaoService } from '../services/precificacao.service';
import { asyncHandler } from '../utils/asyncHandler';

export const insumoRoutes = Router();
insumoRoutes.use(authMiddleware);

const insumoSchema = z.object({
  nome: z.string().min(2).max(120),
  categoria: z.string().min(1).max(60).default('Ingrediente'),
  unidade_compra: z.enum(['kg', 'g', 'L', 'ml', 'un']),
  quantidade_embalagem: z.number().positive(),
  preco_pago: z.number().min(0),
});

insumoRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const busca = typeof req.query.busca === 'string' ? req.query.busca : undefined;
    const lista = await precificacaoService.listarInsumos(req.auth!.lojaId, busca);
    res.json(lista);
  }),
);

insumoRoutes.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = insumoSchema.parse(req.body);
    const criado = await precificacaoService.criarInsumo(req.auth!.lojaId, body);
    res.status(201).json(criado);
  }),
);

insumoRoutes.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const body = insumoSchema.parse(req.body);
    const resultado = await precificacaoService.atualizarInsumoERecalcular(
      id,
      req.auth!.lojaId,
      body,
    );
    res.json(resultado);
  }),
);

insumoRoutes.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    await precificacaoService.excluirInsumo(id, req.auth!.lojaId);
    res.status(204).send();
  }),
);

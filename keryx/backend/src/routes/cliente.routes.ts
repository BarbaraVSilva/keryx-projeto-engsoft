import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middlewares/auth';
import { clienteService } from '../services/cliente.service';
import { asyncHandler } from '../utils/asyncHandler';

export const clienteRoutes = Router();
clienteRoutes.use(authMiddleware);

const clienteSchema = z.object({
  nome: z.string().min(2).max(120),
  whatsapp: z.string().min(8).max(20),
  endereco: z.string().max(255).nullable().optional(),
  observacoes: z.string().nullable().optional(),
});

clienteRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const busca = typeof req.query.busca === 'string' ? req.query.busca : undefined;
    const lista = await clienteService.listar(req.auth!.lojaId, busca);
    res.json(lista);
  }),
);

clienteRoutes.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const detalhe = await clienteService.detalhar(id, req.auth!.lojaId);
    res.json(detalhe);
  }),
);

clienteRoutes.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = clienteSchema.parse(req.body);
    const criado = await clienteService.criar(req.auth!.lojaId, body);
    res.status(201).json(criado);
  }),
);

clienteRoutes.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const body = clienteSchema.parse(req.body);
    const atualizado = await clienteService.atualizar(id, req.auth!.lojaId, body);
    res.json(atualizado);
  }),
);

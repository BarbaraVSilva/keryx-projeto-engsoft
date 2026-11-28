import { Router } from 'express';
import { z } from 'zod';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';

export const authRoutes = Router();

const cadastroSchema = z.object({
  nome_responsavel: z.string().min(2).max(120),
  nome_fantasia: z.string().min(2).max(120),
  email: z.string().email().max(150),
  senha: z.string().min(6).max(100),
  whatsapp: z.string().max(20).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(1),
});

authRoutes.post(
  '/register',
  asyncHandler(async (req, res) => {
    const body = cadastroSchema.parse(req.body);
    const result = await authService.cadastrar({
      nomeResponsavel: body.nome_responsavel,
      nomeFantasia: body.nome_fantasia,
      email: body.email,
      senha: body.senha,
      whatsapp: body.whatsapp,
    });
    res.status(201).json(result);
  }),
);

authRoutes.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = loginSchema.parse(req.body);
    const result = await authService.login(body.email, body.senha);
    res.json(result);
  }),
);

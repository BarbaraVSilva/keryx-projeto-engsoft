import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middlewares/auth';
import { precificacaoService } from '../services/precificacao.service';
import { asyncHandler } from '../utils/asyncHandler';

export const produtoRoutes = Router();
produtoRoutes.use(authMiddleware);

const produtoSchema = z.object({
  nome: z.string().min(2).max(120),
  categoria: z.string().min(1).max(60).default('Geral'),
  descricao: z.string().nullable().optional(),
  preco_venda: z.number().min(0),
  prazo_minimo_dias: z.number().int().min(0).default(1),
  ativo: z.boolean().default(true),
});

const fichaSchema = z.object({
  rendimento: z.number().positive(),
  custo_indireto_pct: z.number().min(0).max(100),
  margem_desejada_pct: z.number().min(0).max(95),
  preco_venda_final: z.number().min(0).optional(),
  itens: z
    .array(
      z.object({
        insumo_id: z.number().int().positive(),
        quantidade_usada_base: z.number().positive(),
      }),
    )
    .min(1),
});

produtoRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const apenasAtivos = req.query.ativos === 'true';
    const lista = await precificacaoService.listarProdutos(req.auth!.lojaId, apenasAtivos);
    res.json(lista);
  }),
);

produtoRoutes.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = produtoSchema.parse(req.body);
    const criado = await precificacaoService.criarProduto(req.auth!.lojaId, body);
    res.status(201).json(criado);
  }),
);

produtoRoutes.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const body = produtoSchema.parse(req.body);
    const atualizado = await precificacaoService.atualizarProduto(id, req.auth!.lojaId, body);
    res.json(atualizado);
  }),
);

produtoRoutes.get(
  '/:id/ficha-tecnica',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const dados = await precificacaoService.obterFichaTecnica(id, req.auth!.lojaId);
    res.json(dados);
  }),
);

produtoRoutes.put(
  '/:id/ficha-tecnica',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const body = fichaSchema.parse(req.body);
    const dados = await precificacaoService.salvarFichaTecnica(id, req.auth!.lojaId, body);
    res.json(dados);
  }),
);

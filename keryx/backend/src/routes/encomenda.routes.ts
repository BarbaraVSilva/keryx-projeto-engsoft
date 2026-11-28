import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { authMiddleware } from '../middlewares/auth';
import { StatusEncomenda } from '../repositories/encomenda.repository';
import { encomendaService } from '../services/encomenda.service';
import { asyncHandler } from '../utils/asyncHandler';

export const encomendaRoutes = Router();
encomendaRoutes.use(authMiddleware);

const statusEnum = z.enum([
  'ORCAMENTO',
  'AGUARDANDO_SINAL',
  'CONFIRMADO',
  'EM_PRODUCAO',
  'PRONTO',
  'ENTREGUE',
  'CANCELADO',
]);

const criarEncomendaSchema = z.object({
  cliente_id: z.number().int().positive(),
  data_entrega: z.string().min(10),
  status: statusEnum.optional(),
  valor_frete: z.number().min(0).default(0),
  valor_desconto: z.number().min(0).default(0),
  percentual_sinal: z.number().min(0).max(100).optional(),
  confirmar_encaixe: z.boolean().optional(),
  itens: z
    .array(
      z.object({
        produto_id: z.number().int().positive(),
        quantidade: z.number().positive(),
        preco_unitario: z.number().min(0).optional(),
        observacao_personalizacao: z.string().optional(),
      }),
    )
    .min(1),
});

encomendaRoutes.get(
  '/',
  asyncHandler(async (req, res) => {
    const data = typeof req.query.data === 'string' ? req.query.data : undefined;
    const status =
      typeof req.query.status === 'string' && req.query.status
        ? (statusEnum.parse(req.query.status) as StatusEncomenda)
        : undefined;
    const result = await encomendaService.listar(req.auth!.lojaId, { data, status });
    res.json(result);
  }),
);

encomendaRoutes.get(
  '/capacidade',
  asyncHandler(async (req, res) => {
    const data = z.string().min(10).parse(req.query.data);
    const cap = await encomendaService.verificarCapacidadeData(req.auth!.lojaId, data);
    res.json(cap);
  }),
);

encomendaRoutes.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const detalhe = await encomendaService.detalhar(id, req.auth!.lojaId);
    res.json(detalhe);
  }),
);

encomendaRoutes.post(
  '/',
  asyncHandler(async (req, res) => {
    const body = criarEncomendaSchema.parse(req.body);
    const criada = await encomendaService.registrar(req.auth!.lojaId, body);
    res.status(201).json(criada);
  }),
);

encomendaRoutes.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { status } = z.object({ status: statusEnum }).parse(req.body);
    const atualizada = await encomendaService.atualizarStatus(id, req.auth!.lojaId, status);
    res.json(atualizada);
  }),
);

encomendaRoutes.patch(
  '/:id/pagamento',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const { tipo } = z.object({ tipo: z.enum(['SINAL', 'QUITACAO']) }).parse(req.body);
    const atualizada = await encomendaService.confirmarPagamento(id, req.auth!.lojaId, tipo);
    res.json(atualizada);
  }),
);

encomendaRoutes.get(
  '/:id/whatsapp',
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    const baseUrl =
      typeof req.query.baseUrl === 'string' && req.query.baseUrl
        ? req.query.baseUrl
        : env.corsOrigin;
    const dados = await encomendaService.gerarDadosWhatsApp(id, req.auth!.lojaId, baseUrl);
    res.json(dados);
  }),
);

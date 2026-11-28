import { Router } from 'express';
import { encomendaService } from '../services/encomenda.service';
import { asyncHandler } from '../utils/asyncHandler';

export const publicoRoutes = Router();

/**
 * Consulta pública de encomenda sem exposição de custos/margens internas (UC10 / RNF003).
 */
publicoRoutes.get(
  '/pedidos/:codigo',
  asyncHandler(async (req, res) => {
    const dados = await encomendaService.consultarPublico(req.params.codigo);
    res.json(dados);
  }),
);

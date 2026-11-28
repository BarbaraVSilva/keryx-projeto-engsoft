import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler } from './middlewares/errorHandler';
import { authRoutes } from './routes/auth.routes';
import { clienteRoutes } from './routes/cliente.routes';
import { encomendaRoutes } from './routes/encomenda.routes';
import { financeiroRoutes } from './routes/financeiro.routes';
import { insumoRoutes } from './routes/insumo.routes';
import { lojaRoutes } from './routes/loja.routes';
import { produtoRoutes } from './routes/produto.routes';
import { publicoRoutes } from './routes/publico.routes';
import { telemetriaRoutes } from './routes/telemetria.routes';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'keryx-backend' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/loja', lojaRoutes);
  app.use('/api/insumos', insumoRoutes);
  app.use('/api/produtos', produtoRoutes);
  app.use('/api/clientes', clienteRoutes);
  app.use('/api/encomendas', encomendaRoutes);
  app.use('/api/financeiro', financeiroRoutes);
  app.use('/api/publico', publicoRoutes);
  app.use('/api/telemetria', telemetriaRoutes);

  app.use(errorHandler);
  return app;
}

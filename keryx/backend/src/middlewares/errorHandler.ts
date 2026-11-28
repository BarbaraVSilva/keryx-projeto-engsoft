import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors';

/**
 * Tratador global de erros da API REST.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
      details: err.details,
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Dados inválidos na requisição.',
      details: err.flatten().fieldErrors,
    });
    return;
  }

  const mysqlErr = err as { code?: string; message?: string };
  if (mysqlErr?.code === 'ER_ROW_IS_REFERENCED_2') {
    res.status(409).json({
      error: 'RESOURCE_IN_USE',
      message: 'Não é possível excluir o registro pois ele está vinculado a outros cadastros.',
    });
    return;
  }

  console.error('[Keryx API Error]', err);
  res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'Erro interno do servidor.',
  });
}

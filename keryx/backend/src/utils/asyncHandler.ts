import { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Encapsula handlers assíncronos no Express 4 encaminhando erros ao middleware global.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

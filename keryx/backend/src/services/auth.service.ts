import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { withTransaction } from '../config/db';
import { env } from '../config/env';
import { lojaRepository } from '../repositories/loja.repository';
import { AppError } from '../utils/errors';

/**
 * Serviço de autenticação e criação de conta multi-tenant (UC01).
 */
export const authService = {
  async cadastrar(dados: {
    nomeResponsavel: string;
    nomeFantasia: string;
    email: string;
    senha: string;
    whatsapp?: string;
  }) {
    const existente = await lojaRepository.buscarUsuarioPorEmail(dados.email);
    if (existente) {
      throw new AppError('Já existe uma conta cadastrada com este e-mail.', 409, 'EMAIL_EXISTS');
    }

    const senhaHash = await bcrypt.hash(dados.senha, 10);
    const { lojaId, userId } = await withTransaction((conn) =>
      lojaRepository.criarLojaEUsuario(conn, {
        nomeFantasia: dados.nomeFantasia,
        nomeResponsavel: dados.nomeResponsavel,
        email: dados.email,
        senhaHash,
        whatsapp: dados.whatsapp,
      }),
    );

    const token = jwt.sign({ userId, lojaId, email: dados.email }, env.jwtSecret, {
      expiresIn: '7d',
    });

    const loja = await lojaRepository.buscarPorId(lojaId);
    return {
      token,
      usuario: { id: userId, nome: dados.nomeResponsavel, email: dados.email, lojaId },
      loja,
    };
  },

  async login(email: string, senha: string) {
    const usuario = await lojaRepository.buscarUsuarioPorEmail(email);
    if (!usuario) {
      throw new AppError('E-mail ou senha inválidos.', 401, 'INVALID_CREDENTIALS');
    }

    const valida = await bcrypt.compare(senha, usuario.senha_hash);
    if (!valida) {
      throw new AppError('E-mail ou senha inválidos.', 401, 'INVALID_CREDENTIALS');
    }

    const token = jwt.sign(
      { userId: usuario.id, lojaId: usuario.loja_id, email: usuario.email },
      env.jwtSecret,
      { expiresIn: '7d' },
    );

    const loja = await lojaRepository.buscarPorId(usuario.loja_id);
    return {
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        lojaId: usuario.loja_id,
      },
      loja,
    };
  },
};

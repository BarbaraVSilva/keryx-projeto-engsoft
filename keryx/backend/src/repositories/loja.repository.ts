import { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/db';

export interface LojaRow extends RowDataPacket {
  id: number;
  nome_fantasia: string;
  whatsapp: string;
  chave_pix: string;
  percentual_sinal_padrao: number;
  capacidade_diaria_padrao: number;
  criado_em: Date;
}

export interface UsuarioRow extends RowDataPacket {
  id: number;
  loja_id: number;
  nome: string;
  email: string;
  senha_hash: string;
  criado_em: Date;
}

export const lojaRepository = {
  async buscarUsuarioPorEmail(email: string): Promise<UsuarioRow | null> {
    const [rows] = await pool.query<UsuarioRow[]>(
      'SELECT * FROM usuarios WHERE email = ? LIMIT 1',
      [email],
    );
    return rows[0] ?? null;
  },

  async buscarPorId(lojaId: number): Promise<LojaRow | null> {
    const [rows] = await pool.query<LojaRow[]>(
      'SELECT * FROM lojas WHERE id = ? LIMIT 1',
      [lojaId],
    );
    return rows[0] ?? null;
  },

  async criarLojaEUsuario(
    conn: PoolConnection,
    dados: {
      nomeFantasia: string;
      nomeResponsavel: string;
      email: string;
      senhaHash: string;
      whatsapp?: string;
    },
  ): Promise<{ lojaId: number; userId: number }> {
    const [lojaRes] = await conn.query<ResultSetHeader>(
      'INSERT INTO lojas (nome_fantasia, whatsapp) VALUES (?, ?)',
      [dados.nomeFantasia, dados.whatsapp ?? ''],
    );
    const lojaId = lojaRes.insertId;

    const [userRes] = await conn.query<ResultSetHeader>(
      'INSERT INTO usuarios (loja_id, nome, email, senha_hash) VALUES (?, ?, ?, ?)',
      [lojaId, dados.nomeResponsavel, dados.email, dados.senhaHash],
    );

    return { lojaId, userId: userRes.insertId };
  },

  async atualizarParametros(
    lojaId: number,
    dados: {
      nome_fantasia: string;
      whatsapp: string;
      chave_pix: string;
      percentual_sinal_padrao: number;
      capacidade_diaria_padrao: number;
    },
  ): Promise<LojaRow | null> {
    await pool.query(
      `UPDATE lojas
       SET nome_fantasia = ?, whatsapp = ?, chave_pix = ?,
           percentual_sinal_padrao = ?, capacidade_diaria_padrao = ?
       WHERE id = ?`,
      [
        dados.nome_fantasia,
        dados.whatsapp,
        dados.chave_pix,
        dados.percentual_sinal_padrao,
        dados.capacidade_diaria_padrao,
        lojaId,
      ],
    );
    return this.buscarPorId(lojaId);
  },
};

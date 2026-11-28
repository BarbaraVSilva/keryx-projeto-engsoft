import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/db';

export type TipoEventoUX =
  | 'PAGINA_VISITADA'
  | 'ACAO_CLICADA'
  | 'MODAL_ABERTO'
  | 'RELATORIO_GERADO';

export interface EventoUXInput {
  loja_id: number;
  usuario_id?: number | null;
  tipo: TipoEventoUX;
  modulo: string;
  rota: string;
  elemento?: string | null;
  duracao_ms?: number;
  metadados?: Record<string, unknown> | null;
}

export interface EventoUXRow extends RowDataPacket {
  id: number;
  loja_id: number;
  usuario_id: number | null;
  tipo: TipoEventoUX;
  modulo: string;
  rota: string;
  elemento: string | null;
  duracao_ms: number;
  metadados: any;
  criado_em: string;
}

export const telemetriaRepository = {
  async salvar(dados: EventoUXInput): Promise<number> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO telemetria_ux
        (loja_id, usuario_id, tipo, modulo, rota, elemento, duracao_ms, metadados)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.loja_id,
        dados.usuario_id ?? null,
        dados.tipo,
        dados.modulo,
        dados.rota,
        dados.elemento ?? null,
        dados.duracao_ms ?? 0,
        dados.metadados ? JSON.stringify(dados.metadados) : null,
      ],
    );
    return result.insertId;
  },

  async listarRecentes(lojaId: number, limite = 50): Promise<EventoUXRow[]> {
    const [rows] = await pool.query<EventoUXRow[]>(
      `SELECT id, loja_id, usuario_id, tipo, modulo, rota, elemento, duracao_ms, metadados, criado_em
       FROM telemetria_ux
       WHERE loja_id = ?
       ORDER BY id DESC
       LIMIT ?`,
      [lojaId, limite],
    );
    return rows;
  },

  async contarTotal(lojaId: number, dias = 30): Promise<number> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total
       FROM telemetria_ux
       WHERE loja_id = ? AND criado_em >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
      [lojaId, dias],
    );
    return Number(rows[0]?.total ?? 0);
  },

  async telasMaisAcessadas(
    lojaId: number,
    dias = 30,
    limite = 8,
  ): Promise<Array<{ rota: string; modulo: string; total: number }>> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT rota, modulo, COUNT(*) as total
       FROM telemetria_ux
       WHERE loja_id = ?
         AND tipo = 'PAGINA_VISITADA'
         AND criado_em >= DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY rota, modulo
       ORDER BY total DESC
       LIMIT ?`,
      [lojaId, dias, limite],
    );
    return rows.map((r: RowDataPacket) => ({
      rota: String(r.rota),
      modulo: String(r.modulo),
      total: Number(r.total),
    }));
  },

  async acoesMaisUtilizadas(
    lojaId: number,
    dias = 30,
    limite = 8,
  ): Promise<Array<{ elemento: string; modulo: string; total: number }>> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT elemento, modulo, COUNT(*) as total
       FROM telemetria_ux
       WHERE loja_id = ?
         AND tipo IN ('ACAO_CLICADA', 'MODAL_ABERTO', 'RELATORIO_GERADO')
         AND elemento IS NOT NULL
         AND criado_em >= DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY elemento, modulo
       ORDER BY total DESC
       LIMIT ?`,
      [lojaId, dias, limite],
    );
    return rows.map((r: RowDataPacket) => ({
      elemento: String(r.elemento),
      modulo: String(r.modulo),
      total: Number(r.total),
    }));
  },

  async distribuicaoPorHora(
    lojaId: number,
    dias = 30,
  ): Promise<Array<{ hora: number; total: number }>> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT HOUR(criado_em) AS hora, COUNT(*) AS total
       FROM telemetria_ux
       WHERE loja_id = ?
         AND criado_em >= DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY HOUR(criado_em)
       ORDER BY hora ASC`,
      [lojaId, dias],
    );

    const mapa = new Map<number, number>();
    rows.forEach((r: RowDataPacket) => mapa.set(Number(r.hora), Number(r.total)));

    const resultado: Array<{ hora: number; total: number }> = [];
    for (let h = 0; h < 24; h++) {
      resultado.push({ hora: h, total: mapa.get(h) ?? 0 });
    }
    return resultado;
  },

  async tempoMedioPorModulo(
    lojaId: number,
    dias = 30,
  ): Promise<Array<{ modulo: string; tempoMedioSegundos: number }>> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT modulo, ROUND(AVG(duracao_ms) / 1000, 1) AS media_segundos
       FROM telemetria_ux
       WHERE loja_id = ?
         AND duracao_ms > 0
         AND criado_em >= DATE_SUB(NOW(), INTERVAL ? DAY)
       GROUP BY modulo
       ORDER BY media_segundos DESC`,
      [lojaId, dias],
    );
    return rows.map((r: RowDataPacket) => ({
      modulo: String(r.modulo),
      tempoMedioSegundos: Number(r.media_segundos ?? 0),
    }));
  },

  async exportarTodos(lojaId: number, dias = 30): Promise<EventoUXRow[]> {
    const [rows] = await pool.query<EventoUXRow[]>(
      `SELECT id, loja_id, usuario_id, tipo, modulo, rota, elemento, duracao_ms, metadados, criado_em
       FROM telemetria_ux
       WHERE loja_id = ?
         AND criado_em >= DATE_SUB(NOW(), INTERVAL ? DAY)
       ORDER BY id ASC`,
      [lojaId, dias],
    );
    return rows;
  },
};

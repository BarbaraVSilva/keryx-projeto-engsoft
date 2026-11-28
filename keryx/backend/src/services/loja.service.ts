import { lojaRepository } from '../repositories/loja.repository';
import { AppError } from '../utils/errors';

/**
 * Serviço de configuração dos parâmetros operacionais da loja (UC02).
 */
export const lojaService = {
  async obterPerfil(lojaId: number) {
    const loja = await lojaRepository.buscarPorId(lojaId);
    if (!loja) {
      throw new AppError('Loja não encontrada.', 404, 'LOJA_NOT_FOUND');
    }
    return loja;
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
  ) {
    const atualizada = await lojaRepository.atualizarParametros(lojaId, dados);
    if (!atualizada) {
      throw new AppError('Loja não encontrada.', 404, 'LOJA_NOT_FOUND');
    }
    return atualizada;
  },
};

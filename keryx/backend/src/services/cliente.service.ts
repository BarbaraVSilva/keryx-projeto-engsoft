import { clienteRepository } from '../repositories/cliente.repository';
import { encomendaRepository } from '../repositories/encomenda.repository';
import { AppError } from '../utils/errors';

/**
 * Serviço de gestão de clientes e histórico de compras (UC06).
 */
export const clienteService = {
  async listar(lojaId: number, busca?: string) {
    return clienteRepository.listarPorLoja(lojaId, busca);
  },

  async detalhar(id: number, lojaId: number) {
    const cliente = await clienteRepository.buscarPorId(id, lojaId);
    if (!cliente) {
      throw new AppError('Cliente não encontrado.', 404, 'CLIENTE_NOT_FOUND');
    }
    const encomendas = await encomendaRepository.listarPorLoja(lojaId, { clienteId: id });
    return { cliente, encomendas };
  },

  async criar(
    lojaId: number,
    dados: { nome: string; whatsapp: string; endereco?: string | null; observacoes?: string | null },
  ) {
    const duplicado = await clienteRepository.buscarPorWhatsapp(lojaId, dados.whatsapp);
    if (duplicado) {
      throw new AppError(
        'Já existe um cliente cadastrado com este WhatsApp.',
        409,
        'CLIENTE_DUPLICADO',
        { clienteExistenteId: duplicado.id },
      );
    }
    return clienteRepository.criar(lojaId, dados);
  },

  async atualizar(
    id: number,
    lojaId: number,
    dados: { nome: string; whatsapp: string; endereco?: string | null; observacoes?: string | null },
  ) {
    const atualizado = await clienteRepository.atualizar(id, lojaId, dados);
    if (!atualizado) {
      throw new AppError('Cliente não encontrado.', 404, 'CLIENTE_NOT_FOUND');
    }
    return atualizado;
  },
};

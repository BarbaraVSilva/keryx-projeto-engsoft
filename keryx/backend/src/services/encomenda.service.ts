import crypto from 'crypto';
import Decimal from 'decimal.js';
import { withTransaction } from '../config/db';
import { clienteRepository } from '../repositories/cliente.repository';
import { encomendaRepository, StatusEncomenda } from '../repositories/encomenda.repository';
import { financeiroRepository } from '../repositories/financeiro.repository';
import { lojaRepository } from '../repositories/loja.repository';
import { produtoRepository } from '../repositories/produto.repository';
import { calcularTotaisEncomenda } from '../utils/decimal';
import { AppError } from '../utils/errors';
import { gerarLinkWhatsApp } from '../utils/whatsapp';

/**
 * Serviço de encomendas, trava de capacidade da agenda e pagamentos (UC07, UC08, UC09, UC10).
 */
export const encomendaService = {
  async listar(
    lojaId: number,
    filtros?: { data?: string; status?: StatusEncomenda },
  ) {
    const encomendas = await encomendaRepository.listarPorLoja(lojaId, filtros);
    let capacidade = null;
    if (filtros?.data) {
      const loja = await lojaRepository.buscarPorId(lojaId);
      const ocupadas = await encomendaRepository.contarAtivasNaData(lojaId, filtros.data);
      capacidade = {
        data: filtros.data,
        ocupadas,
        limite: loja?.capacidade_diaria_padrao ?? 5,
      };
    }
    return { encomendas, capacidade };
  },

  async detalhar(id: number, lojaId: number) {
    const encomenda = await encomendaRepository.buscarPorId(id, lojaId);
    if (!encomenda) {
      throw new AppError('Encomenda não encontrada.', 404, 'ENCOMENDA_NOT_FOUND');
    }
    const itens = await encomendaRepository.listarItens(id);
    const loja = await lojaRepository.buscarPorId(lojaId);
    return { encomenda, itens, loja };
  },

  async verificarCapacidadeData(lojaId: number, dataISO: string) {
    const loja = await lojaRepository.buscarPorId(lojaId);
    if (!loja) throw new AppError('Loja não encontrada.', 404, 'LOJA_NOT_FOUND');
    const ocupadas = await encomendaRepository.contarAtivasNaData(lojaId, dataISO);
    return {
      ocupadas,
      limite: loja.capacidade_diaria_padrao,
      excedida: ocupadas >= loja.capacidade_diaria_padrao,
    };
  },

  async registrar(
    lojaId: number,
    dados: {
      cliente_id: number;
      data_entrega: string;
      status?: StatusEncomenda;
      valor_frete: number;
      valor_desconto: number;
      percentual_sinal?: number;
      confirmar_encaixe?: boolean;
      itens: Array<{
        produto_id: number;
        quantidade: number;
        preco_unitario?: number;
        observacao_personalizacao?: string;
      }>;
    },
  ) {
    const loja = await lojaRepository.buscarPorId(lojaId);
    if (!loja) throw new AppError('Loja não encontrada.', 404, 'LOJA_NOT_FOUND');

    const cliente = await clienteRepository.buscarPorId(dados.cliente_id, lojaId);
    if (!cliente) throw new AppError('Cliente não encontrado.', 404, 'CLIENTE_NOT_FOUND');

    const ocupadas = await encomendaRepository.contarAtivasNaData(lojaId, dados.data_entrega);
    if (ocupadas >= loja.capacidade_diaria_padrao && !dados.confirmar_encaixe) {
      throw new AppError(
        `Capacidade diária atingida (${ocupadas}/${loja.capacidade_diaria_padrao} vagas ocupadas nesta data).`,
        409,
        'CAPACIDADE_EXCEDIDA',
        { ocupadas, limite: loja.capacidade_diaria_padrao },
      );
    }

    const itensResolvidos = await Promise.all(
      dados.itens.map(async (item) => {
        const produto = await produtoRepository.buscarPorId(item.produto_id, lojaId);
        if (!produto) {
          throw new AppError(
            `Produto #${item.produto_id} não encontrado.`,
            404,
            'PRODUTO_NOT_FOUND',
          );
        }
        return {
          produtoId: produto.id,
          quantidade: item.quantidade,
          precoUnitario: item.preco_unitario ?? Number(produto.preco_venda),
          observacaoPersonalizacao: item.observacao_personalizacao,
        };
      }),
    );

    const totais = calcularTotaisEncomenda({
      itens: itensResolvidos,
      valorFrete: dados.valor_frete,
      valorDesconto: dados.valor_desconto,
      percentualSinal: dados.percentual_sinal ?? loja.percentual_sinal_padrao,
    });

    const codigoPublico = crypto.randomUUID();
    const encomendaId = await withTransaction((conn) =>
      encomendaRepository.inserirEmTransacao(conn, {
        lojaId,
        clienteId: cliente.id,
        codigoPublico,
        dataEntrega: dados.data_entrega.replace('T', ' ').slice(0, 19),
        status: dados.status ?? 'AGUARDANDO_SINAL',
        valorFrete: dados.valor_frete,
        valorDesconto: dados.valor_desconto,
        valorTotal: totais.valorTotal,
        valorSinal: totais.valorSinal,
        itens: itensResolvidos,
      }),
    );

    return this.detalhar(encomendaId, lojaId);
  },

  async atualizarStatus(id: number, lojaId: number, status: StatusEncomenda) {
    const encomenda = await encomendaRepository.buscarPorId(id, lojaId);
    if (!encomenda) {
      throw new AppError('Encomenda não encontrada.', 404, 'ENCOMENDA_NOT_FOUND');
    }
    await encomendaRepository.atualizarStatus(id, lojaId, status);
    return this.detalhar(id, lojaId);
  },

  async confirmarPagamento(id: number, lojaId: number, tipo: 'SINAL' | 'QUITACAO') {
    const encomenda = await encomendaRepository.buscarPorId(id, lojaId);
    if (!encomenda) {
      throw new AppError('Encomenda não encontrada.', 404, 'ENCOMENDA_NOT_FOUND');
    }
    if (encomenda.status === 'CANCELADO') {
      throw new AppError(
        'Não é possível confirmar pagamento de uma encomenda cancelada.',
        400,
        'ENCOMENDA_CANCELADA',
      );
    }

    const sinalJaPago = Boolean(encomenda.sinal_pago);
    const jaQuitado = Boolean(encomenda.quitado);

    if (tipo === 'SINAL' && sinalJaPago) {
      throw new AppError('O sinal desta encomenda já foi confirmado.', 400, 'SINAL_JA_PAGO');
    }
    if (tipo === 'QUITACAO' && jaQuitado) {
      throw new AppError('Esta encomenda já foi quitada.', 400, 'ENCOMENDA_JA_QUITADA');
    }

    const total = new Decimal(encomenda.valor_total);
    const sinal = new Decimal(encomenda.valor_sinal);
    const valorRecebido =
      tipo === 'SINAL'
        ? Number(sinal.toFixed(2))
        : Number((sinalJaPago ? total.minus(sinal) : total).toFixed(2));

    const novoSinalPago = tipo === 'SINAL' ? true : true;
    const novoQuitado = tipo === 'QUITACAO' ? true : false;
    const novoStatus: StatusEncomenda =
      tipo === 'SINAL' &&
      (encomenda.status === 'ORCAMENTO' || encomenda.status === 'AGUARDANDO_SINAL')
        ? 'CONFIRMADO'
        : encomenda.status;

    const hoje = new Date().toISOString().slice(0, 10);
    const descTipo = tipo === 'SINAL' ? 'Sinal' : 'Quitação';

    await withTransaction(async (conn) => {
      await encomendaRepository.atualizarPagamentoEmTransacao(conn, id, lojaId, {
        sinalPago: novoSinalPago,
        quitado: novoQuitado,
        status: novoStatus,
      });

      if (valorRecebido > 0) {
        await financeiroRepository.inserir(
          {
            lojaId,
            encomendaId: id,
            tipo: 'ENTRADA',
            categoria: 'Encomenda',
            descricao: `${descTipo} Pedido #${id} (${encomenda.cliente_nome ?? 'Cliente'})`,
            valor: valorRecebido,
            dataMovimento: hoje,
            origemAutomatica: true,
          },
          conn,
        );
      }
    });

    return this.detalhar(id, lojaId);
  },

  async gerarDadosWhatsApp(id: number, lojaId: number, frontendBaseUrl: string) {
    const { encomenda, loja } = await this.detalhar(id, lojaId);
    const dataFormatada = new Date(encomenda.data_entrega).toLocaleString('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
    const linkPublico = `${frontendBaseUrl.replace(/\/$/, '')}/pedido/${encomenda.codigo_publico}`;

    return gerarLinkWhatsApp({
      telefoneCliente: encomenda.cliente_whatsapp ?? '',
      nomeCliente: encomenda.cliente_nome ?? 'Cliente',
      nomeLoja: loja?.nome_fantasia ?? 'Keryx',
      dataEntregaFormatada: dataFormatada,
      valorTotal: Number(encomenda.valor_total),
      valorSinal: Number(encomenda.valor_sinal),
      sinalPago: Boolean(encomenda.sinal_pago),
      chavePix: loja?.chave_pix ?? '',
      linkPublico,
    });
  },

  async consultarPublico(codigoPublico: string) {
    const pedido = await encomendaRepository.buscarPublicoPorCodigo(codigoPublico);
    if (!pedido) {
      throw new AppError('Pedido não localizado.', 404, 'PEDIDO_NOT_FOUND');
    }
    const itens = await encomendaRepository.listarItens(pedido.id);

    return {
      codigo_publico: pedido.codigo_publico,
      nome_loja: pedido.nome_loja,
      whatsapp_loja: pedido.whatsapp_loja,
      chave_pix: pedido.chave_pix,
      cliente_nome: pedido.cliente_primeiro_nome,
      data_entrega: pedido.data_entrega,
      status: pedido.status,
      valor_frete: Number(pedido.valor_frete),
      valor_desconto: Number(pedido.valor_desconto),
      valor_total: Number(pedido.valor_total),
      valor_sinal: Number(pedido.valor_sinal),
      sinal_pago: Boolean(pedido.sinal_pago),
      quitado: Boolean(pedido.quitado),
      itens: itens.map((item) => ({
        produto_nome: item.produto_nome,
        quantidade: Number(item.quantidade),
        preco_unitario: Number(item.preco_unitario),
        observacao_personalizacao: item.observacao_personalizacao,
      })),
    };
  },
};

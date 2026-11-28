import bcrypt from 'bcryptjs';
import { pool, withTransaction } from '../config/db';
import { lojaRepository } from '../repositories/loja.repository';
import { precificacaoService } from '../services/precificacao.service';
import { clienteService } from '../services/cliente.service';
import { encomendaService } from '../services/encomenda.service';

async function runSeed() {
  const existente = await lojaRepository.buscarUsuarioPorEmail('camila@doces.com');
  if (existente) {
    console.log('Seed já aplicado anteriormente (camila@doces.com já existe).');
    await pool.end();
    return;
  }

  const senhaHash = await bcrypt.hash('demo1234', 10);
  const { lojaId } = await withTransaction((conn) =>
    lojaRepository.criarLojaEUsuario(conn, {
      nomeFantasia: 'Ateliê Doce Camila',
      nomeResponsavel: 'Camila Souza',
      email: 'camila@doces.com',
      senhaHash,
      whatsapp: '11999990000',
    }),
  );

  await lojaRepository.atualizarParametros(lojaId, {
    nome_fantasia: 'Ateliê Doce Camila',
    whatsapp: '11999990000',
    chave_pix: 'camila@doces.com',
    percentual_sinal_padrao: 50,
    capacidade_diaria_padrao: 5,
  });

  const leiteCond = await precificacaoService.criarInsumo(lojaId, {
    nome: 'Leite Condensado Integral 395g',
    categoria: 'Ingrediente',
    unidade_compra: 'g',
    quantidade_embalagem: 395,
    preco_pago: 6.49,
  });

  const chocBranco = await precificacaoService.criarInsumo(lojaId, {
    nome: 'Chocolate Nobre Branco 1kg',
    categoria: 'Ingrediente',
    unidade_compra: 'kg',
    quantidade_embalagem: 1,
    preco_pago: 54.9,
  });

  const caixaBolo = await precificacaoService.criarInsumo(lojaId, {
    nome: 'Caixa Bolo Decorado 25cm',
    categoria: 'Embalagem',
    unidade_compra: 'un',
    quantidade_embalagem: 10,
    preco_pago: 38.0,
  });

  const bolo = await precificacaoService.criarProduto(lojaId, {
    nome: 'Bolo Vulcão de Ninho (1,5kg)',
    categoria: 'Bolos',
    descricao: 'Massa fofinha com cobertura cremosa de leite Ninho',
    preco_venda: 85.0,
    prazo_minimo_dias: 2,
    ativo: true,
  });

  await precificacaoService.salvarFichaTecnica(bolo.id, lojaId, {
    rendimento: 1,
    custo_indireto_pct: 15,
    margem_desejada_pct: 45,
    preco_venda_final: 85.0,
    itens: [
      { insumo_id: leiteCond.id, quantidade_usada_base: 790 },
      { insumo_id: chocBranco.id, quantidade_usada_base: 200 },
      { insumo_id: caixaBolo.id, quantidade_usada_base: 1 },
    ],
  });

  const cliente = await clienteService.criar(lojaId, {
    nome: 'Rafael Mendes',
    whatsapp: '11988881111',
    endereco: 'Rua Goiás, 420 - São Caetano do Sul',
    observacoes: 'Prefere pouco açúcar na cobertura',
  });

  const amanha = new Date(Date.now() + 86400000).toISOString().slice(0, 10) + 'T14:00:00';
  await encomendaService.registrar(lojaId, {
    cliente_id: cliente.id,
    data_entrega: amanha,
    valor_frete: 10,
    valor_desconto: 0,
    itens: [
      {
        produto_id: bolo.id,
        quantidade: 1,
        observacao_personalizacao: 'Topo parabéns azul',
      },
    ],
  });

  console.log('Seed concluído com sucesso! Login: camila@doces.com / demo1234');
  await pool.end();
}

runSeed().catch((err) => {
  console.error('Erro no seed:', err);
  process.exit(1);
});

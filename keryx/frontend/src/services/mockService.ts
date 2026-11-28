import {
  Loja,
  Usuario,
  Encomenda,
  Produto,
  Cliente,
  Insumo,
  FichaTecnica,
  FichaItem,
  MovimentacaoFinanceira,
} from '../types';
import { MetricasUXResumo } from './telemetry';

export const mockLoja: Loja = {
  id: 1,
  nome_fantasia: 'Ateliê Doce Camila',
  whatsapp: '11999990000',
  chave_pix: 'camila@doces.com',
  percentual_sinal_padrao: 50,
  capacidade_diaria_padrao: 5,
};

export const mockUsuario: Usuario = {
  id: 1,
  lojaId: 1,
  nome: 'Camila Souza',
  email: 'camila@doces.com',
};

function carregarOuSalvar<T>(key: string, valorInicial: T): T {
  const salvo = localStorage.getItem(key);
  if (salvo) {
    try {
      return JSON.parse(salvo);
    } catch {
      // fallback
    }
  }
  localStorage.setItem(key, JSON.stringify(valorInicial));
  return valorInicial;
}

const DADOS_INICIAIS_INSUMOS: Insumo[] = [
  {
    id: 1,
    loja_id: 1,
    nome: 'Leite Condensado Integral 395g',
    categoria: 'Ingrediente',
    unidade_compra: 'g',
    quantidade_embalagem: 395,
    preco_pago: 6.49,
    custo_unidade_base: 0.0164,
    atualizado_em: '2026-11-15T12:00:00Z',
  },
  {
    id: 2,
    loja_id: 1,
    nome: 'Chocolate Nobre Branco 1kg',
    categoria: 'Ingrediente',
    unidade_compra: 'kg',
    quantidade_embalagem: 1,
    preco_pago: 54.9,
    custo_unidade_base: 0.0549,
    atualizado_em: '2026-11-15T12:00:00Z',
  },
  {
    id: 3,
    loja_id: 1,
    nome: 'Cacau em Pó 100% 500g',
    categoria: 'Ingrediente',
    unidade_compra: 'g',
    quantidade_embalagem: 500,
    preco_pago: 28.5,
    custo_unidade_base: 0.057,
    atualizado_em: '2026-11-15T12:00:00Z',
  },
  {
    id: 4,
    loja_id: 1,
    nome: 'Farinha de Trigo Premium 1kg',
    categoria: 'Ingrediente',
    unidade_compra: 'kg',
    quantidade_embalagem: 1,
    preco_pago: 5.8,
    custo_unidade_base: 0.0058,
    atualizado_em: '2026-11-15T12:00:00Z',
  },
  {
    id: 5,
    loja_id: 1,
    nome: 'Caixa Bolo Decorado 25cm',
    categoria: 'Embalagem',
    unidade_compra: 'un',
    quantidade_embalagem: 10,
    preco_pago: 38.0,
    custo_unidade_base: 3.8,
    atualizado_em: '2026-11-15T12:00:00Z',
  },
];

const DADOS_INICIAIS_PRODUTOS: Produto[] = [
  {
    id: 1,
    loja_id: 1,
    nome: 'Bolo Vulcão de Ninho (1,5kg)',
    categoria: 'Bolos',
    descricao: 'Massa fofa de baunilha com cobertura generosa de brigadeiro de Leite Ninho artesanal.',
    preco_venda: 95.0,
    prazo_minimo_dias: 2,
    ativo: true,
    ficha_id: 1,
    custo_unitario: 38.4,
    preco_sugerido: 87.27,
    margem_desejada_pct: 45,
    alerta_margem: false,
  },
  {
    id: 2,
    loja_id: 1,
    nome: 'Cento de Brigadeiro Gourmet Belga',
    categoria: 'Doces',
    descricao: 'Brigadeiros enrolados no granulado Callebaut 100% puro cacau.',
    preco_venda: 180.0,
    prazo_minimo_dias: 3,
    ativo: true,
    ficha_id: 2,
    custo_unitario: 62.5,
    preco_sugerido: 175.0,
    margem_desejada_pct: 50,
    alerta_margem: false,
  },
];

const DADOS_INICIAIS_CLIENTES: Cliente[] = [
  {
    id: 1,
    loja_id: 1,
    nome: 'Mariana Lima',
    whatsapp: '11988887777',
    endereco: 'Rua das Flores, 120 - Apto 42',
    observacoes: 'Prefere entrega no início da tarde. Sem nozes.',
    total_pedidos: 2,
    total_comprado: 280.0,
  },
  {
    id: 2,
    loja_id: 1,
    nome: 'Carlos Eduardo Mendes',
    whatsapp: '11977776666',
    endereco: 'Av. Paulista, 1000 - Bela Vista',
    observacoes: 'Cliente corporativo para café da tarde.',
    total_pedidos: 1,
    total_comprado: 170.0,
  },
  {
    id: 3,
    loja_id: 1,
    nome: 'Fernanda Rocha',
    whatsapp: '11966665555',
    endereco: 'Rua Bela Cintra, 450',
    observacoes: 'Aniversário infantil.',
    total_pedidos: 1,
    total_comprado: 200.0,
  },
];

const DADOS_INICIAIS_ENCOMENDAS: Encomenda[] = [
  {
    id: 1,
    loja_id: 1,
    cliente_id: 1,
    cliente_nome: 'Mariana Lima',
    cliente_whatsapp: '11988887777',
    codigo_publico: 'demo-pedido-001',
    data_entrega: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
    status: 'CONFIRMADO',
    valor_frete: 15.0,
    valor_desconto: 0.0,
    valor_total: 110.0,
    valor_sinal: 55.0,
    sinal_pago: true,
    quitado: false,
    criado_em: new Date().toISOString(),
  },
  {
    id: 2,
    loja_id: 1,
    cliente_id: 2,
    cliente_nome: 'Carlos Eduardo Mendes',
    cliente_whatsapp: '11977776666',
    codigo_publico: 'demo-pedido-002',
    data_entrega: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    status: 'EM_PRODUCAO',
    valor_frete: 0.0,
    valor_desconto: 10.0,
    valor_total: 170.0,
    valor_sinal: 85.0,
    sinal_pago: true,
    quitado: true,
    criado_em: new Date().toISOString(),
  },
  {
    id: 3,
    loja_id: 1,
    cliente_id: 3,
    cliente_nome: 'Fernanda Rocha',
    cliente_whatsapp: '11966665555',
    codigo_publico: 'demo-pedido-003',
    data_entrega: new Date(Date.now() + 72 * 3600 * 1000).toISOString(),
    status: 'AGUARDANDO_SINAL',
    valor_frete: 20.0,
    valor_desconto: 0.0,
    valor_total: 200.0,
    valor_sinal: 100.0,
    sinal_pago: false,
    quitado: false,
    criado_em: new Date().toISOString(),
  },
];

const DADOS_INICIAIS_MOVIMENTACOES: MovimentacaoFinanceira[] = [
  {
    id: 1,
    loja_id: 1,
    encomenda_id: 1,
    tipo: 'ENTRADA',
    categoria: 'Sinal Encomenda',
    descricao: 'Sinal 50% - Mariana Lima (Pedido #001)',
    valor: 55.0,
    data_movimento: new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10),
    origem_automatica: true,
  },
  {
    id: 2,
    loja_id: 1,
    encomenda_id: 2,
    tipo: 'ENTRADA',
    categoria: 'Quitação Encomenda',
    descricao: 'Quitação Total - Carlos Mendes (Pedido #002)',
    valor: 170.0,
    data_movimento: new Date(Date.now() - 1 * 86400000).toISOString().slice(0, 10),
    origem_automatica: true,
  },
  {
    id: 3,
    loja_id: 1,
    encomenda_id: null,
    tipo: 'SAIDA',
    categoria: 'Compra de Insumos',
    descricao: 'Compra Chocolate Nobre e Farinha',
    valor: 85.0,
    data_movimento: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
    origem_automatica: false,
  },
  {
    id: 4,
    loja_id: 1,
    encomenda_id: null,
    tipo: 'SAIDA',
    categoria: 'Embalagem',
    descricao: 'Lote de Caixas 25cm para Bolo',
    valor: 38.0,
    data_movimento: new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10),
    origem_automatica: false,
  },
];

export class MockService {
  static getInsumos(): Insumo[] {
    return carregarOuSalvar('keryx_mock_insumos', DADOS_INICIAIS_INSUMOS);
  }

  static getProdutos(): Produto[] {
    return carregarOuSalvar('keryx_mock_produtos', DADOS_INICIAIS_PRODUTOS);
  }

  static getClientes(): Cliente[] {
    return carregarOuSalvar('keryx_mock_clientes', DADOS_INICIAIS_CLIENTES);
  }

  static getEncomendas(): Encomenda[] {
    return carregarOuSalvar('keryx_mock_encomendas', DADOS_INICIAIS_ENCOMENDAS);
  }

  static getMovimentacoes(): MovimentacaoFinanceira[] {
    return carregarOuSalvar('keryx_mock_movimentacoes', DADOS_INICIAIS_MOVIMENTACOES);
  }

  static getLoja(): Loja {
    return carregarOuSalvar('keryx_mock_loja', mockLoja);
  }

  static getDashboard() {
    const encs = this.getEncomendas();
    const prods = this.getProdutos();
    const movs = this.getMovimentacoes();

    const entradas = movs
      .filter((m) => m.tipo === 'ENTRADA')
      .reduce((sum, m) => sum + Number(m.valor), 0);
    const saidas = movs
      .filter((m) => m.tipo === 'SAIDA')
      .reduce((sum, m) => sum + Number(m.valor), 0);
    const aReceber = encs
      .filter((e) => !e.quitado && e.status !== 'CANCELADO')
      .reduce((sum, e) => sum + (e.sinal_pago ? Number(e.valor_total) - Number(e.valor_sinal) : Number(e.valor_total)), 0);

    return {
      resumo: {
        entradas,
        saidas,
        lucroLiquido: entradas - saidas,
        aReceber,
      },
      proximasEntregas: encs.filter((e) => e.status !== 'ENTREGUE' && e.status !== 'CANCELADO'),
      pendentesSinal: encs.filter((e) => e.status === 'AGUARDANDO_SINAL' && !e.sinal_pago),
      alertasMargem: prods.filter((p) => p.alerta_margem),
    };
  }

  static handle(url: string, method: string, data?: any): { status: number; data: any } {
    // Normaliza url removendo protocolo, host, query string e prefixo /api
    const path = url.split('?')[0].replace(/^[a-z]+:\/\/[^/]+/i, '').replace(/^\/api/, '');
    const m = method.toUpperCase();

    // 1. Auth
    if (path.startsWith('/auth/login') || path.startsWith('/auth/register')) {
      return {
        status: 200,
        data: {
          token: 'demo-jwt-token-ghpages',
          usuario: mockUsuario,
          loja: this.getLoja(),
        },
      };
    }

    // 2. Loja / Configurações
    if (path === '/loja' || path.startsWith('/loja/parametros')) {
      if (m === 'PUT') {
        const loja = { ...this.getLoja(), ...data };
        localStorage.setItem('keryx_mock_loja', JSON.stringify(loja));
        return { status: 200, data: loja };
      }
      return { status: 200, data: this.getLoja() };
    }

    // 3. Dashboard
    if (path === '/financeiro/dashboard' || path === '/dashboard') {
      return { status: 200, data: this.getDashboard() };
    }

    // 4. Capacidade diária
    if (path === '/encomendas/capacidade' || path.startsWith('/dashboard/capacidade')) {
      const encs = this.getEncomendas();
      const hoje = new Date().toISOString().slice(0, 10);
      const ocupadas = encs.filter((e) => e.data_entrega.startsWith(hoje)).length;
      const limite = this.getLoja().capacidade_diaria_padrao;
      return {
        status: 200,
        data: {
          ocupadas,
          limite,
          excedida: ocupadas >= limite,
        },
      };
    }

    // 5. Encomendas
    if (path.match(/^\/encomendas\/\d+\/confirmar-sinal$/)) {
      const id = parseInt(path.split('/')[2]);
      const encs = this.getEncomendas();
      const enc = encs.find((e) => e.id === id);
      if (enc) {
        enc.sinal_pago = true;
        enc.status = 'CONFIRMADO';
        localStorage.setItem('keryx_mock_encomendas', JSON.stringify(encs));
      }
      return { status: 200, data: { ok: true, encomenda: enc } };
    }

    if (path.match(/^\/encomendas\/\d+\/quitar$/)) {
      const id = parseInt(path.split('/')[2]);
      const encs = this.getEncomendas();
      const enc = encs.find((e) => e.id === id);
      if (enc) {
        enc.quitado = true;
        localStorage.setItem('keryx_mock_encomendas', JSON.stringify(encs));
      }
      return { status: 200, data: { ok: true, encomenda: enc } };
    }

    if (path.match(/^\/encomendas\/\d+\/status$/)) {
      const id = parseInt(path.split('/')[2]);
      const encs = this.getEncomendas();
      const enc = encs.find((e) => e.id === id);
      if (enc && data?.status) {
        enc.status = data.status;
        localStorage.setItem('keryx_mock_encomendas', JSON.stringify(encs));
      }
      return { status: 200, data: { ok: true, encomenda: enc } };
    }

    if (path.match(/^\/encomendas\/\d+$/)) {
      const id = parseInt(path.split('/')[2]);
      const enc = this.getEncomendas().find((e) => e.id === id) || this.getEncomendas()[0];
      return {
        status: 200,
        data: {
          encomenda: enc,
          itens: [
            {
              id: 1,
              encomenda_id: enc.id,
              produto_id: 1,
              produto_nome: 'Bolo Vulcão de Ninho (1,5kg)',
              quantidade: 1,
              preco_unitario: 95.0,
              observacao_personalizacao: 'Plaquinha personalizada com chocolate nobre',
            },
          ],
          loja: this.getLoja(),
        },
      };
    }

    if (path === '/encomendas') {
      if (m === 'POST') {
        const encs = this.getEncomendas();
        const nova: Encomenda = {
          id: encs.length + 1,
          loja_id: 1,
          cliente_id: data.cliente_id || 1,
          cliente_nome: 'Mariana Lima',
          cliente_whatsapp: '11988887777',
          codigo_publico: 'demo-' + Date.now(),
          data_entrega: data.data_entrega || new Date().toISOString(),
          status: data.status || 'ORCAMENTO',
          valor_frete: Number(data.valor_frete) || 0,
          valor_desconto: Number(data.valor_desconto) || 0,
          valor_total: 120.0,
          valor_sinal: 60.0,
          sinal_pago: false,
          quitado: false,
          criado_em: new Date().toISOString(),
        };
        encs.unshift(nova);
        localStorage.setItem('keryx_mock_encomendas', JSON.stringify(encs));
        return { status: 201, data: nova };
      }
      return {
        status: 200,
        data: {
          encomendas: this.getEncomendas(),
          capacidade: {
            data: new Date().toISOString().slice(0, 10),
            ocupadas: 2,
            limite: this.getLoja().capacidade_diaria_padrao,
          },
        },
      };
    }

    // 6. Produtos e Ficha Técnica
    if (path.match(/^\/produtos\/\d+\/ficha(-tecnica)?$/)) {
      const prodId = parseInt(path.split('/')[2]);
      const prod = this.getProdutos().find((p) => p.id === prodId) || this.getProdutos()[0];
      const ficha: FichaTecnica = {
        id: 1,
        produto_id: prod.id,
        rendimento: 1,
        custo_indireto_pct: 12,
        margem_desejada_pct: 45,
        custo_total: 38.4,
        custo_unitario: 38.4,
        preco_sugerido: 87.27,
      };
      const itens: FichaItem[] = [
        {
          id: 1,
          ficha_tecnica_id: 1,
          insumo_id: 1,
          insumo_nome: 'Leite Condensado Integral 395g',
          unidade_compra: 'g',
          custo_unidade_base: 0.0164,
          quantidade_usada_base: 790,
          subtotal_custo: 12.98,
        },
        {
          id: 2,
          ficha_tecnica_id: 1,
          insumo_id: 2,
          insumo_nome: 'Chocolate Nobre Branco 1kg',
          unidade_compra: 'kg',
          custo_unidade_base: 0.0549,
          quantidade_usada_base: 300,
          subtotal_custo: 16.47,
        },
        {
          id: 3,
          ficha_tecnica_id: 1,
          insumo_id: 5,
          insumo_nome: 'Caixa Bolo Decorado 25cm',
          unidade_compra: 'un',
          custo_unidade_base: 3.8,
          quantidade_usada_base: 1,
          subtotal_custo: 3.8,
        },
      ];
      if (m === 'PUT') {
        return { status: 200, data: { produto: prod, ficha, itens } };
      }
      return { status: 200, data: { produto: prod, ficha, itens } };
    }

    if (path === '/produtos') {
      if (m === 'POST') {
        const prods = this.getProdutos();
        const novo: Produto = {
          id: prods.length + 1,
          loja_id: 1,
          nome: data.nome,
          categoria: data.categoria || 'Geral',
          descricao: data.descricao || '',
          preco_venda: Number(data.preco_venda) || 0,
          prazo_minimo_dias: Number(data.prazo_minimo_dias) || 1,
          ativo: true,
          ficha_id: null,
          custo_unitario: null,
          preco_sugerido: null,
          margem_desejada_pct: null,
        };
        prods.unshift(novo);
        localStorage.setItem('keryx_mock_produtos', JSON.stringify(prods));
        return { status: 201, data: novo };
      }
      return { status: 200, data: this.getProdutos() };
    }

    if (path.match(/^\/produtos\/\d+$/) && m === 'PUT') {
      const id = parseInt(path.split('/')[2]);
      const prods = this.getProdutos();
      const p = prods.find((item) => item.id === id);
      if (p) {
        Object.assign(p, data);
        localStorage.setItem('keryx_mock_produtos', JSON.stringify(prods));
        return { status: 200, data: p };
      }
    }

    // 7. Insumos
    if (path === '/insumos') {
      if (m === 'POST') {
        const insumos = this.getInsumos();
        const novo: Insumo = {
          id: insumos.length + 1,
          loja_id: 1,
          nome: data.nome,
          categoria: data.categoria || 'Ingrediente',
          unidade_compra: data.unidade_compra,
          quantidade_embalagem: Number(data.quantidade_embalagem),
          preco_pago: Number(data.preco_pago),
          custo_unidade_base: Number(data.preco_pago) / Number(data.quantidade_embalagem),
          atualizado_em: new Date().toISOString(),
        };
        insumos.unshift(novo);
        localStorage.setItem('keryx_mock_insumos', JSON.stringify(insumos));
        return { status: 201, data: novo };
      }
      return { status: 200, data: this.getInsumos() };
    }

    if (path.match(/^\/insumos\/\d+$/) && m === 'PUT') {
      const id = parseInt(path.split('/')[2]);
      const insumos = this.getInsumos();
      const ins = insumos.find((item) => item.id === id);
      if (ins) {
        Object.assign(ins, data);
        localStorage.setItem('keryx_mock_insumos', JSON.stringify(insumos));
        return { status: 200, data: ins };
      }
    }

    // 8. Clientes
    if (path === '/clientes') {
      if (m === 'POST') {
        const clientes = this.getClientes();
        const novo: Cliente = {
          id: clientes.length + 1,
          loja_id: 1,
          nome: data.nome,
          whatsapp: data.whatsapp || '',
          endereco: data.endereco || '',
          observacoes: data.observacoes || '',
          total_pedidos: 0,
          total_comprado: 0,
        };
        clientes.unshift(novo);
        localStorage.setItem('keryx_mock_clientes', JSON.stringify(clientes));
        return { status: 201, data: novo };
      }
      return { status: 200, data: this.getClientes() };
    }

    if (path.match(/^\/clientes\/\d+\/historico$/)) {
      const id = parseInt(path.split('/')[2]);
      const cliente = this.getClientes().find((c) => c.id === id) || this.getClientes()[0];
      const encomendas = this.getEncomendas().filter((e) => e.cliente_id === id);
      return { status: 200, data: { cliente, encomendas } };
    }

    // 9. Financeiro (Movimentações)
    if (path === '/financeiro/movimentacoes') {
      if (m === 'POST') {
        const movs = this.getMovimentacoes();
        const nova: MovimentacaoFinanceira = {
          id: movs.length + 1,
          loja_id: 1,
          encomenda_id: null,
          tipo: data.tipo,
          categoria: data.categoria,
          descricao: data.descricao,
          valor: Number(data.valor),
          data_movimento: data.data_movimento || new Date().toISOString().slice(0, 10),
          origem_automatica: false,
        };
        movs.unshift(nova);
        localStorage.setItem('keryx_mock_movimentacoes', JSON.stringify(movs));
        return { status: 201, data: nova };
      }
      return { status: 200, data: this.getMovimentacoes() };
    }

    // 10. Link Público de Pedido
    if (path.startsWith('/publico/pedidos/')) {
      const codigo = path.split('/').pop() || '';
      const enc = this.getEncomendas().find((e) => e.codigo_publico === codigo) || this.getEncomendas()[0];
      return {
        status: 200,
        data: {
          codigo_publico: enc.codigo_publico,
          nome_loja: 'Ateliê Doce Camila',
          whatsapp_loja: '11999990000',
          chave_pix: 'camila@doces.com',
          cliente_nome: enc.cliente_nome || 'Mariana Lima',
          data_entrega: enc.data_entrega,
          status: enc.status,
          valor_total: enc.valor_total,
          valor_sinal: enc.valor_sinal,
          sinal_pago: enc.sinal_pago,
          quitado: enc.quitado,
          itens: [
            {
              produto_nome: 'Bolo Vulcão de Ninho (1,5kg)',
              quantidade: 1,
              preco_unitario: 95.0,
              observacao_personalizacao: 'Plaquinha personalizada com chocolate nobre',
            },
          ],
        },
      };
    }

    // 11. Telemetria
    if (path.startsWith('/telemetria/evento')) {
      return { status: 200, data: { success: true } };
    }

    if (path.startsWith('/telemetria/metricas')) {
      const resumo: MetricasUXResumo = {
        periodoDias: 30,
        totalEventos: 148,
        totalPageViews: 92,
        totalAcoes: 56,
        razaoInteracaoPorTela: 0.61,
        telasMaisAcessadas: [
          { rota: '/encomendas', modulo: 'Encomendas', total: 42, percentual: 45.6 },
          { rota: '/produtos', modulo: 'Produtos', total: 26, percentual: 28.3 },
          { rota: '/', modulo: 'Dashboard', total: 15, percentual: 16.3 },
          { rota: '/financeiro', modulo: 'Financeiro', total: 9, percentual: 9.8 },
        ],
        acoesMaisUtilizadas: [
          { elemento: 'btn_confirmar_sinal', modulo: 'Encomendas', total: 18, percentual: 32.1 },
          { elemento: 'btn_nova_encomenda', modulo: 'Encomendas', total: 14, percentual: 25.0 },
          { elemento: 'btn_salvar_ficha', modulo: 'FichaTecnica', total: 12, percentual: 21.4 },
        ],
        horarioPico: { hora: 14, total: 32 },
        distribuicaoHoraria: [
          { hora: 9, total: 8 },
          { hora: 10, total: 14 },
          { hora: 11, total: 20 },
          { hora: 14, total: 32 },
          { hora: 15, total: 24 },
          { hora: 16, total: 18 },
        ],
        tempoMedioPorModulo: [
          { modulo: 'FichaTecnica', tempoMedioSegundos: 145 },
          { modulo: 'Encomendas', tempoMedioSegundos: 88 },
          { modulo: 'Dashboard', tempoMedioSegundos: 35 },
        ],
        ultimosEventos: [
          {
            id: 1,
            tipo: 'PAGINA_VISITADA',
            modulo: 'Encomendas',
            rota: '/encomendas',
            elemento: null,
            duracao_ms: 120,
            criado_em: new Date(Date.now() - 5 * 60000).toISOString(),
          },
          {
            id: 2,
            tipo: 'ACAO_CLICADA',
            modulo: 'Encomendas',
            rota: '/encomendas',
            elemento: 'btn_confirmar_sinal',
            duracao_ms: 45,
            criado_em: new Date(Date.now() - 12 * 60000).toISOString(),
          },
          {
            id: 3,
            tipo: 'PAGINA_VISITADA',
            modulo: 'FichaTecnica',
            rota: '/produtos/1/ficha',
            elemento: null,
            duracao_ms: 80,
            criado_em: new Date(Date.now() - 25 * 60000).toISOString(),
          },
        ],
      };
      return { status: 200, data: resumo };
    }

    return { status: 200, data: {} };
  }
}

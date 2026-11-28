import { Loja, Usuario, Encomenda, Produto, Cliente, Insumo } from '../types';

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
  },
  {
    id: 2,
    loja_id: 1,
    nome: 'Carlos Eduardo Mendes',
    whatsapp: '11977776666',
    endereco: 'Av. Paulista, 1000 - Bela Vista',
    observacoes: 'Cliente corporativo para café da tarde.',
  },
  {
    id: 3,
    loja_id: 1,
    nome: 'Fernanda Rocha',
    whatsapp: '11966665555',
    endereco: 'Rua Bela Cintra, 450',
    observacoes: 'Aniversário infantil.',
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

  static getLoja(): Loja {
    return carregarOuSalvar('keryx_mock_loja', mockLoja);
  }

  static getDashboard() {
    const encs = this.getEncomendas();
    return {
      resumo: {
        entradas: 1850.0,
        saidas: 420.0,
        lucroLiquido: 1430.0,
        aReceber: 380.0,
      },
      proximasEntregas: encs.slice(0, 5),
      pendentesSinal: encs.filter((e) => !e.sinal_pago),
      alertasMargem: [],
    };
  }

  static handle(url: string, method: string, data?: any): { status: number; data: any } {
    const cleanUrl = url.replace(/^[a-z]+:\/\/[^/]+/i, '').replace(/^\/api/, '');

    // Auth
    if (cleanUrl.startsWith('/auth/login') || cleanUrl.startsWith('/auth/register')) {
      return {
        status: 200,
        data: {
          token: 'demo-jwt-token-ghpages',
          usuario: mockUsuario,
          loja: this.getLoja(),
        },
      };
    }

    // Dashboard
    if (cleanUrl.startsWith('/dashboard/capacidade')) {
      return { status: 200, data: { data: new Date().toISOString().slice(0, 10), ocupadas: 2, limite: 5 } };
    }
    if (cleanUrl.startsWith('/dashboard')) {
      return { status: 200, data: this.getDashboard() };
    }

    // Encomendas
    if (cleanUrl.startsWith('/encomendas/publico/')) {
      const codigo = cleanUrl.split('/').pop() || '';
      const enc = this.getEncomendas().find((e) => e.codigo_publico === codigo) || this.getEncomendas()[0];
      return {
        status: 200,
        data: {
          encomenda: enc,
          loja: {
            nome_fantasia: 'Ateliê Doce Camila',
            whatsapp: '11999990000',
            chave_pix: 'camila@doces.com',
          },
          itens: [
            {
              id: 1,
              produto_nome: 'Bolo Vulcão de Ninho (1,5kg)',
              quantidade: 1,
              preco_unitario: 95.0,
              observacao_personalizacao: 'Plaquinha personalizada',
            },
          ],
        },
      };
    }

    if (cleanUrl.match(/^\/encomendas\/\d+$/) && method.toUpperCase() === 'GET') {
      const id = parseInt(cleanUrl.split('/')[2]);
      const enc = this.getEncomendas().find((e) => e.id === id) || this.getEncomendas()[0];
      return {
        status: 200,
        data: {
          ...enc,
          itens: [
            {
              id: 1,
              produto_id: 1,
              nome_produto: 'Bolo Vulcão de Ninho (1,5kg)',
              quantidade: 1,
              preco_unitario: 95.0,
              observacao_personalizacao: 'Plaquinha personalizada',
            },
          ],
        },
      };
    }

    if (cleanUrl.startsWith('/encomendas')) {
      if (method.toUpperCase() === 'POST') {
        const encs = this.getEncomendas();
        const nova: Encomenda = {
          id: encs.length + 1,
          loja_id: 1,
          cliente_id: data.cliente_id || 1,
          cliente_nome: 'Mariana Lima',
          cliente_whatsapp: '11988887777',
          codigo_publico: 'demo-' + Date.now(),
          data_entrega: data.data_entrega || new Date().toISOString(),
          status: 'ORCAMENTO',
          valor_frete: Number(data.valor_frete) || 0,
          valor_desconto: Number(data.valor_desconto) || 0,
          valor_total: 100.0,
          valor_sinal: 50.0,
          sinal_pago: false,
          quitado: false,
          criado_em: new Date().toISOString(),
        };
        encs.unshift(nova);
        localStorage.setItem('keryx_mock_encomendas', JSON.stringify(encs));
        return { status: 201, data: nova };
      }
      return { status: 200, data: this.getEncomendas() };
    }

    // Insumos
    if (cleanUrl.startsWith('/insumos')) {
      if (method.toUpperCase() === 'POST') {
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

    // Produtos
    if (cleanUrl.match(/^\/produtos\/\d+\/ficha$/)) {
      const prodId = parseInt(cleanUrl.split('/')[2]);
      const prod = this.getProdutos().find((p) => p.id === prodId) || this.getProdutos()[0];
      return {
        status: 200,
        data: {
          produto: prod,
          fichaTecnica: {
            id: 1,
            produto_id: prod.id,
            rendimento: 1,
            custo_indireto_pct: 12,
            margem_desejada_pct: 45,
            custo_total: 38.4,
            custo_unitario: 38.4,
            preco_sugerido: 87.27,
            itens: [
              {
                id: 1,
                insumo_id: 1,
                nome_insumo: 'Leite Condensado Integral 395g',
                unidade_compra: 'g',
                quantidade_usada_base: 790,
                subtotal_custo: 12.98,
              },
              {
                id: 2,
                insumo_id: 2,
                nome_insumo: 'Chocolate Nobre Branco 1kg',
                unidade_compra: 'kg',
                quantidade_usada_base: 300,
                subtotal_custo: 16.47,
              },
            ],
          },
        },
      };
    }

    if (cleanUrl.startsWith('/produtos')) {
      if (method.toUpperCase() === 'POST') {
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

    // Clientes
    if (cleanUrl.startsWith('/clientes')) {
      if (method.toUpperCase() === 'POST') {
        const clientes = this.getClientes();
        const novo: Cliente = {
          id: clientes.length + 1,
          loja_id: 1,
          nome: data.nome,
          whatsapp: data.whatsapp || '',
          endereco: data.endereco || '',
          observacoes: data.observacoes || '',
        };
        clientes.unshift(novo);
        localStorage.setItem('keryx_mock_clientes', JSON.stringify(clientes));
        return { status: 201, data: novo };
      }
      return { status: 200, data: this.getClientes() };
    }

    // Financeiro
    if (cleanUrl.startsWith('/financeiro/fluxo')) {
      return {
        status: 200,
        data: {
          resumo: {
            totalEntradas: 1850.0,
            totalSaidas: 420.0,
            saldo: 1430.0,
          },
          movimentacoes: [
            {
              id: 1,
              loja_id: 1,
              tipo: 'ENTRADA',
              categoria: 'Sinal Encomenda',
              descricao: 'Sinal 50% - Mariana Lima (Pedido #001)',
              valor: 55.0,
              data_movimentacao: '2026-11-20T10:30:00',
            },
            {
              id: 2,
              loja_id: 1,
              tipo: 'ENTRADA',
              categoria: 'Quitação Encomenda',
              descricao: 'Quitação Total - Carlos Mendes (Pedido #002)',
              valor: 170.0,
              data_movimentacao: '2026-11-22T15:00:00',
            },
            {
              id: 3,
              loja_id: 1,
              tipo: 'SAIDA',
              categoria: 'Insumos',
              descricao: 'Compra Chocolate Nobre e Farinha',
              valor: 85.0,
              data_movimentacao: '2026-11-18T11:00:00',
            },
            {
              id: 4,
              loja_id: 1,
              tipo: 'SAIDA',
              categoria: 'Embalagem',
              descricao: 'Lote de Caixas 25cm para Bolo',
              valor: 38.0,
              data_movimentacao: '2026-11-19T16:20:00',
            },
          ],
        },
      };
    }

    // Configurações Loja
    if (cleanUrl.startsWith('/loja/parametros')) {
      if (method.toUpperCase() === 'PUT') {
        const loja = { ...this.getLoja(), ...data };
        localStorage.setItem('keryx_mock_loja', JSON.stringify(loja));
        return { status: 200, data: loja };
      }
      return { status: 200, data: this.getLoja() };
    }

    // Telemetria
    if (cleanUrl.startsWith('/telemetry')) {
      return { status: 200, data: { success: true } };
    }

    return { status: 200, data: {} };
  }
}

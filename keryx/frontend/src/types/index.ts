export type UnidadeCompra = 'kg' | 'g' | 'L' | 'ml' | 'un';

export type StatusEncomenda =
  | 'ORCAMENTO'
  | 'AGUARDANDO_SINAL'
  | 'CONFIRMADO'
  | 'EM_PRODUCAO'
  | 'PRONTO'
  | 'ENTREGUE'
  | 'CANCELADO';

export interface Loja {
  id: number;
  nome_fantasia: string;
  whatsapp: string;
  chave_pix: string;
  percentual_sinal_padrao: number;
  capacidade_diaria_padrao: number;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  lojaId: number;
}

export interface Insumo {
  id: number;
  loja_id: number;
  nome: string;
  categoria: string;
  unidade_compra: UnidadeCompra;
  quantidade_embalagem: number;
  preco_pago: number;
  custo_unidade_base: number;
  atualizado_em: string;
}

export interface Produto {
  id: number;
  loja_id: number;
  nome: string;
  categoria: string;
  descricao: string | null;
  preco_venda: number;
  prazo_minimo_dias: number;
  ativo: boolean;
  ficha_id: number | null;
  custo_unitario: number | null;
  preco_sugerido: number | null;
  margem_desejada_pct: number | null;
  alerta_margem?: boolean;
}

export interface FichaTecnica {
  id: number;
  produto_id: number;
  rendimento: number;
  custo_indireto_pct: number;
  margem_desejada_pct: number;
  custo_total: number;
  custo_unitario: number;
  preco_sugerido: number;
}

export interface FichaItem {
  id: number;
  ficha_tecnica_id: number;
  insumo_id: number;
  insumo_nome?: string;
  unidade_compra?: UnidadeCompra;
  custo_unidade_base?: number;
  quantidade_usada_base: number;
  subtotal_custo: number;
}

export interface Cliente {
  id: number;
  loja_id: number;
  nome: string;
  whatsapp: string;
  endereco: string | null;
  observacoes: string | null;
  total_pedidos?: number;
  total_comprado?: number;
}

export interface Encomenda {
  id: number;
  loja_id: number;
  cliente_id: number;
  cliente_nome?: string;
  cliente_whatsapp?: string;
  codigo_publico: string;
  data_entrega: string;
  status: StatusEncomenda;
  valor_frete: number;
  valor_desconto: number;
  valor_total: number;
  valor_sinal: number;
  sinal_pago: boolean | number;
  quitado: boolean | number;
  criado_em: string;
}

export interface ItemEncomenda {
  id: number;
  encomenda_id: number;
  produto_id: number;
  produto_nome: string;
  quantidade: number;
  preco_unitario: number;
  observacao_personalizacao: string | null;
}

export interface MovimentacaoFinanceira {
  id: number;
  loja_id: number;
  encomenda_id: number | null;
  tipo: 'ENTRADA' | 'SAIDA';
  categoria: string;
  descricao: string;
  valor: number;
  data_movimento: string;
  origem_automatica: boolean | number;
}

export interface PedidoPublico {
  codigo_publico: string;
  nome_loja: string;
  whatsapp_loja: string;
  chave_pix: string;
  cliente_nome: string;
  data_entrega: string;
  status: StatusEncomenda;
  valor_frete: number;
  valor_desconto: number;
  valor_total: number;
  valor_sinal: number;
  sinal_pago: boolean;
  quitado: boolean;
  itens: Array<{
    produto_nome: string;
    quantidade: number;
    preco_unitario: number;
    observacao_personalizacao: string | null;
  }>;
}

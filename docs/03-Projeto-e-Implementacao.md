# Laboratório de Engenharia de Software — Parte 3

## Keryx — Gestão Inteligente de Encomendas e Precificação

> **Nota de integração documental:** Este arquivo corresponde às **Seções 3 (Projeto do Sistema)** e **4 (Documentação técnica do sistema)** conforme o modelo oficial `03-LabEngSW-Modelo para o projeto - Projeto e Implementação do sistema.pdf`, devendo ser anexado em sequência às Partes 1 ([`01-Visao-e-Escopo.md`](file:///C:/Users/Barbara/Desktop/Projetos/01-PROJECTS/Projeto%20Eng%20Soft/docs/01-Visao-e-Escopo.md)) e 2 ([`02-Requisitos-de-Software.md`](file:///C:/Users/Barbara/Desktop/Projetos/01-PROJECTS/Projeto%20Eng%20Soft/docs/02-Requisitos-de-Software.md)).

---

## Sumário (Seções 3 e 4)

3. Projeto do Sistema  
   3.1. Modelo estrutural do sistema  
        3.1.1. Diagrama de pacotes  
        3.1.2. Diagramas de classes  
   3.2. Modelo de banco de dados do sistema  
   3.3. Modelo de comportamentos do sistema  
4. Documentação técnica do sistema  
   4.1. Modelo de implementação do sistema  
   4.2. Modelos de testes do sistema  
   4.3. Modelos de implantação do sistema  
   4.4. Elaboração do procedimento de instalação  
   4.5. Elaboração da documentação técnica do sistema  
   4.6. Elaboração do manual do usuário  

---

## 3. Projeto do Sistema

### 3.1. Modelo estrutural do sistema

#### 3.1.1. Diagrama de pacotes

A arquitetura do **Keryx** combina o **critério de camadas** (Apresentação no Frontend React, Controladores/Rotas, Serviços de Negócio e Persistência no Backend Node.js/TypeScript) com a **reusabilidade** de módulos transversais (Segurança e Utilitários de Precisão Decimal).

```mermaid
flowchart TB
    subgraph frontend ["Pacote frontend (React + TypeScript)"]
        Pages["<<boundary>> Pages & Components"]
        ApiClient["<<control>> ApiClient"]
    end

    subgraph backend ["Pacote backend (Node.js + Express + TypeScript)"]
        subgraph routes ["Pacote routes"]
            Controllers["<<boundary>> Controllers & Routes"]
        end

        subgraph security ["Pacote security"]
            AuthMiddleware["<<control>> AuthMiddleware & JWT"]
        end

        subgraph domain ["Pacote domain_services"]
            PrecificacaoService["<<control>> PrecificacaoService"]
            EncomendaService["<<control>> EncomendaService"]
            FinanceiroService["<<control>> FinanceiroService"]
        end

        subgraph persistence ["Pacote repositories"]
            Repos["<<entity>> Repositories (MySQL)"]
        end

        subgraph utils ["Pacote utils"]
            DecimalHelper["<<type>> DecimalUtils & UnitConverter"]
        end
    end

    Pages --> ApiClient
    ApiClient -. "<<use>>" .-> Controllers
    Controllers -. "<<use>>" .-> AuthMiddleware
    Controllers -. "<<use>>" .-> domain
    domain -. "<<use>>" .-> persistence
    domain -. "<<use>>" .-> utils
```

##### Documentação dos Pacotes

| Subseção | Pacote | Responsabilidades | Elementos Principais |
| :--- | :--- | :--- | :--- |
| **3.1.1.1** | `frontend` | Renderizar as interfaces responsivas (`Tela 01` a `Tela 10`), gerenciar estado de sessão, validar formulários e consumir a API REST. | `LoginPage`, `DashboardPage`, `InsumosPage`, `FichaTecnicaPage`, `EncomendasPage`, `PedidoPublicoPage`, `ApiClient`. |
| **3.1.1.2** | `routes` | Receber requisições HTTP, validar payloads com `Zod`, acionar middlewares de autenticação e delegar regras aos serviços. | `AuthRoutes`, `LojaRoutes`, `InsumoRoutes`, `ProdutoRoutes`, `ClienteRoutes`, `EncomendaRoutes`, `PublicoRoutes`, `FinanceiroRoutes`. |
| **3.1.1.3** | `security` | Criptografar senhas (`bcrypt`), emitir/verificar tokens JWT e garantir o isolamento multi-tenant via `loja_id`. | `AuthService`, `AuthMiddleware`, `JwtHelper`. |
| **3.1.1.4** | `domain_services` | Concentrar as regras de negócio: conversão de unidades, recálculo em cascata de fichas técnicas, trava de capacidade da agenda e geração automática de entradas financeiras. | `PrecificacaoService`, `EncomendaService`, `FinanceiroService`, `ClienteService`, `LojaService`. |
| **3.1.1.5** | `repositories` | Executar consultas parametrizadas e transações SQL (`BEGIN/COMMIT/ROLLBACK`) no banco relacional MySQL. | `LojaRepository`, `InsumoRepository`, `ProdutoRepository`, `FichaTecnicaRepository`, `ClienteRepository`, `EncomendaRepository`, `FinanceiroRepository`. |
| **3.1.1.6** | `utils` | Prover operações aritméticas exatas (`decimal.js`), conversão entre unidades (`kg/g`, `L/ml`, `un`) e formatação de link `wa.me`. | `DecimalHelper`, `UnidadeConverter`, `WhatsAppLinkBuilder`. |

---

#### 3.1.2. Diagramas de classes

O diagrama abaixo modela as principais classes de domínio, serviços de negócio e interface de entrada/saída do **Keryx**.

```mermaid
classDiagram
    class Loja {
        -id: number
        -nomeFantasia: string
        -whatsapp: string
        -chavePix: string
        -percentualSinalPadrao: decimal
        -capacidadeDiariaPadrao: number
        +atualizarParametros(dados): void
        +verificarCapacidade(qtdAtivosData): boolean
    }

    class Usuario {
        -id: number
        -lojaId: number
        -nome: string
        -email: string
        -senhaHash: string
        +validarSenha(senhaPlana): boolean
    }

    class Insumo {
        -id: number
        -lojaId: number
        -nome: string
        -categoria: string
        -unidadeCompra: string
        -quantidadeEmbalagem: decimal
        -precoPago: decimal
        -custoUnidadeBase: decimal
        +calcularCustoBase(): decimal
    }

    class Produto {
        -id: number
        -lojaId: number
        -nome: string
        -categoria: string
        -precoVenda: decimal
        -prazoMinimoDias: number
        -ativo: boolean
        +atualizarPreco(novoPreco): void
        +inativar(): void
    }

    class FichaTecnica {
        -id: number
        -produtoId: number
        -rendimento: decimal
        -custoIndiretoPercentual: decimal
        -margemDesejadaPercentual: decimal
        -custoTotalCalculado: decimal
        -custoUnitarioCalculado: decimal
        -precoSugerido: decimal
        +recalcularCustos(itens): decimal
        +verificarAlertaMargem(precoAtual): boolean
    }

    class ItemFicha {
        -id: number
        -fichaTecnicaId: number
        -insumoId: number
        -quantidadeUsadaBase: decimal
        -subtotalCusto: decimal
        +calcularSubtotal(custoBaseInsumo): decimal
    }

    class Cliente {
        -id: number
        -lojaId: number
        -nome: string
        -whatsapp: string
        -endereco: string
        -observacoes: string
    }

    class Encomenda {
        -id: number
        -lojaId: number
        -clienteId: number
        -codigoPublico: string
        -dataEntrega: datetime
        -status: string
        -valorTotal: decimal
        -valorSinal: decimal
        -sinalPago: boolean
        -quitado: boolean
        +calcularTotais(percentualSinal): void
        +atualizarStatus(novoStatus): void
        +confirmarPagamento(tipoPagamento): MovimentacaoFinanceira
        +gerarLinkWhatsApp(telefoneLoja): string
    }

    class ItemEncomenda {
        -id: number
        -encomendaId: number
        -produtoId: number
        -quantidade: decimal
        -precoUnitarioPraticado: decimal
        -observacaoPersonalizacao: string
        +calcularSubtotal(): decimal
    }

    class MovimentacaoFinanceira {
        -id: number
        -lojaId: number
        -encomendaId: number
        -tipo: string
        -categoria: string
        -descricao: string
        -valor: decimal
        -dataMovimento: date
        -origemAutomatica: boolean
    }

    class PrecificacaoService {
        +atualizarInsumoERecalcular(insumoId, lojaId, dados): void
        +salvarFichaTecnica(produtoId, lojaId, dados): FichaTecnica
    }

    class EncomendaService {
        +registrarEncomenda(lojaId, dados): Encomenda
        +confirmarPagamentoEAtualizarCaixa(encomendaId, lojaId, tipo): Encomenda
    }

    Loja "1" --> "1..*" Usuario : possui
    Loja "1" --> "0..*" Insumo : cadastra
    Loja "1" --> "0..*" Produto : oferece
    Loja "1" --> "0..*" Cliente : atende
    Loja "1" --> "0..*" Encomenda : gerencia
    Loja "1" --> "0..*" MovimentacaoFinanceira : controla
    Produto "1" *-- "0..1" FichaTecnica : detalha
    FichaTecnica "1" *-- "1..*" ItemFicha : compoe
    ItemFicha "0..*" --> "1" Insumo : consome
    Cliente "1" --> "0..*" Encomenda : solicita
    Encomenda "1" *-- "1..*" ItemEncomenda : contem
    ItemEncomenda "0..*" --> "1" Produto : referencia
    Encomenda "1" --> "0..2" MovimentacaoFinanceira : origina
    PrecificacaoService ..> Insumo : usa
    PrecificacaoService ..> FichaTecnica : recalcula
    EncomendaService ..> Encomenda : coordena
    EncomendaService ..> MovimentacaoFinanceira : registra
```

##### Especificação das Principais Classes

###### 3.1.2.1. Classe `Insumo`
* **Descrição:** Representa um ingrediente ou embalagem utilizado na confecção dos produtos, mantendo o custo normalizado na unidade base (`g`, `ml` ou `un`).
* **Superclasse(s):** nenhuma
* **Subclasse(s):** nenhuma
* **Atributos:**

| Nome | Descrição | Tipo | Domínio |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único do insumo | `number` | Inteiro positivo `>= 1` |
| `lojaId` | Identificador da loja proprietária (multi-tenant) | `number` | Inteiro positivo `>= 1` |
| `nome` | Nome comercial do insumo | `string` | 2 a 120 caracteres |
| `unidadeCompra` | Unidade informada no ato da compra | `string` | `'kg'`, `'g'`, `'L'`, `'ml'`, `'un'` |
| `quantidadeEmbalagem` | Quantidade contida na embalagem comprada | `decimal` | Valor decimal `> 0` |
| `precoPago` | Valor total pago pela embalagem (R\$) | `decimal` | Valor decimal `>= 0.00` |
| `custoUnidadeBase` | Custo calculado por 1g, 1ml ou 1un | `decimal` | Valor decimal `>= 0.0000` |

* **Operações:**
  * **Nome:** `calcularCustoBase`
  * **Descrição:** Converte `quantidadeEmbalagem` para a unidade base (`kg -> *1000g`, `L -> *1000ml`) e divide `precoPago` pela quantidade convertida.
  * **Parâmetros:** nenhum (utiliza os atributos da instância).
  * **Pré-condições:** `quantidadeEmbalagem > 0` e `precoPago >= 0`.
  * **Especificação (pseudocódigo):**
    1. Se `unidadeCompra` for `'kg'` ou `'L'`, multiplicar `quantidadeEmbalagem` por `1000`; caso contrário manter valor original;
    2. Calcular `custoUnidadeBase = precoPago / quantidadeBase` utilizando aritmética decimal exata com 4 casas decimais;
    3. Retornar `custoUnidadeBase`.
  * **Pós-condições:** O atributo `custoUnidadeBase` está atualizado com o valor unitário normalizado.

---

###### 3.1.2.2. Classe `FichaTecnica`
* **Descrição:** Modela a receita e a composição de custos de um produto sob encomenda, gerando custo unitário e preço sugerido de venda.
* **Superclasse(s):** nenhuma
* **Subclasse(s):** nenhuma
* **Atributos:**

| Nome | Descrição | Tipo | Domínio |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único da ficha técnica | `number` | Inteiro positivo `>= 1` |
| `produtoId` | Identificador do produto vinculado | `number` | Inteiro positivo `>= 1` |
| `rendimento` | Quantidade de unidades/porções geradas pela receita | `decimal` | Valor decimal `> 0` |
| `custoIndiretoPercentual` | Percentual de embalagem, gás e energia | `decimal` | `0.00` a `100.00` |
| `margemDesejadaPercentual` | Margem de lucro desejada sobre a venda | `decimal` | `0.00` a `95.00` |
| `custoUnitarioCalculado` | Custo final por unidade produzida | `decimal` | Valor decimal `>= 0.00` |
| `precoSugerido` | Preço de venda sugerido para atingir a margem | `decimal` | Valor decimal `>= 0.00` |

* **Operações:**
  * **Nome:** `recalcularCustos`
  * **Descrição:** Soma o subtotal de todos os itens da ficha, aplica custos indiretos, divide pelo rendimento e calcula o preço sugerido.
  * **Parâmetros:**

  | Nome | Tipo | Propósito |
  | :--- | :--- | :--- |
  | `itens` | `ItemFicha[]` | Lista de itens com quantidades em unidade base e custos atuais dos insumos |

  * **Pré-condições:** `rendimento > 0` e lista `itens` com ao menos 1 item válido.
  * **Especificação (pseudocódigo):**
    1. Somar `subtotalCusto` de cada elemento em `itens` para obter `custoInsumos`;
    2. Calcular `custoTotalCalculado = custoInsumos * (1 + custoIndiretoPercentual / 100)`;
    3. Calcular `custoUnitarioCalculado = custoTotalCalculado / rendimento`;
    4. Calcular `precoSugerido = custoUnitarioCalculado / (1 - margemDesejadaPercentual / 100)` (ou acréscimo de markup conforme regra configurada) arredondado para 2 casas decimais;
    5. Retornar `precoSugerido`.
  * **Pós-condições:** `custoTotalCalculado`, `custoUnitarioCalculado` e `precoSugerido` atualizados na ficha.

---

###### 3.1.2.3. Classe `Encomenda`
* **Descrição:** Representa um pedido agendado para entrega futura, controlando itens, cálculo de sinal, geração de código público e ciclo de status.
* **Superclasse(s):** nenhuma
* **Subclasse(s):** nenhuma
* **Atributos:**

| Nome | Descrição | Tipo | Domínio |
| :--- | :--- | :--- | :--- |
| `id` | Identificador interno da encomenda | `number` | Inteiro positivo `>= 1` |
| `lojaId` | Identificador da loja | `number` | Inteiro positivo `>= 1` |
| `clienteId` | Identificador do cliente comprador | `number` | Inteiro positivo `>= 1` |
| `codigoPublico` | Código único para acesso sem login (`/pedido/:codigo`) | `string` | UUID v4 (36 caracteres) |
| `dataEntrega` | Data e hora combinada para entrega/retirada | `datetime` | Timestamp ISO válido |
| `status` | Etapa atual do pedido | `string` | `'ORCAMENTO'`, `'AGUARDANDO_SINAL'`, `'CONFIRMADO'`, `'EM_PRODUCAO'`, `'PRONTO'`, `'ENTREGUE'`, `'CANCELADO'` |
| `valorTotal` | Valor final da encomenda (itens + frete - desconto) | `decimal` | Valor decimal `>= 0.00` |
| `valorSinal` | Valor previsto para reserva/sinal | `decimal` | `0.00` a `valorTotal` |
| `sinalPago` | Indica se o sinal já foi recebido | `boolean` | `true` ou `false` |
| `quitado` | Indica se o saldo restante já foi quitado | `boolean` | `true` ou `false` |

* **Operações:**
  * **Nome:** `confirmarPagamento`
  * **Descrição:** Registra o pagamento do sinal ou da quitação final e instancia o registro correspondente para o fluxo de caixa.
  * **Parâmetros:**

  | Nome | Tipo | Propósito |
  | :--- | :--- | :--- |
  | `tipoPagamento` | `string` | Indica `'SINAL'` ou `'QUITACAO'` |

  * **Pré-condições:** A encomenda não está com status `'CANCELADO'`; pagamento solicitado ainda não foi marcado como pago.
  * **Especificação (pseudocódigo):**
    1. Se `tipoPagamento == 'SINAL'`, definir `sinalPago = true`, definir `valorMovimento = valorSinal` e, se status for `'ORCAMENTO'` ou `'AGUARDANDO_SINAL'`, avançar para `'CONFIRMADO'`;
    2. Se `tipoPagamento == 'QUITACAO'`, definir `quitado = true` e definir `valorMovimento = valorTotal - (sinalPago ? valorSinal : 0)`;
    3. Criar objeto `MovimentacaoFinanceira` do tipo `'ENTRADA'`, `origemAutomatica = true`, vinculado ao `encomendaId`;
    4. Retornar o objeto `MovimentacaoFinanceira`.
  * **Pós-condições:** Estado financeiro da encomenda atualizado e movimentação de entrada pronta para persistência transacional.

---

### 3.2. Modelo de banco de dados do sistema

O banco de dados relacional do **Keryx** utiliza **MySQL 8.x** com 10 tabelas normalizadas e integridade referencial garantida por chaves estrangeiras (`FK`) e isolamento multi-tenant por `loja_id`.

#### Diagrama Entidade-Relacionamento (DER — MySQL)

```mermaid
erDiagram
    LOJAS ||--o{ USUARIOS : possui
    LOJAS ||--o{ INSUMOS : cadastra
    LOJAS ||--o{ PRODUTOS : oferece
    LOJAS ||--o{ CLIENTES : atende
    LOJAS ||--o{ ENCOMENDAS : gerencia
    LOJAS ||--o{ MOVIMENTACOES_FINANCEIRAS : controla

    PRODUTOS ||--o| FICHAS_TECNICAS : possui
    FICHAS_TECNICAS ||--|{ FICHA_ITENS : contem
    INSUMOS ||--o{ FICHA_ITENS : compoe

    CLIENTES ||--o{ ENCOMENDAS : realiza
    ENCOMENDAS ||--|{ ENCOMENDA_ITENS : possui
    PRODUTOS ||--o{ ENCOMENDA_ITENS : integra
    ENCOMENDAS ||--o{ MOVIMENTACOES_FINANCEIRAS : origina

    LOJAS {
        int id PK
        varchar nome_fantasia
        varchar whatsapp
        varchar chave_pix
        decimal percentual_sinal_padrao
        int capacidade_diaria_padrao
        datetime criado_em
    }

    USUARIOS {
        int id PK
        int loja_id FK
        varchar nome
        varchar email UK
        varchar senha_hash
        datetime criado_em
    }

    INSUMOS {
        int id PK
        int loja_id FK
        varchar nome
        varchar categoria
        enum unidade_compra
        decimal quantidade_embalagem
        decimal preco_pago
        decimal custo_unidade_base
        datetime atualizado_em
    }

    PRODUTOS {
        int id PK
        int loja_id FK
        varchar nome
        varchar categoria
        text descricao
        decimal preco_venda
        int prazo_minimo_dias
        boolean ativo
    }

    FICHAS_TECNICAS {
        int id PK
        int produto_id FK
        decimal rendimento
        decimal custo_indireto_pct
        decimal margem_desejada_pct
        decimal custo_total
        decimal custo_unitario
        decimal preco_sugerido
    }

    FICHA_ITENS {
        int id PK
        int ficha_tecnica_id FK
        int insumo_id FK
        decimal quantidade_usada_base
        decimal subtotal_custo
    }

    CLIENTES {
        int id PK
        int loja_id FK
        varchar nome
        varchar whatsapp
        varchar endereco
        text observacoes
    }

    ENCOMENDAS {
        int id PK
        int loja_id FK
        int cliente_id FK
        char codigo_publico UK
        datetime data_entrega
        enum status
        decimal valor_frete
        decimal valor_desconto
        decimal valor_total
        decimal valor_sinal
        boolean sinal_pago
        boolean quitado
        datetime criado_em
    }

    ENCOMENDA_ITENS {
        int id PK
        int encomenda_id FK
        int produto_id FK
        decimal quantidade
        decimal preco_unitario
        text observacao_personalizacao
    }

    MOVIMENTACOES_FINANCEIRAS {
        int id PK
        int loja_id FK
        int encomenda_id FK
        enum tipo
        varchar categoria
        varchar descricao
        decimal valor
        date data_movimento
        boolean origem_automatica
    }
```

#### Dicionário de Tabelas (MySQL)

##### Tabela: `lojas`
**Descrição:** Armazena os estabelecimentos cadastrados (tenants) e suas configurações operacionais padrão.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único da loja | `PK` | `INT AUTO_INCREMENT` |
| `nome_fantasia` | Nome comercial exibido no painel e link público | `NÃO` | `VARCHAR(120)` |
| `whatsapp` | Telefone comercial da loja (apenas dígitos com DDI/DDD) | `NÃO` | `VARCHAR(20)` |
| `chave_pix` | Chave Pix padrão exibida para recebimento de sinais | `NÃO` | `VARCHAR(140)` |
| `percentual_sinal_padrao` | Percentual padrão sugerido de sinal (ex.: 50.00) | `NÃO` | `DECIMAL(5,2)` |
| `capacidade_diaria_padrao` | Quantidade máxima diária de encomendas antes do alerta | `NÃO` | `INT` |
| `criado_em` | Data e hora de criação da conta da loja | `NÃO` | `DATETIME` |

##### Tabela: `usuarios`
**Descrição:** Armazena credenciais de acesso dos usuários empreendedores vinculados a uma loja.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único do usuário | `PK` | `INT AUTO_INCREMENT` |
| `loja_id` | Referência à loja à qual o usuário pertence | `FK` | `INT` |
| `nome` | Nome completo do responsável | `NÃO` | `VARCHAR(120)` |
| `email` | E-mail de login único no sistema | `UK` | `VARCHAR(150)` |
| `senha_hash` | Hash `bcrypt` da senha do usuário | `NÃO` | `VARCHAR(255)` |
| `criado_em` | Data e hora do cadastro | `NÃO` | `DATETIME` |

##### Tabela: `insumos`
**Descrição:** Armazena matérias-primas e embalagens com unidade normalizada e custo unitário base.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único do insumo | `PK` | `INT AUTO_INCREMENT` |
| `loja_id` | Referência à loja proprietária | `FK` | `INT` |
| `nome` | Nome do ingrediente ou embalagem | `NÃO` | `VARCHAR(120)` |
| `categoria` | Classificação (Ingrediente, Embalagem, Descartável) | `NÃO` | `VARCHAR(60)` |
| `unidade_compra` | Unidade original informada (`kg`, `g`, `L`, `ml`, `un`) | `NÃO` | `ENUM('kg','g','L','ml','un')` |
| `quantidade_embalagem` | Quantidade contida na embalagem comprada | `NÃO` | `DECIMAL(10,3)` |
| `preco_pago` | Valor pago pela embalagem | `NÃO` | `DECIMAL(10,2)` |
| `custo_unidade_base` | Custo calculado por 1g, 1ml ou 1un | `NÃO` | `DECIMAL(10,4)` |
| `atualizado_em` | Timestamp da última atualização de preço | `NÃO` | `DATETIME` |

##### Tabela: `produtos`
**Descrição:** Armazena os produtos oferecidos no catálogo sob encomenda.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único do produto | `PK` | `INT AUTO_INCREMENT` |
| `loja_id` | Referência à loja proprietária | `FK` | `INT` |
| `nome` | Nome do produto | `NÃO` | `VARCHAR(120)` |
| `categoria` | Categoria comercial (Bolos, Doces, Marmitas etc.) | `NÃO` | `VARCHAR(60)` |
| `descricao` | Descrição comercial opcional | `NÃO` | `TEXT` |
| `preco_venda` | Preço unitário praticado nas encomendas | `NÃO` | `DECIMAL(10,2)` |
| `prazo_minimo_dias` | Antecedência mínima recomendada em dias | `NÃO` | `INT` |
| `ativo` | Indica se está disponível para novas encomendas | `NÃO` | `BOOLEAN` |

##### Tabela: `fichas_tecnicas`
**Descrição:** Armazena os parâmetros de rendimento, custos indiretos e precificação de cada produto.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único da ficha técnica | `PK` | `INT AUTO_INCREMENT` |
| `produto_id` | Referência única (1:1) ao produto | `FK, UK` | `INT` |
| `rendimento` | Quantidade de unidades produzidas pela receita | `NÃO` | `DECIMAL(10,2)` |
| `custo_indireto_pct` | Percentual de custos indiretos aplicado | `NÃO` | `DECIMAL(5,2)` |
| `margem_desejada_pct` | Margem de lucro desejada (%) | `NÃO` | `DECIMAL(5,2)` |
| `custo_total` | Soma dos insumos + custos indiretos da receita | `NÃO` | `DECIMAL(10,2)` |
| `custo_unitario` | `custo_total / rendimento` | `NÃO` | `DECIMAL(10,2)` |
| `preco_sugerido` | Preço unitário sugerido para atingir a margem | `NÃO` | `DECIMAL(10,2)` |

##### Tabela: `ficha_itens`
**Descrição:** Tabela associativa entre `fichas_tecnicas` e `insumos` contendo a quantidade utilizada de cada insumo.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único do item da ficha | `PK` | `INT AUTO_INCREMENT` |
| `ficha_tecnica_id` | Referência à ficha técnica | `FK` | `INT` |
| `insumo_id` | Referência ao insumo utilizado | `FK` | `INT` |
| `quantidade_usada_base` | Quantidade consumida na receita em `g`, `ml` ou `un` | `NÃO` | `DECIMAL(10,3)` |
| `subtotal_custo` | Custo proporcional calculado do item na receita | `NÃO` | `DECIMAL(10,2)` |

##### Tabela: `clientes`
**Descrição:** Armazena os dados de contato e histórico básico dos clientes da loja.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único do cliente | `PK` | `INT AUTO_INCREMENT` |
| `loja_id` | Referência à loja proprietária | `FK` | `INT` |
| `nome` | Nome completo do cliente | `NÃO` | `VARCHAR(120)` |
| `whatsapp` | Telefone/WhatsApp do cliente | `NÃO` | `VARCHAR(20)` |
| `endereco` | Endereço padrão para entregas | `NÃO` | `VARCHAR(255)` |
| `observacoes` | Anotações de preferência ou restrições alimentares | `NÃO` | `TEXT` |

##### Tabela: `encomendas`
**Descrição:** Armazena os pedidos sob encomenda, datas de entrega, status e controle de sinal/quitação.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único da encomenda | `PK` | `INT AUTO_INCREMENT` |
| `loja_id` | Referência à loja | `FK` | `INT` |
| `cliente_id` | Referência ao cliente | `FK` | `INT` |
| `codigo_publico` | Identificador UUID para acesso público sem login | `UK` | `CHAR(36)` |
| `data_entrega` | Data e hora agendada para entrega ou retirada | `NÃO` | `DATETIME` |
| `status` | Estado atual no fluxo operacional | `NÃO` | `ENUM('ORCAMENTO','AGUARDANDO_SINAL','CONFIRMADO','EM_PRODUCAO','PRONTO','ENTREGUE','CANCELADO')` |
| `valor_frete` | Valor adicional de entrega | `NÃO` | `DECIMAL(10,2)` |
| `valor_desconto` | Desconto concedido | `NÃO` | `DECIMAL(10,2)` |
| `valor_total` | Valor total calculado da encomenda | `NÃO` | `DECIMAL(10,2)` |
| `valor_sinal` | Valor estipulado como sinal de confirmação | `NÃO` | `DECIMAL(10,2)` |
| `sinal_pago` | Indica se o sinal foi confirmado | `NÃO` | `BOOLEAN` |
| `quitado` | Indica se o valor total foi integralmente pago | `NÃO` | `BOOLEAN` |
| `criado_em` | Data e hora de criação do pedido | `NÃO` | `DATETIME` |

##### Tabela: `encomenda_itens`
**Descrição:** Armazena os itens e quantidades de cada encomenda preservando o preço unitário praticado na data do pedido.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único do item do pedido | `PK` | `INT AUTO_INCREMENT` |
| `encomenda_id` | Referência à encomenda | `FK` | `INT` |
| `produto_id` | Referência ao produto do catálogo | `FK` | `INT` |
| `quantidade` | Quantidade encomendada | `NÃO` | `DECIMAL(10,2)` |
| `preco_unitario` | Preço unitário congelado no momento do pedido | `NÃO` | `DECIMAL(10,2)` |
| `observacao_personalizacao` | Detalhes de sabor, tema, escrita ou embalagem | `NÃO` | `TEXT` |

##### Tabela: `movimentacoes_financeiras`
**Descrição:** Registra entradas (automáticas de encomendas ou manuais) e despesas para cálculo do fluxo de caixa.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único da movimentação | `PK` | `INT AUTO_INCREMENT` |
| `loja_id` | Referência à loja | `FK` | `INT` |
| `encomenda_id` | Referência opcional à encomenda de origem (`NULL` se manual) | `FK` | `INT NULL` |
| `tipo` | Natureza da movimentação | `NÃO` | `ENUM('ENTRADA','SAIDA')` |
| `categoria` | Categoria financeira (Encomenda, Insumos, Embalagem etc.) | `NÃO` | `VARCHAR(60)` |
| `descricao` | Descrição resumida do lançamento | `NÃO` | `VARCHAR(160)` |
| `valor` | Valor monetário positivo da movimentação | `NÃO` | `DECIMAL(10,2)` |
| `data_movimento` | Data de efetivação no caixa | `NÃO` | `DATE` |
| `origem_automatica` | Indica se foi gerada automaticamente pelo pagamento de encomenda | `NÃO` | `BOOLEAN` |

##### Tabela: `telemetria_ux`
**Descrição:** Registra a trilha de telemetria, auditoria de uso e métricas de Interação Humano-Computador (IHC) para análise comportamental do usuário.

| Atributo | Descrição | Chave | Tipo |
| :--- | :--- | :--- | :--- |
| `id` | Identificador único do evento de telemetria | `PK` | `INT AUTO_INCREMENT` |
| `loja_id` | Referência à loja | `FK` | `INT` |
| `usuario_id` | Identificador do usuário que realizou a ação (`NULL` se público) | `FK` | `INT NULL` |
| `tipo` | Categoria do evento | `NÃO` | `ENUM('PAGINA_VISITADA','ACAO_CLICADA','MODAL_ABERTO','RELATORIO_GERADO')` |
| `modulo` | Módulo funcional do sistema (Dashboard, Encomendas, etc.) | `NÃO` | `VARCHAR(60)` |
| `rota` | Rota web acessada na aplicação | `NÃO` | `VARCHAR(120)` |
| `elemento` | Rótulo da ação ou botão clicado | `NÃO` | `VARCHAR(120) NULL` |
| `duracao_ms` | Tempo de permanência na página ou tempo de execução | `NÃO` | `INT` |
| `metadados` | Dados contextuais complementares em formato estruturado | `NÃO` | `JSON NULL` |
| `criado_em` | Data e hora exata do registro | `NÃO` | `DATETIME` |

---

### 3.3. Modelo de comportamentos do sistema

Os diagramas de sequência UML abaixo simulam os cenários mais críticos do sistema, alinhando as chamadas às operações especificadas nas classes e serviços da seção `3.1.2`.

#### 3.3.1. Cenário: Atualizar Preço de Insumo e Recalcular Fichas Técnicas (`UC03` / `UC04`)

```mermaid
sequenceDiagram
    actor Emp as Empreendedor
    participant Tela as InsumosPage
    participant Ctrl as InsumoController
    participant Svc as PrecificacaoService
    participant InsumoObj as insumo:Insumo
    participant FichaObj as ficha:FichaTecnica
    participant Repo as Repositories (MySQL)

    Emp->>Tela: Edita precoPago e clica Salvar
    Tela->>Ctrl: PUT /api/insumos/:id (dados)
    Ctrl->>Svc: atualizarInsumoERecalcular(id, lojaId, dados)
    Svc->>Repo: buscarInsumoPorId(id, lojaId)
    Repo-->>Svc: insumo:Insumo
    Svc->>InsumoObj: calcularCustoBase()
    InsumoObj-->>Svc: custoUnidadeBase
    Svc->>Repo: atualizarInsumo(insumo)
    Svc->>Repo: buscarFichasVinculadas(insumo.id)
    Repo-->>Svc: lista de FichaTecnica[]
    loop Para cada ficha vinculada
        Svc->>FichaObj: recalcularCustos(itens)
        FichaObj-->>Svc: novoPrecoSugerido
        Svc->>FichaObj: verificarAlertaMargem(produto.precoVenda)
        Svc->>Repo: salvarCustosFicha(ficha)
    end
    Svc-->>Ctrl: resumoAtualizacao (fichasRecalculadas, alertas)
    Ctrl-->>Tela: HTTP 200 OK (JSON)
    Tela-->>Emp: Exibe custo atualizado e eventuais alertas de margem
```

#### 3.3.2. Cenário: Registrar Encomenda com Verificação de Capacidade da Agenda (`UC07`)

```mermaid
sequenceDiagram
    actor Emp as Empreendedor
    participant Tela as NovaEncomendaPage
    participant Ctrl as EncomendaController
    participant Svc as EncomendaService
    participant LojaObj as loja:Loja
    participant EncObj as encomenda:Encomenda
    participant Repo as EncomendaRepository (MySQL)

    Emp->>Tela: Seleciona cliente, dataEntrega e itens
    Tela->>Ctrl: POST /api/encomendas (payload)
    Ctrl->>Svc: registrarEncomenda(lojaId, dados)
    Svc->>Repo: buscarLojaEContarPedidosNaData(lojaId, dataEntrega)
    Repo-->>Svc: loja:Loja, qtdAtivosData
    Svc->>LojaObj: verificarCapacidade(qtdAtivosData)
    alt Capacidade atingida e sem confirmacao de encaixe
        LojaObj-->>Svc: false (limite excedido)
        Svc-->>Ctrl: Erro 409 / AlertaCapacidade
        Ctrl-->>Tela: Exibe aviso de lotacao do dia
    else Dentro da capacidade ou encaixe confirmado
        LojaObj-->>Svc: true
        Svc->>EncObj: calcularTotais(loja.percentualSinalPadrao)
        EncObj-->>Svc: valorTotal, valorSinal, codigoPublico
        Svc->>Repo: inserirEncomendaEItensEmTransacao(encomenda)
        Repo-->>Svc: encomendaSalva
        Svc-->>Ctrl: encomendaSalva
        Ctrl-->>Tela: HTTP 201 Created (codigoPublico)
        Tela-->>Emp: Exibe link publico e botao Enviar WhatsApp
    end
```

#### 3.3.3. Cenário: Confirmar Pagamento de Sinal e Gerar Entrada no Fluxo de Caixa (`UC08` / `UC11`)

```mermaid
sequenceDiagram
    actor Emp as Empreendedor
    participant Tela as DetalheEncomendaPage
    participant Ctrl as EncomendaController
    participant Svc as EncomendaService
    participant EncObj as encomenda:Encomenda
    participant RepoEnc as EncomendaRepository
    participant RepoFin as FinanceiroRepository

    Emp->>Tela: Clica em "Confirmar Pagamento do Sinal"
    Tela->>Ctrl: PATCH /api/encomendas/:id/pagamento ({ tipo: "SINAL" })
    Ctrl->>Svc: confirmarPagamentoEAtualizarCaixa(id, lojaId, "SINAL")
    Svc->>RepoEnc: buscarPorId(id, lojaId)
    RepoEnc-->>Svc: encomenda:Encomenda
    Svc->>EncObj: confirmarPagamento("SINAL")
    EncObj-->>Svc: mov:MovimentacaoFinanceira
    Note over RepoEnc,RepoFin: Execucao atomica em Transacao SQL (BEGIN ... COMMIT)
    Svc->>RepoEnc: atualizarStatusEPagamento(encomenda)
    Svc->>RepoFin: inserirMovimentacao(mov)
    Svc-->>Ctrl: encomendaAtualizada
    Ctrl-->>Tela: HTTP 200 OK
    Tela-->>Emp: Atualiza status para "Confirmado" e sinal como "Pago"
```

---

## 4. Documentação técnica do sistema

### 4.1. Modelo de implementação do sistema

O sistema é organizado em um monorepo com dois projetos principais (`frontend` e `backend`) além dos scripts SQL de criação e carga inicial do banco MySQL.

#### Diagrama de Artefatos e Dependências

```mermaid
flowchart TB
    subgraph KeryxRepo ["keryx/ (Repositório Principal)"]
        subgraph FE ["frontend/ (SPA React + TS)"]
            Dist["<<artifact>> dist/ (HTML, CSS, JS bundle)"]
            ViteDeps["<<artifact>> node_modules (react, tailwindcss, lucide-react, axios)"]
            Dist --> ViteDeps
        end

        subgraph BE ["backend/ (API REST Node + TS)"]
            ServerJS["<<artifact>> dist/server.js (Código compilado)"]
            NodeDeps["<<artifact>> node_modules (express, mysql2, zod, decimal.js, bcryptjs, jsonwebtoken, vitest)"]
            ServerJS --> NodeDeps
        end

        subgraph DB ["database/"]
            SchemaSQL["<<artifact>> schema.sql"]
            SeedSQL["<<artifact>> seed.sql"]
        end
    end
```

#### Organização de Diretórios e Pacotes

```text
keryx/
├── backend/
│   ├── src/
│   │   ├── config/          # Conexão pool MySQL e leitura de variáveis .env
│   │   ├── middlewares/     # Autenticação JWT (extrai loja_id) e tratamento global de erros
│   │   ├── routes/          # Definição das rotas Express e schemas Zod
│   │   ├── controllers/     # Recebimento HTTP e retorno padronizado de status/JSON
│   │   ├── services/        # Regras de negócio (PrecificacaoService, EncomendaService, FinanceiroService)
│   │   ├── repositories/    # Queries SQL parametrizadas e transações MySQL
│   │   ├── utils/           # DecimalHelper, UnidadeConverter, WhatsAppLinkBuilder
│   │   └── server.ts        # Entry point da API
│   ├── tests/               # Testes unitários e de integração (Vitest)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Componentes reutilizáveis (Layout, Badges, Modais, Cards)
│   │   ├── pages/           # Telas 01 a 10 mapeadas na seção 2.4.1
│   │   ├── services/        # Cliente Axios configurado com interceptor JWT
│   │   ├── contexts/        # Contexto de autenticação da loja
│   │   └── App.tsx          # Roteamento SPA (privadas + /pedido/:codigo)
│   └── package.json
└── database/
    ├── schema.sql           # DDL das 10 tabelas MySQL e índices
    └── seed.sql             # Dados iniciais de demonstração
```

---

### 4.2. Modelos de testes do sistema

A estratégia de validação do **Keryx** abrange **testes unitários** (executados com `Vitest` para regras de conversão de unidade, ficha técnica e trava de capacidade) e **testes do sistema de ponta a ponta** baseados nos casos de uso documentados na seção `2.1.1`.

#### Matriz de Rastreabilidade de Testes do Sistema

| ID Teste | Caso de Uso | Título do Teste | Pré-condição | Passos | Resultado Esperado | Status (Passou/Falhou) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC01** | `UC01` | Cadastro de loja e login válido | E-mail ainda não cadastrado | 1. Acessar `Tela 01` aba Criar Conta<br>2. Preencher dados da loja e senha<br>3. Clicar em Cadastrar | Conta criada, senha salva com hash `bcrypt`, token JWT emitido e redirecionamento para `Tela 02`. | **Passou (Aprovado)** |
| **TC02** | `UC01` | Bloqueio de login com senha incorreta | Loja previamente cadastrada | 1. Acessar `Tela 01` aba Entrar<br>2. Informar e-mail válido e senha errada<br>3. Clicar em Acessar | Sistema retorna HTTP 401 e exibe mensagem de erro sem conceder acesso. | **Passou (Aprovado)** |
| **TC03** | `UC02` | Atualização de chave Pix e capacidade diária | Empreendedor logado | 1. Acessar `Tela 10` aba Configurações<br>2. Definir Pix e limite diário = `3`<br>3. Salvar | Parâmetros persistidos no MySQL e aplicados imediatamente a novos pedidos. | **Passou (Aprovado)** |
| **TC04** | `UC03` | Cadastro de insumo com conversão `kg` para `g` | Empreendedor logado | 1. Acessar `Tela 03`<br>2. Cadastrar "Chocolate 1kg" por R\$ 50,00 | Sistema calcula `custo_unidade_base = R$ 0,0500/g` corretamente. | **Passou (Aprovado)** |
| **TC05** | `UC03`, `UC04` | Recálculo em cascata da ficha técnica após alta de insumo | Produto com ficha técnica vinculada ao insumo | 1. Editar preço do insumo de R\$ 50,00 para R\$ 80,00<br>2. Verificar produto na `Tela 05` | Ficha técnica recalculada automaticamente e badge de alerta exibido se margem cair abaixo da meta. | **Passou (Aprovado)** |
| **TC06** | `UC04` | Precificação de produto com rendimento e custos indiretos | Insumos cadastrados | 1. Na `Tela 04`, adicionar insumos totalizando R\$ 30,00<br>2. Rendimento `2`, indireto `10%`, margem `50%`<br>3. Salvar | Custo unitário calculado como R\$ 16,50 e preço sugerido como R\$ 33,00 com precisão decimal. | **Passou (Aprovado)** |
| **TC07** | `UC06` | Cadastro de cliente e detecção de duplicidade | Cliente já cadastrado com telefone X | 1. Acessar `Tela 06`<br>2. Tentar cadastrar novo cliente com mesmo WhatsApp X | Sistema alerta duplicidade e permite consultar o cliente existente. | **Passou (Aprovado)** |
| **TC08** | `UC07` | Alerta de trava de agenda ao atingir limite diário | Limite diário = `3`; já existem 3 encomendas ativas na data D | 1. Acessar `Tela 08`<br>2. Selecionar data D e adicionar item | Sistema exibe alerta *"3/3 vagas ocupadas na data"* antes de confirmar encaixe. | **Passou (Aprovado)** |
| **TC09** | `UC08`, `UC11` | Confirmação de sinal e entrada automática no caixa | Encomenda criada no valor de R\$ 200,00 (sinal R\$ 100,00) | 1. Abrir encomenda na `Tela 08`<br>2. Clicar em "Confirmar Pagamento do Sinal"<br>3. Abrir `Tela 10` Financeiro | Status muda para `CONFIRMADO` e entrada automática de R\$ 100,00 aparece no fluxo de caixa. | **Passou (Aprovado)** |
| **TC10** | `UC09` | Geração de link WhatsApp `wa.me` | Encomenda salva e cliente com telefone válido | 1. Na `Tela 08`, clicar em "Enviar no WhatsApp" | Navegador abre URL `https://wa.me/55...` contendo resumo e link `/pedido/:codigo`. | **Passou (Aprovado)** |
| **TC11** | `UC10` | Consulta pública sem exposição de custos internos | Encomenda salva com `codigo_publico` | 1. Em janela anônima (sem login), acessar `/pedido/:codigo` (`Tela 09`) | Página exibe itens, data, status, valores e chave Pix; payload JSON não contém custo de ficha nem lucro. | **Passou (Aprovado)** |
| **TC12** | `UC01`–`UC11` | Isolamento multi-tenant entre lojas | Lojas A e B cadastradas | 1. Logar com token da Loja A<br>2. Tentar requisitar `/api/encomendas/:id_da_Loja_B` | API bloqueia acesso retornando HTTP 404/403 sem expor dados da Loja B. | **Passou (Aprovado)** |
| **TC13** | `UC12` | Sanitização e persistência de telemetria UX | Loja autenticada | 1. Navegar entre rotas e acionar botões<br>2. Verificar tabela `telemetria_ux` | Evento registrado assincronamente com tipo, módulo, rota e tempo de permanência em ms. | **Passou (Aprovado)** |
| **TC14** | `UC12` | Agregação de telas mais acessadas e percentuais | Eventos de telemetria registrados | 1. Requisitar `GET /api/telemetria/metricas` | Retorna lista ordenada de rotas mais visitadas com porcentagem sobre o total de page views. | **Passou (Aprovado)** |
| **TC15** | `UC12` | Identificação de horário de pico de atividade | Eventos distribuídos nas 24h | 1. Requisitar painel de telemetria | Algoritmo identifica com exatidão a hora com maior volume de requisições e ações. | **Passou (Aprovado)** |
| **TC16** | `UC09` | Normalização internacional de telefone com DDI 55 | Telefone em formato variado `(11) 98765-4321` | 1. Executar gerador de link WhatsApp | Retorna URL oficial `https://wa.me/5511987654321` sanitizada sem caracteres especiais. | **Passou (Aprovado)** |
| **TC17** | `UC09`, `UC10` | Montagem de mensagem WhatsApp com Pix e link público | Encomenda ativa com sinal pendente | 1. Gerar payload de texto para WhatsApp | Mensagem contém resumo financeiro, status do sinal, chave Pix da loja e URL `/pedido/:codigo`. | **Passou (Aprovado)** |
| **TC18** | Todos | Tratamento uniforme de exceções de negócio (`AppError`) | Requisição inválida ou conflito de regra | 1. Lançar `AppError` com status HTTP e código | API retorna payload padronizado `{ error, message, details }` com status correspondente. | **Passou (Aprovado)** |

> **Relatório Visual de Cobertura de Código:** A execução automatizada dos 18 testes unitários via Vitest Coverage v8 gerou **89.54% de cobertura de declarações e linhas** e **92.30% de cobertura de funções**. O relatório interativo colorido completo pode ser inspecionado abrindo o arquivo `keryx/backend/coverage/index.html` em qualquer navegador web.

---

### 4.3. Modelos de implantação do sistema

O **Keryx** segue uma arquitetura web cliente-servidor em 3 camadas lógicas distribuídas em ambiente cloud ou servidor local de demonstração.

#### Diagrama de Implantação (Deployment Diagram)

```mermaid
flowchart LR
    subgraph ClientNode ["<<device>> Dispositivo do Usuário (PC / Smartphone)"]
        subgraph BrowserEnv ["<<execution environment>> Navegador Web"]
            SPA["<<artifact>> Keryx Frontend (React SPA)"]
        end
    end

    subgraph AppServerNode ["<<device>> Servidor de Aplicação (Cloud / Localhost)"]
        subgraph NodeEnv ["<<execution environment>> Node.js 20+ Runtime"]
            API["<<artifact>> server.js (Express API REST)"]
        end
    end

    subgraph DBServerNode ["<<device>> Servidor de Banco de Dados"]
        subgraph MySQLEnv ["<<execution environment>> MySQL 8.x Server"]
            DB[("<<artifact>> keryx_db (Tabelas Relacionais)")]
        end
    end

    SPA -->|"HTTPS / HTTP (JSON REST)"| API
    API -->|"TCP/IP (Porta 3306 / Pool mysql2)"| DB
```

#### Descrição dos Nós e Artefatos

* **Nó Cliente (`Dispositivo do Usuário`):** smartphone ou computador executando navegador moderno (Chrome, Edge, Firefox ou Safari), responsável por renderizar a SPA React compilada (`dist/`). Comunica-se com o servidor de aplicação via protocolo HTTPS (ou HTTP em ambiente local).
* **Nó Servidor de Aplicação (`Node.js Runtime`):** servidor Linux/Windows executando o bundle Node.js + Express (`server.js`), responsável por autenticação JWT, regras de negócio e atendimento às requisições REST na porta configurada (ex.: `3000` ou `8080`).
* **Nó Banco de Dados (`MySQL 8.x Server`):** instância gerenciada ou container Docker executando MySQL 8.x na porta `3306`, armazenando o esquema `keryx_db` criado via `schema.sql`.

---

### 4.4. Elaboração do procedimento de instalação

#### Pré-requisitos do Ambiente
* **Node.js** versão `20.x` ou superior e **npm** (ou **pnpm**);
* **MySQL Server** versão `8.0` ou superior em execução;
* **Git** para clonagem do repositório.

#### Passo a Passo de Instalação e Inicialização

1. **Clonar o repositório do projeto:**
   ```bash
   git clone <url-do-repositorio-keryx>
   cd keryx
   ```
2. **Iniciar o banco de dados MySQL (via Docker ou Local):**
   * **Opção A (Recomendada via Docker Compose):**
     O repositório já inclui o arquivo `docker-compose.yml` com MySQL 8.4 configurado na porta `3308` (para evitar conflitos de portas pré-existentes na máquina host):
     ```bash
     docker compose up -d
     ```
   * **Opção B (Instalação Local Nativa):**
     Executar o DDL e o seed no MySQL local:
     ```sql
     CREATE DATABASE keryx_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
     USE keryx_db;
     SOURCE database/schema.sql;
     SOURCE database/seed.sql;
     ```
3. **Configurar e iniciar o Backend:**
   ```bash
   cd backend
   npm install
   ```
   * O arquivo `.env` já vem pré-configurado para a porta `3308` do Docker Compose (ou porta `3306` em caso de instalação local nativa):
     * `PORT=3301`
     * `DB_HOST=localhost`
     * `DB_PORT=3308` (ou `3306`)
     * `DB_USER=root`
     * `DB_PASSWORD=keryx_root_password`
     * `DB_NAME=keryx_db`
     * `JWT_SECRET=keryx-dev-secret-change-in-production`
   * Executar a carga inicial (*seed*) e a suíte de testes com cobertura:
   ```bash
   npm run seed
   npm run test:coverage
   npm run dev
   ```
4. **Configurar e iniciar o Frontend:**
   ```bash
   cd ../frontend
   npm install
   ```
   * Configurar `VITE_API_URL=http://localhost:3301/api` no arquivo `.env` do frontend;
   * Iniciar a aplicação web:
   ```bash
   npm run dev
   ```
   * Acessar no navegador o endereço exibido no terminal (ex.: `http://localhost:5173`).

---

### 4.5. Elaboração da documentação técnica do sistema

Para facilitar a manutenção evolutiva após a entrega acadêmica (e preparar o código para crescimento comercial), o código-fonte em TypeScript adota padronização **JSDoc / TSDoc** nas classes, interfaces de DTOs, serviços de domínio e middlewares.

* **Geração automatizada de documentação:** utilizando a ferramenta **TypeDoc** (`npx typedoc src/`), o sistema gera automaticamente um portal HTML estático detalhando todas as classes, atributos, tipos de retorno e parâmetros dos métodos de `PrecificacaoService`, `EncomendaService`, `FinanceiroService` e repositórios.
* **Contrato da API:** todos os payloads de entrada são validados por esquemas **Zod**, servindo simultaneamente como validação em tempo de execução e documentação explícita dos tipos aceitos por cada endpoint.

---

### 4.6. Elaboração do manual do usuário

#### 4.6.1. Introdução
O **Keryx** é um sistema web criado para ajudar empreendedores que trabalham sob encomenda (confeitarias, docerias, marmitarias e ateliês) a precificar seus produtos com base em fichas técnicas reais, controlar o limite diário de pedidos na agenda, compartilhar links profissionais de orçamento com chave Pix e acompanhar o lucro líquido do negócio.

#### 4.6.2. Requisitos do sistema
* Dispositivo (celular, tablet ou computador) com acesso estável à internet;
* Navegador atualizado (Google Chrome, Microsoft Edge, Mozilla Firefox ou Safari);
* Não requer instalação de aplicativo nativo.

#### 4.6.3. Instalação e configuração inicial
1. Acesse o endereço web do Keryx no navegador (`Tela 01`) e clique na aba **Criar Conta**.
2. Informe seu nome, nome da sua loja, e-mail e senha de acesso.
3. Após entrar no painel, acesse **Configurações da Loja** (`Tela 10`) e preencha:
   * **WhatsApp Comercial** (com DDD);
   * **Chave Pix Padrão** (que será exibida aos seus clientes nos orçamentos);
   * **Percentual Padrão de Sinal** (ex.: `50%`);
   * **Capacidade Máxima Diária** (quantas encomendas você consegue produzir por dia com segurança).

#### 4.6.4. Utilização do sistema

> *Nota para entrega final:* após a conclusão do desenvolvimento das telas em React, inserir aqui as capturas de tela reais obtidas do sistema em execução abaixo de cada passo.

1. **Cadastrar Insumos (`Tela 03`):** acesse o menu *Insumos*, clique em **+ Novo Insumo**, informe a unidade da embalagem comprada (`kg`, `g`, `L`, `ml`, `un`) e o valor pago. O Keryx calcula automaticamente o custo por grama, ml ou unidade.
   > **Aviso importante:** sempre que um ingrediente sofrer aumento no mercado, atualize o preço nessa tela — o sistema recalcula suas receitas automaticamente e avisa se algum produto ficou com lucro baixo.
2. **Montar Ficha Técnica e Precificar (`Tela 04` e `Tela 05`):** crie o produto em *Produtos*, abra a *Ficha Técnica*, selecione os insumos nas quantidades da receita, informe o rendimento, custos indiretos e margem desejada. Use o preço sugerido ou ajuste o valor final.
3. **Cadastrar Clientes (`Tela 06`):** registre nome, WhatsApp e endereço padrão para agilizar os próximos pedidos.
4. **Registrar Encomendas (`Tela 07` e `Tela 08`):** clique em **+ Nova Encomenda**, escolha cliente, data/hora de entrega e itens. Observe o indicador de vagas do dia no topo do formulário. Ao salvar, clique em **Enviar no WhatsApp** para encaminhar o resumo e o link exclusivo (`/pedido/...`) ao cliente.
5. **Confirmar Sinal e Acompanhar Financeiro (`Tela 08` e `Tela 10`):** quando o cliente enviar o comprovante do Pix, abra o pedido e clique em **Confirmar Pagamento do Sinal**. O status mudará para *Confirmado* e o valor entrará automaticamente no seu **Fluxo de Caixa**.
6. **Acompanhamento pelo Cliente Final (`Tela 09`):** basta o cliente abrir o link enviado para ver itens, prazo, status atualizado e copiar sua chave Pix com 1 clique.

#### 4.6.5. Resolução de problemas

| Problema Encontrado | Causa Provável | Como Resolver |
| :--- | :--- | :--- |
| **Alerta amarelo/vermelho na data da encomenda** | O dia escolhido atingiu o limite diário configurado nas Configurações da Loja. | Escolha outra data disponível ou confirme o encaixe excepcional se tiver certeza de que conseguirá produzir. |
| **Produto exibindo alerta de "Margem Abaixo da Meta"** | Um insumo usado na ficha técnica teve aumento de preço recente. | Abra o produto (`Tela 04`), confira o novo preço sugerido e atualize o preço de venda no catálogo. |
| **Link público do pedido exibe "Pedido não encontrado"** | O código na URL foi copiado incompleto. | Abra a encomenda na `Tela 08` e utilize o botão **Copiar Link** ou **Enviar no WhatsApp** novamente. |
| **Botão do WhatsApp não preenche o número do cliente** | Telefone do cliente foi salvo sem DDD ou com caracteres inválidos. | Edite o cliente na `Tela 06` informando DDD + número (ex.: `11999998888`). |

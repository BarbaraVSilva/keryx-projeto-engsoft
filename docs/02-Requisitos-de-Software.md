# Laboratório de Engenharia de Software — Parte 2

## Keryx — Gestão Inteligente de Encomendas e Precificação

> **Nota de integração documental:** Este arquivo corresponde à **Seção 2 (Requisitos de software)** conforme o modelo oficial `02 - LabEngSW-Modelo para o projeto - Requisitos de Software.pdf`, devendo ser anexado em sequência ao conteúdo de [`01-Visao-e-Escopo.md`](file:///C:/Users/Barbara/Desktop/Projetos/01-PROJECTS/Projeto%20Eng%20Soft/docs/01-Visao-e-Escopo.md).

---

## Sumário (Seção 2)

2. Requisitos de software  
   2.1. Casos de uso  
        2.1.1. Documentação dos casos de uso  
        2.1.2. Documentação dos atores  
   2.2. Requisitos funcionais  
   2.3. Requisitos não funcionais  
   2.4. Protótipos do software  
        2.4.1. Protótipos de telas  
        2.4.2. Modelo de navegação  

---

## 2. Requisitos de software

### 2.1. Casos de uso

Para melhor legibilidade, os diagramas de casos de uso do **Keryx** foram divididos em dois módulos principais: **(a) Acesso, Precificação e Cadastros** e **(b) Encomendas, Acompanhamento Público e Financeiro**.

#### Diagrama de Casos de Uso — Módulo 1: Acesso, Precificação e Cadastros

```mermaid
flowchart LR
    EMP["Ator: Empreendedor"]

    subgraph Keryx_Mod1 ["Sistema Keryx — Núcleo de Precificação e Cadastros"]
        UC01(["UC01: Cadastrar Loja e Autenticar"])
        UC02(["UC02: Configurar Parâmetros da Loja"])
        UC03(["UC03: Gerenciar Insumos"])
        UC03A(["UC03.1: Recalcular Custos em Cascata"])
        UC04(["UC04: Montar Ficha Técnica e Precificar"])
        UC05(["UC05: Gerenciar Catálogo de Produtos"])
        UC06(["UC06: Gerenciar Clientes"])
    end

    EMP --- UC01
    EMP --- UC02
    EMP --- UC03
    EMP --- UC04
    EMP --- UC05
    EMP --- UC06

    UC03 -. "<<extend>>" .-> UC03A
    UC05 -. "<<include>>" .-> UC04
```

#### Diagrama de Casos de Uso — Módulo 2: Encomendas, Acompanhamento Público e Financeiro

```mermaid
flowchart LR
    EMP["Ator: Empreendedor"]
    CLI["Ator: Cliente Final"]
    WPP["Ator Secundário: WhatsApp (wa.me)"]

    subgraph Keryx_Mod2 ["Sistema Keryx — Encomendas e Financeiro"]
        UC07(["UC07: Registrar Encomenda"])
        UC07A(["UC07.1: Verificar Capacidade da Agenda"])
        UC08(["UC08: Atualizar Status e Confirmar Pagamento"])
        UC09(["UC09: Compartilhar Resumo via WhatsApp"])
        UC10(["UC10: Consultar Pedido pelo Link Público"])
        UC11(["UC11: Gerenciar Fluxo de Caixa e Dashboard"])
        UC11A(["UC11.1: Registrar Entrada Automática"])
        UC12(["UC12: Acompanhar Telemetria e Métricas de IHC"])
    end

    EMP --- UC07
    EMP --- UC08
    EMP --- UC11
    EMP --- UC12
    CLI --- UC10

    UC07 -. "<<include>>" .-> UC07A
    UC09 -. "<<extend>>" .-> UC07
    UC09 -. "<<extend>>" .-> UC08
    UC09 --- WPP
    UC08 -. "<<include>>" .-> UC11A
```

> **Dica para entrega em Word/PDF:** Caso o professor solicite diagramas em ferramenta UML dedicada (Astah, Draw.io ou PlantUML), os mesmos relacionamentos `<<include>>` e `<<extend>>` acima podem ser exportados em PNG mantendo exatamente os IDs `UC01` a `UC11`.

---

#### 2.1.1. Documentação dos casos de uso

##### 1. Caso de uso Cadastrar Loja e Autenticar Usuário (`UC01`)
* **1.1. Descrição:**  
  Permite que um empreendedor crie uma conta para sua loja no Keryx ou realize login com e-mail e senha para acessar o painel privado isolado (`loja_id`).  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* Nenhum.
* **1.2. Pré-condições:**  
  (1) O usuário possui acesso à internet e a um navegador compatível.  
  (2) O usuário está na tela pública de autenticação do sistema.
* **1.3. Fluxo de eventos:**  
  (1) O sistema exibe a tela de login com opção para alternar para "Criar Conta".  
  (2) O empreendedor informa e-mail e senha (ou preenche nome, nome da loja, e-mail e senha no cadastro) e aciona confirmar.  
  (3) O sistema valida o formato dos dados e verifica as credenciais no banco MySQL `{Validação de Credenciais}`.  
  (4) O sistema gera o token JWT contendo o identificador do usuário e seu `loja_id`.  
  (5) O sistema redireciona o empreendedor para o Dashboard principal da loja.
* **1.4. Pós-condições:**  
  (1) O empreendedor está autenticado perante o sistema com sessão ativa e dados isolados para sua loja.
* **1.5. Fluxos alternativos:**  
  **A1. Credenciais inválidas ou e-mail já cadastrado**  
  Em `{Validação de Credenciais}`, se o e-mail/senha não conferirem no login ou se o e-mail já existir no cadastro:  
  (1) O sistema exibe mensagem informativa de erro sem revelar dados sensíveis.  
  (2) O usuário permanece na tela de autenticação para corrigir os dados.

---

##### 2. Caso de uso Configurar Parâmetros da Loja (`UC02`)
* **2.1. Descrição:**  
  Permite ao empreendedor definir e atualizar os dados operacionais padrão do negócio: nome fantasia, WhatsApp comercial, chave Pix padrão, percentual padrão de sinal e capacidade máxima diária de encomendas.  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* Nenhum.
* **2.2. Pré-condições:**  
  (1) O empreendedor está autenticado no sistema (`UC01`).
* **2.3. Fluxo de eventos:**  
  (1) O empreendedor acessa o menu "Configurações da Loja".  
  (2) O sistema carrega os parâmetros atuais da loja a partir do banco de dados.  
  (3) O empreendedor altera os campos desejados e clica em "Salvar Configurações".  
  (4) O sistema valida os valores numéricos (percentual de sinal entre `0` e `100`, capacidade diária `>= 1`) `{Validação de Parâmetros}`.  
  (5) O sistema persiste os novos parâmetros no MySQL e exibe confirmação de sucesso.
* **2.4. Pós-condições:**  
  (1) Os novos parâmetros ficam ativos para cálculo padrão de novos pedidos, trava de agenda e exibição no link público.
* **2.5. Fluxos alternativos:**  
  **A1. Valor fora da faixa permitida**  
  Em `{Validação de Parâmetros}`, se o percentual de sinal ou limite diário for inválido:  
  (1) O sistema destaca o campo incorreto e impede o salvamento até a correção.

---

##### 3. Caso de uso Gerenciar Insumos (`UC03`)
* **3.1. Descrição:**  
  Permite cadastrar, consultar, editar preço e excluir insumos (ingredientes e embalagens), normalizando unidades de compra para unidade base e recalculando automaticamente as fichas técnicas afetadas.  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* Nenhum.
* **3.2. Pré-condições:**  
  (1) O empreendedor está autenticado no sistema (`UC01`).
* **3.3. Fluxo de eventos:**  
  (1) O empreendedor acessa o módulo "Insumos".  
  (2) O sistema lista os insumos da loja com unidade de compra, preço pago e custo por unidade base.  
  (3) O empreendedor aciona "Novo Insumo" ou "Editar" em um item existente.  
  (4) O empreendedor informa nome, categoria, unidade de compra (`kg`, `g`, `L`, `ml`, `un`), quantidade da embalagem e preço pago.  
  (5) O sistema converte para unidade base (`g`, `ml`, `un`) e calcula o custo unitário com precisão decimal `{Cálculo de Custo Unitário}`.  
  (6) O sistema salva o insumo e, caso tenha ocorrido alteração de preço em um insumo vinculado a receitas, recalcula os custos das fichas técnicas associadas (`UC03.1`).
* **3.4. Pós-condições:**  
  (1) O insumo fica atualizado no banco de dados.  
  (2) Produtos vinculados àquele insumo exibem custo atualizado e eventual alerta de margem baixa.
* **3.5. Fluxos alternativos:**  
  **A1. Exclusão de insumo vinculado a ficha técnica**  
  Ao tentar excluir um insumo que está em uso em alguma ficha técnica:  
  (1) O sistema bloqueia a exclusão definitiva e informa quais produtos dependem daquele insumo.

---

##### 4. Caso de uso Montar Ficha Técnica e Precificar Produto (`UC04`)
* **4.1. Descrição:**  
  Permite criar ou editar a composição de insumos de um produto, definindo rendimento, custos indiretos/embalagem e margem de lucro desejada para obter o preço de venda sugerido.  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* Nenhum.
* **4.2. Pré-condições:**  
  (1) O empreendedor está autenticado (`UC01`).  
  (2) Existem insumos previamente cadastrados (`UC03`).
* **4.3. Fluxo de eventos:**  
  (1) O empreendedor acessa a tela de criação/edição de produto e seleciona "Montar Ficha Técnica".  
  (2) O sistema exibe a lista de insumos disponíveis da loja.  
  (3) O empreendedor adiciona os insumos selecionando a quantidade usada na receita, informa o rendimento (ex.: `1` bolo ou `20` doces), percentual/valor de custos indiretos e margem de lucro desejada (%).  
  (4) O sistema calcula em tempo real: custo total da receita, custo unitário, preço de venda sugerido e lucro líquido unitário `{Cálculo da Ficha}`.  
  (5) O empreendedor confirma o preço sugerido (ou ajusta um preço final manual) e salva a ficha técnica.
* **4.4. Pós-condições:**  
  (1) A ficha técnica fica armazenada e vinculada ao produto para futuros recálculos e pedidos.
* **4.5. Fluxos alternativos:**  
  **A1. Rendimento igual ou menor que zero**  
  Em `{Cálculo da Ficha}`, se o rendimento informado for inválido (`<= 0`):  
  (1) O sistema solicita valor válido maior que zero antes de permitir salvar.

---

##### 5. Caso de uso Gerenciar Catálogo de Produtos (`UC05`)
* **5.1. Descrição:**  
  Permite cadastrar, listar, ativar/inativar e editar produtos disponíveis para venda sob encomenda, vinculados ou não a uma ficha técnica.  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* Nenhum.
* **5.2. Pré-condições:**  
  (1) O empreendedor está autenticado (`UC01`).
* **5.3. Fluxo de eventos:**  
  (1) O empreendedor acessa o menu "Produtos".  
  (2) O sistema exibe os produtos cadastrados com categoria, custo (se houver ficha), preço de venda e status (Ativo/Inativo).  
  (3) O empreendedor preenche ou atualiza nome, categoria, descrição padrão, preço de venda, prazo mínimo de antecedência (dias) e status, podendo incluir a ficha técnica (`UC04`).  
  (4) O sistema valida os campos obrigatórios e grava o produto no banco de dados.
* **5.4. Pós-condições:**  
  (1) Produtos ativos tornam-se selecionáveis na criação de novas encomendas.
* **5.5. Fluxos alternativos:**  
  **A1. Inativação de produto já presente em pedidos antigos**  
  (1) Caso o produto já possua pedidos históricos, o sistema recomenda apenas inativá-lo (soft-disable) preservando o histórico dos pedidos anteriores.

---

##### 6. Caso de uso Gerenciar Clientes (`UC06`)
* **6.1. Descrição:**  
  Permite cadastrar, buscar, editar clientes da loja e visualizar o histórico consolidado de encomendas e valor gasto por cliente.  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* Nenhum.
* **6.2. Pré-condições:**  
  (1) O empreendedor está autenticado (`UC01`).
* **6.3. Fluxo de eventos:**  
  (1) O empreendedor acessa o menu "Clientes".  
  (2) O sistema lista os clientes cadastrados com busca por nome ou WhatsApp.  
  (3) O empreendedor cadastra ou edita nome completo, telefone/WhatsApp, endereço padrão e observações.  
  (4) O sistema valida nome e telefone e salva os dados no MySQL.  
  (5) Ao selecionar um cliente, o sistema exibe seu histórico de encomendas e total já consumido.
* **6.4. Pós-condições:**  
  (1) O cliente fica disponível para associação imediata nos pedidos.
* **6.5. Fluxos alternativos:**  
  **A1. Telefone já cadastrado na loja**  
  (1) O sistema alerta que já existe cliente com o mesmo número de WhatsApp e oferece abrir o registro existente para evitar duplicidade.

---

##### 7. Caso de uso Registrar Encomenda com Verificação de Agenda (`UC07`)
* **7.1. Descrição:**  
  Permite registrar um novo orçamento ou encomenda para um cliente, verificando a capacidade produtiva da data selecionada, calculando totais e sinal, e gerando um link público exclusivo.  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* WhatsApp (`wa.me`) no fluxo estendido `UC09`.
* **7.2. Pré-condições:**  
  (1) O empreendedor está autenticado (`UC01`).  
  (2) Existe ao menos um cliente (`UC06`) e um produto ativo (`UC05`) cadastrados.
* **7.3. Fluxo de eventos:**  
  (1) O empreendedor aciona "Nova Encomenda".  
  (2) O empreendedor seleciona o cliente, a data e o horário de entrega/retirada.  
  (3) O sistema executa `UC07.1` contando as encomendas ativas da loja naquela data frente ao limite diário configurado `{Verificação de Capacidade}`.  
  (4) O empreendedor adiciona os itens do catálogo, quantidades, observações de personalização, frete e desconto.  
  (5) O sistema calcula valor total, valor do sinal (conforme percentual da loja ou editado) e saldo restante, gerando um código público único (`UUID`).  
  (6) O empreendedor confirma o salvamento; o sistema grava a encomenda com status inicial (*Orçamento* ou *Aguardando Sinal*) e disponibiliza o link público e o botão opcional de envio via WhatsApp (`UC09`).
* **7.4. Pós-condições:**  
  (1) A encomenda é adicionada à agenda da data escolhida e o link público torna-se acessível pelo cliente final.
* **7.5. Fluxos alternativos:**  
  **A1. Capacidade diária atingida**  
  Em `{Verificação de Capacidade}`, se o número de pedidos ativos na data já atingiu ou ultrapassou o limite diário da loja:  
  (1) O sistema exibe alerta de destaque informando a lotação do dia (ex.: *"5/5 vagas preenchidas"*), permitindo ao empreendedor escolher outra data ou confirmar explicitamente um encaixe excepcional.  
  **A2. Encomenda sem itens**  
  (1) Se o empreendedor tentar salvar sem ao menos 1 item, o sistema bloqueia a operação e solicita inclusão de item.

---

##### 8. Caso de uso Atualizar Status e Confirmar Pagamento (`UC08`)
* **8.1. Descrição:**  
  Permite alterar o status operacional da encomenda ao longo do fluxo produtivo e registrar o recebimento do sinal ou da quitação final, integrando automaticamente ao fluxo de caixa.  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* Nenhum.
* **8.2. Pré-condições:**  
  (1) O empreendedor está autenticado (`UC01`).  
  (2) A encomenda está cadastrada (`UC07`).
* **8.3. Fluxo de eventos:**  
  (1) O empreendedor abre uma encomenda na agenda ou listagem.  
  (2) O sistema exibe os detalhes do pedido, status atual e histórico de pagamentos (sinal / restante).  
  (3) O empreendedor seleciona novo status (`Orçamento -> Aguardando Sinal -> Confirmado -> Em Produção -> Pronto -> Entregue`) ou aciona "Confirmar Pagamento de Sinal" / "Confirmar Quitação".  
  (4) `{Verificação de Pagamento}` Caso seja confirmado um pagamento, o sistema registra data e valor recebido e inclui automaticamente uma receita vinculada no fluxo de caixa (`UC11.1`).  
  (5) O sistema salva a atualização e reflete imediatamente o novo status no link público (`UC10`).
* **8.4. Pós-condições:**  
  (1) Status atualizado na agenda e no link público.  
  (2) Lançamento financeiro de entrada criado no módulo financeiro sem duplicidade.
* **8.5. Fluxos alternativos:**  
  **A1. Cancelamento de encomenda**  
  (1) Caso o empreendedor altere o status para *Cancelado*, a encomenda deixa de ocupar vaga na contagem de capacidade da agenda daquela data.

---

##### 9. Caso de uso Compartilhar Resumo via WhatsApp (`UC09`)
* **9.1. Descrição:**  
  Gera automaticamente uma mensagem formatada com o resumo do pedido, valor do sinal, chave Pix e link público de acompanhamento, abrindo o WhatsApp (`wa.me`) direcionado ao número do cliente.  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* Sistema WhatsApp (`wa.me`).
* **9.2. Pré-condições:**  
  (1) A encomenda foi salva e possui link público (`UC07`) e cliente com telefone válido.
* **9.3. Fluxo de eventos:**  
  (1) O empreendedor clica no botão "Enviar no WhatsApp".  
  (2) O sistema monta a URL `https://wa.me/55{telefone}?text={mensagem_codificada}` contendo nome do cliente, itens, data, valor do sinal e link público.  
  (3) O sistema abre a URL em nova aba para que o empreendedor finalize o envio no WhatsApp Web ou App.
* **9.4. Pós-condições:**  
  (1) Mensagem pronta carregada na conversa com o cliente no WhatsApp.
* **9.5. Fluxos alternativos:**  
  **A1. Copiar mensagem manualmente**  
  (1) O sistema também oferece um botão "Copiar Texto e Link" caso o usuário prefira colar manualmente em outro canal (ex.: Instagram Direct).

---

##### 10. Caso de uso Consultar Pedido pelo Link Público (`UC10`)
* **10.1. Descrição:**  
  Permite que o cliente final visualize o resumo da sua encomenda, acompanhe o progresso por linha do tempo e copie a chave Pix da loja sem necessidade de login.  
  *Atores primários:* Cliente Final.  
  *Atores secundários:* Nenhum.
* **10.2. Pré-condições:**  
  (1) O pedido existe no sistema e possui um `codigo_publico` válido.
* **10.3. Fluxo de eventos:**  
  (1) O cliente final acessa a URL `/pedido/:codigo_publico`.  
  (2) O sistema consulta o pedido pelo código público `{Busca por Código}`.  
  (3) O sistema retorna apenas os dados públicos necessários (nome da loja, itens, quantidades, observações, data/hora de entrega, status atual, valor total, sinal pago/pendente e chave Pix).  
  (4) O cliente visualiza o status e pode clicar em "Copiar Chave Pix".
* **10.4. Pós-condições:**  
  (1) O cliente fica informado sobre o andamento e dados de pagamento da encomenda, sem exposição de custos internos da loja.
* **10.5. Fluxos alternativos:**  
  **A1. Código público inexistente**  
  Em `{Busca por Código}`, se o código não existir:  
  (1) O sistema exibe página amigável informando que o pedido não foi localizado e encerra o fluxo.

---

##### 11. Caso de uso Gerenciar Fluxo de Caixa e Consultar Dashboard (`UC11`)
* **11.1. Descrição:**  
  Permite lançar despesas ou receitas manuais, filtrar o fluxo de caixa por período e visualizar indicadores operacionais e financeiros consolidados no Dashboard.  
  *Atores primários:* Empreendedor.  
  *Atores secundários:* Nenhum.
* **11.2. Pré-condições:**  
  (1) O empreendedor está autenticado (`UC01`).
* **11.3. Fluxo de eventos:**  
  (1) O empreendedor acessa o "Dashboard" ou o módulo "Financeiro".  
  (2) O sistema consulta entradas automáticas (sinais e quitações de encomendas), lançamentos manuais e entregas próximas da semana.  
  (3) O sistema calcula faturamento bruto, total de despesas, saldo líquido do período e exibe gráficos e alertas de pedidos pendentes de sinal.  
  (4) Caso deseje, o empreendedor aciona "Novo Lançamento", informa tipo (Entrada/Saída), descrição, categoria, valor e data, e salva.
* **11.4. Pós-condições:**  
  (1) Indicadores financeiros e listagem de movimentações atualizados no painel.
* **11.5. Fluxos alternativos:**  
  **A1. Tentativa de editar entrada automática de pedido diretamente**  
  (1) Entradas geradas automaticamente por pagamento de pedido são exibidas como vínculo do pedido correspondente, orientando o usuário a ajustar o pagamento na tela do pedido para manter consistência contábil.

---

#### 2.1.2. Documentação dos atores

##### 1. Ator Empreendedor
* **1.1. Descrição:**  
  Representa o proprietário ou gestor do negócio sob encomenda (confeitaria, doceria, marmitaria ou ateliê) cadastrado no Keryx. É o ator principal das operações administrativas, financeiras e de produção.
* **1.2. Responsabilidades:**  
  (1) Cadastrar e manter atualizados os parâmetros da loja (chave Pix, capacidade diária, percentual de sinal).  
  (2) Cadastrar insumos, atualizar preços e montar fichas técnicas dos produtos.  
  (3) Gerenciar catálogo de produtos e cadastro de clientes.  
  (4) Registrar encomendas, controlar ocupação da agenda e atualizar status e pagamentos.  
  (5) Lançar despesas e acompanhar o desempenho financeiro no dashboard.
* **1.3. Ambiente Físico:**  
  Cozinha artesanal, ateliê, escritório doméstico ou balcão de atendimento, acessando via smartphone ou computador com internet.
* **1.4. Número e Tipo:**  
  Cada conta/loja assinante do Keryx possui 1 ator Empreendedor principal (suportando múltiplas lojas independentes na plataforma SaaS).
* **1.5. Frequência de uso:**  
  Uso diário contínuo (múltiplas vezes ao dia para consultar entregas, responder orçamentos e atualizar status).

##### 2. Ator Cliente Final
* **2.1. Descrição:**  
  Representa o consumidor que solicita uma encomenda à loja usuária do Keryx. Interage exclusivamente de forma passiva/consultiva por meio de link público exclusivo.
* **2.2. Responsabilidades:**  
  (1) Conferir os itens, quantidades, observações e data/horário de entrega no orçamento gerado.  
  (2) Copiar a chave Pix exibida na página pública para pagamento do sinal ou quitação.  
  (3) Acompanhar a evolução do status do seu pedido pela linha do tempo pública.
* **2.3. Ambiente Físico:**  
  Qualquer local com acesso à internet via smartphone ou computador.
* **2.4. Número e Tipo:**  
  Número ilimitado por loja; proporcional à carteira de pedidos de cada empreendedor.
* **2.5. Frequência de uso:**  
  Esporádico por compra (em média de 1 a 4 consultas entre a aprovação do orçamento e a retirada/entrega do pedido).

##### 3. Ator Sistema WhatsApp (`wa.me`) *(Ator Secundário / Interface Externa)*
* **3.1. Descrição:**  
  Serviço externo acionado via Deep Link oficial (`https://wa.me/...`) pelo navegador do empreendedor para abrir a janela de conversa já preenchida com o cliente final.
* **3.2. Responsabilidades:**  
  (1) Receber o número de telefone e a mensagem pré-formatada via URL e apresentá-la pronta para envio pelo usuário no aplicativo ou WhatsApp Web.
* **3.3. Ambiente Físico:**  
  Dispositivo móvel ou navegador desktop do Empreendedor.
* **3.4. Número e Tipo:**  
  1 instância de integração por requisição de compartilhamento.
* **3.5. Frequência de uso:**  
  Acionado sob demanda a cada novo orçamento gerado ou atualização relevante de pedido.

---

### 2.2. Requisitos funcionais

| ID do Requisito | Descrição | Caso de Uso Relacionado |
| :--- | :--- | :--- |
| **RF001** | O sistema deverá permitir o cadastro de nova loja/usuário com nome do responsável, nome da loja, e-mail e senha. | `UC01` |
| **RF002** | O sistema deverá autenticar o usuário via e-mail e senha, retornando token JWT vinculado ao `loja_id`. | `UC01` |
| **RF003** | O sistema deverá permitir configurar nome da loja, telefone WhatsApp, chave Pix, percentual padrão de sinal e capacidade máxima diária de pedidos. | `UC02` |
| **RF004** | O sistema deverá permitir o CRUD de insumos informando nome, categoria, unidade de compra (`kg`, `g`, `L`, `ml`, `un`), quantidade da embalagem e preço pago. | `UC03` |
| **RF005** | O sistema deverá converter automaticamente a unidade de compra do insumo para unidade base (`g`, `ml`, `un`) e calcular seu custo unitário. | `UC03` |
| **RF006** | Ao atualizar o preço de um insumo, o sistema deverá recalcular automaticamente o custo de todas as fichas técnicas que o utilizam e sinalizar produtos cuja margem real ficou abaixo da meta. | `UC03` |
| **RF007** | O sistema deverá permitir montar ficha técnica vinculada a um produto, informando insumos, quantidades usadas, rendimento, custos indiretos e margem desejada (%). | `UC04` |
| **RF008** | O sistema deverá calcular automaticamente custo total da receita, custo unitário e preço de venda sugerido, permitindo edição manual do preço final. | `UC04` |
| **RF009** | O sistema deverá permitir o CRUD e ativação/inativação de produtos do catálogo sob encomenda. | `UC05` |
| **RF010** | O sistema deverá permitir o CRUD de clientes (nome, WhatsApp, endereço e observações) e exibir o histórico de pedidos e total comprado por cliente. | `UC06` |
| **RF011** | O sistema deverá permitir registrar encomendas selecionando cliente, data/hora de entrega, itens do catálogo, observações de personalização, frete e desconto. | `UC07` |
| **RF012** | Ao selecionar uma data de entrega, o sistema deverá contar os pedidos ativos daquela data e alertar quando o limite diário configurado da loja for atingido ou excedido. | `UC07` |
| **RF013** | O sistema deverá calcular automaticamente valor total da encomenda, valor do sinal (conforme percentual) e saldo restante, gerando um código público único (`UUID`). | `UC07` |
| **RF014** | O sistema deverá permitir atualizar o status da encomenda no ciclo (`Orçamento`, `Aguardando Sinal`, `Confirmado`, `Em Produção`, `Pronto`, `Entregue`, `Cancelado`). | `UC08` |
| **RF015** | O sistema deverá permitir confirmar o pagamento do sinal e da quitação restante da encomenda, registrando data e valor pago. | `UC08` |
| **RF016** | Ao confirmar um pagamento de sinal ou quitação em uma encomenda, o sistema deverá gerar automaticamente um lançamento de entrada correspondente no fluxo de caixa. | `UC08`, `UC11` |
| **RF017** | O sistema deverá gerar um link `wa.me` com mensagem pré-formatada contendo resumo da encomenda, valor do sinal/restante e link público do pedido. | `UC09` |
| **RF018** | O sistema deverá disponibilizar rota pública (`/pedido/:codigo_publico`) exibindo itens, data combinada, linha do tempo do status, valores, chave Pix da loja e botão de cópia rápida. | `UC10` |
| **RF019** | O sistema deverá permitir o lançamento manual de despesas e receitas no módulo financeiro, filtráveis por período e categoria. | `UC11` |
| **RF020** | O sistema deverá exibir um Dashboard com faturamento, despesas, lucro líquido do período, encomendas pendentes de sinal e agenda de entregas próximas. | `UC11` |
| **RF021** | O sistema deverá registrar eventos de telemetria e navegação do usuário (telas visitadas, cliques em ações críticas, modais abertos e tempo de permanência) e exibir um painel consolidado de métricas de IHC com exportação em CSV e JSON. | `UC12` |

---

### 2.3. Requisitos não funcionais

| ID do Requisito | Categoria (ISO 25010) | Descrição | Caso de Uso Relacionado |
| :--- | :--- | :--- | :--- |
| **RNF001** | **Segurança (Confidencialidade)** | As senhas dos usuários deverão ser armazenadas exclusivamente em hash criptográfico utilizando `bcrypt` (custo mínimo 10). | `UC01` |
| **RNF002** | **Segurança (Autenticidade / Isolamento)** | Todas as rotas privadas da API deverão exigir token JWT válido e filtrar obrigatoriamente os registros pelo `loja_id` autenticado (isolamento multi-tenant). | `UC01`–`UC08`, `UC11` |
| **RNF003** | **Segurança (Privacidade / LGPD)** | A rota pública `/pedido/:codigo_publico` nunca deverá retornar custos de ficha técnica, margem de lucro ou dados de outros clientes/pedidos da loja. | `UC10` |
| **RNF004** | **Confiabilidade (Integridade)** | Todos os valores monetários e quantidades fracionadas deverão utilizar tipos decimais exatos no MySQL (`DECIMAL(10,2)` / `DECIMAL(10,4)`) e aritmética decimal exata no código (sem erros de ponto flutuante). | `UC03`, `UC04`, `UC07`, `UC08`, `UC11` |
| **RNF005** | **Confiabilidade (Atomicidade)** | Operações compostas (como criar pedido com itens, ou confirmar pagamento + criar entrada no fluxo de caixa) deverão ser executadas dentro de transações SQL (`BEGIN/COMMIT/ROLLBACK`). | `UC07`, `UC08` |
| **RNF006** | **Eficiência de Desempenho** | As requisições de listagem e consulta da API deverão responder em tempo inferior a `500 ms` em ambiente padrão para até 10.000 registros por loja, utilizando índices adequados nas chaves estrangeiras e datas. | `UC03`–`UC11` |
| **RNF007** | **Usabilidade (Responsividade)** | Todas as telas administrativas e a página pública do pedido deverão ser responsivas (*mobile-first*), utilizáveis sem rolagem horizontal em telas a partir de `360 px` de largura. | `UC01`–`UC11` |
| **RNF008** | **Compatibilidade** | A interface web deverá funcionar corretamente nas versões atuais dos navegadores Google Chrome, Microsoft Edge, Firefox e Safari mobile. | `UC01`–`UC11` |
| **RNF009** | **Manutenibilidade** | O código-fonte deverá ser escrito em TypeScript estrito, com validação de entrada via esquemas (`Zod`) na API e arquitetura separada em camadas (rotas, controladores, serviços, repositórios). | Todos |
| **RNF010** | **Testabilidade** | As regras críticas de negócio (conversão de unidades, cálculo de ficha técnica e validação de capacidade diária) deverão possuir testes unitários automatizados executáveis via `Vitest`. | `UC03`, `UC04`, `UC07` |

---

### 2.4. Protótipos do software

#### 2.4.1. Protótipos de telas

> Os wireframes abaixo representam a estrutura visual planejada para as 10 telas do MVP e seus elementos de interface, servindo de referência direta para a implementação em React + Tailwind CSS e para o modelo de navegação da seção `2.4.2`.

##### Tela 01 — Autenticação (Login e Cadastro da Loja)
```text
+-------------------------------------------------------+
|  [Logo Keryx]   Gestão de Encomendas e Precificação   |
+-------------------------------------------------------+
|              ( Entrar )   |   ( Criar Conta )         |
|                                                       |
|   E-mail:      [ camila@doces.com                ]    |
|   Senha:       [ ••••••••••••                    ]    |
|   (No cadastro: + Nome completo, + Nome da loja)      |
|                                                       |
|   [             Acessar minha loja               ]    |
+-------------------------------------------------------+
```
* **Elementos:** abas de alternância *Entrar / Criar Conta*, campos de texto com validação imediata, botão principal de submissão e área de feedback de erro.

##### Tela 02 — Dashboard Operacional e Financeiro
```text
+-------------------------------------------------------------------+
| [Keryx]  Dashboard | Encomendas | Produtos | Insumos | Financeiro |
+-------------------------------------------------------------------+
| Filtro: [ Este Mês v ]                        [ + Nova Encomenda ]|
| +---------------+ +---------------+ +---------------+ +----------+|
| | Faturamento   | | Despesas      | | Lucro Líquido | | A Receber||
| | R$ 4.820,00   | | R$ 1.650,00   | | R$ 3.170,00   | | R$ 640,00||
| +---------------+ +---------------+ +---------------+ +----------+|
|                                                                   |
| Próximas Entregas (Semana)        | Alertas de Margem / Sinais    |
| - Sáb 14:00 | Rafael M. | [Confirm]| ! Bolo Ninho: margem < 30%   |
| - Sáb 16:30 | Ana C.    | [Aguard.]| ! 2 pedidos aguardando sinal |
+-------------------------------------------------------------------+
```
* **Elementos:** barra lateral/superior de navegação fixa, seletor de período, atalho rápido `+ Nova Encomenda`, 4 cards de KPIs financeiros, lista de entregas urgentes e quadro de alertas operacionais.

##### Tela 03 — Gestão de Insumos
```text
+-------------------------------------------------------------------+
| Insumos & Embalagens                          [ + Novo Insumo ]   |
| Buscar: [ Leite condensado...              ]  Categoria: [Todos v]|
+-------------------------------------------------------------------+
| Nome             | Compra      | Preço Pago | Custo Base | Ações  |
| Leite Cond. 395g | 395 g       | R$ 6,49    | R$ 0,016/g | [Ed][X]|
| Choc. Nobre 1kg  | 1 kg (1000g)| R$ 54,90   | R$ 0,055/g | [Ed][X]|
| Caixa Bolo 25cm  | 10 un       | R$ 38,00   | R$ 3,80/un | [Ed][X]|
+-------------------------------------------------------------------+
```
* **Elementos:** campo de busca, filtro por categoria, botão `+ Novo Insumo`, tabela exibindo o custo normalizado por unidade base e modal/formulário de edição rápida de preço (que aciona o recálculo em cascata).

##### Tela 04 — Ficha Técnica e Precificação
```text
+-------------------------------------------------------------------+
| Ficha Técnica: Bolo Vulcão de Ninho (1,5 kg)                      |
+-------------------------------------------------------------------+
| Rendimento: [ 1 ] [ un ]  | Custos Indiretos (%): [ 15 ]          |
| Margem Desejada (%): [ 45 ]                                       |
|                                                                   |
| Ingredientes / Embalagens da Receita:         [ + Adicionar Item ]|
| - Chocolate Branco (300 g)  ->  R$ 16,47                     [X]  |
| - Leite Condensado (790 g)  ->  R$ 12,98                     [X]  |
| - Caixa Bolo 25cm  (1 un)   ->  R$ 3,80                      [X]  |
|                                                                   |
| +---------------------------------------------------------------+ |
| | Custo Total: R$ 38,24 | Preço Sugerido: R$ 69,53              | |
| | Preço Final Adotado: [ 75,00 ]  -> Lucro Est.: R$ 36,76 (49%) | |
| +---------------------------------------------------------------+ |
|                                [ Voltar ]   [ Salvar Ficha ]      |
+-------------------------------------------------------------------+
```
* **Elementos:** campos de rendimento e custos indiretos, seletor dinâmico de insumos com cálculo instantâneo de subtotal, painel resumo comparando preço sugerido vs. preço adotado e botões de salvar/voltar.

##### Tela 05 — Catálogo de Produtos
```text
+-------------------------------------------------------------------+
| Catálogo de Produtos                           [ + Novo Produto ] |
+-------------------------------------------------------------------+
| Produto               | Categoria | Custo    | Preço    | Status  |
| Bolo Vulcão Ninho     | Bolos     | R$ 38,24 | R$ 75,00 | [Ativo] |
| Kit 50 Docinhos       | Doces     | R$ 28,10 | R$ 65,00 | [Ativo] |
+-------------------------------------------------------------------+
| Clique em "Editar Ficha" abre a Tela 04 vinculada ao produto.     |
+-------------------------------------------------------------------+
```
* **Elementos:** lista de produtos com badge de alerta caso haja margem defasada, interruptor Ativo/Inativo, atalho direto para a Ficha Técnica (`Tela 04`) e botão `+ Novo Produto`.

##### Tela 06 — Gestão de Clientes e Histórico
```text
+-------------------------------------------------------------------+
| Clientes                                       [ + Novo Cliente ] |
| Buscar nome ou WhatsApp: [ Rafael...                           ]  |
+-------------------------------------------------------------------+
| Nome          | WhatsApp        | Pedidos | Total Comprado        |
| Rafael Mendes | (11) 99999-1111 | 4       | R$ 680,00  [Ver Hist.]|
+-------------------------------------------------------------------+
```
* **Elementos:** barra de busca, botão de cadastro rápido, listagem com total gasto e painel lateral/modal exibindo os pedidos anteriores e observações do cliente.

##### Tela 07 — Agenda e Listagem de Encomendas
```text
+-------------------------------------------------------------------+
| Agenda de Encomendas                          [ + Nova Encomenda ]|
| Filtro Data: [ 14/11/2026 ] (4/5 vagas)  Status: [ Todos v ]      |
+-------------------------------------------------------------------+
| #104 | Rafael Mendes | 14/11 14:00 | R$ 150,00 | [Confirmado]     |
|      | Sinal: Pago (R$ 75) | Restante: R$ 75   | [Abrir] [WPP]    |
| #105 | Ana Clara     | 14/11 17:00 | R$ 90,00  | [Aguard. Sinal]  |
|      | Sinal: Pendente     |                   | [Abrir] [WPP]    |
+-------------------------------------------------------------------+
```
* **Elementos:** indicador de lotação da data selecionada (ex.: `4/5 vagas`), filtros de status/data, cartões/linhas de pedidos com situação do sinal, botão de detalhe (`Tela 08`) e atalho direto para WhatsApp (`wa.me`).

##### Tela 08 — Cadastro e Detalhes da Encomenda
```text
+-------------------------------------------------------------------+
| Encomenda #104                                 Status: [Confirmado]|
+-------------------------------------------------------------------+
| Cliente: [ Rafael Mendes v ]   Data/Hora: [ 14/11/2026 ] [ 14:00 ]|
| [!] Capacidade do dia: 4 de 5 encomendas ocupadas                 |
|                                                                   |
| Itens:                                            [ + Add Produto ]|
| - 2x Bolo Vulcão Ninho (Obs: Topo azul)  | R$ 150,00         [X]  |
|                                                                   |
| Total: R$ 150,00 | Sinal (50%): R$ 75,00 | Restante: R$ 75,00     |
| [v] Sinal Pago (11/11)     [ ] Confirmar Quitação                 |
|                                                                   |
| Link Público: .../pedido/a8f9c2  [Copiar Link] [Enviar WhatsApp]  |
|                                [ Voltar ]   [ Salvar Encomenda ]  |
+-------------------------------------------------------------------+
```
* **Elementos:** seletor de cliente e data com badge em tempo real da capacidade diária, tabela de itens com campo de personalização, botões de confirmação de sinal/quitação, exibição do link público com cópia e botão `wa.me`.

##### Tela 09 — Página Pública do Pedido (`/pedido/:codigo_publico`)
```text
+-------------------------------------------+
|   Confeitaria da Camila (via Keryx)       |
|   Pedido #104 — Rafael Mendes             |
+-------------------------------------------+
| Status: (●) Orçamento -> (●) Confirmado   |
|         -> ( ) Produção -> ( ) Pronto     |
|                                           |
| Entrega: 14/11/2026 às 14:00              |
| Itens:                                    |
| • 2x Bolo Vulcão Ninho (Topo azul)        |
|                                           |
| Total: R$ 150,00                          |
| Sinal (50%): R$ 75,00 [PAGO]              |
| Saldo na entrega: R$ 75,00                |
|                                           |
| Chave Pix: camila@doces.com               |
| [          Copiar Chave Pix             ] |
+-------------------------------------------+
```
* **Elementos:** cabeçalho com nome da loja, linha do tempo visual do status, lista de itens sem dados internos de custo, resumo financeiro transparente e botão de cópia rápida da chave Pix.

##### Tela 10 — Fluxo de Caixa e Configurações da Loja
```text
+-------------------------------------------------------------------+
| Financeiro (Fluxo de Caixa)                   [ + Novo Lançamento]|
| Período: [ Novembro/2026 v ]  Tipo: [ Todos v ]                   |
+-------------------------------------------------------------------+
| Data  | Tipo    | Descrição                  | Origem  | Valor    |
| 11/11 | Entrada | Sinal Pedido #104 (Rafael) | Auto    | +R$ 75,00|
| 10/11 | Saída   | Compra Atacadão Insumos    | Manual  | -R$240,00|
+-------------------------------------------------------------------+
| Aba/Rota [Configurações da Loja]: Nome, WhatsApp, Pix, Sinal %,   |
| Capacidade Máxima Diária -> [ Salvar Configurações ]              |
+-------------------------------------------------------------------+
```
* **Elementos:** tabela de movimentações financeiras distinguindo entradas automáticas de pedidos e lançamentos manuais, modal `+ Novo Lançamento` e seção de Configurações Gerais da Loja.

---

#### 2.4.2. Modelo de navegação

O diagrama de atividade UML abaixo descreve os caminhos navegáveis entre as telas planejadas (`Tela 01` a `Tela 10`) a partir das ações e eventos disparados pelos usuários.

```mermaid
flowchart TD
    Start(("Início")) --> T01["Tela 01: Login / Cadastro"]
    Start -->|"acessa URL /pedido/:codigo"| T09["Tela 09: Página Pública do Pedido"]

    T01 -->|"autentica com sucesso"| T02["Tela 02: Dashboard"]
    T02 -->|"clica em Sair"| End(("Fim"))

    T02 -->|"menu Insumos"| T03["Tela 03: Gestão de Insumos"]
    T02 -->|"menu Produtos"| T05["Tela 05: Catálogo de Produtos"]
    T02 -->|"menu Clientes"| T06["Tela 06: Gestão de Clientes"]
    T02 -->|"menu Encomendas"| T07["Tela 07: Agenda e Encomendas"]
    T02 -->|"atalho Nova Encomenda"| T08["Tela 08: Cadastro/Detalhe Encomenda"]
    T02 -->|"menu Financeiro / Config"| T10["Tela 10: Fluxo de Caixa e Configurações"]

    T05 -->|"clica em Montar/Editar Ficha"| T04["Tela 04: Ficha Técnica e Precificação"]
    T04 -->|"Salvar ou Voltar"| T05

    T07 -->|"Nova Encomenda ou Abrir Pedido"| T08
    T08 -->|"Salvar ou Voltar"| T07
    T08 -->|"abre Link Público para pré-visualizar"| T09

    T03 -->|"menu Dashboard"| T02
    T05 -->|"menu Dashboard"| T02
    T06 -->|"menu Dashboard"| T02
    T07 -->|"menu Dashboard"| T02
    T10 -->|"menu Dashboard"| T02

    T09 -->|"fecha navegador"| End
```

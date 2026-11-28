# Laboratório de Engenharia de Software

## Keryx — Gestão Inteligente de Encomendas e Precificação

**Equipe:** Projeto Individual  

| Nome | RA |
| :--- | :--- |
| Bárbara V. Silva | [Inserir RA] |

---

## Relatório de andamento do projeto

**Aluno:** Bárbara V. Silva · **RA:** [Inserir RA]

| Data inicial | Data final | Horas | Descrição sucinta das atividades |
| :--- | :--- | :---: | :--- |
| 11/11/2026 | 11/11/2026 | 3h | Definição do tema comercial (SaaS Keryx), análise de mercado e levantamento inicial de escopo. |
| 12/11/2026 | 12/11/2026 | 4h | Elaboração do Documento de Visão e Escopo (Canvas SEBRAE, personas, cenários e features) e Requisitos (Casos de Uso, RFs, RNFs e Navegação). |
| | | | |
| | | | |
| | | | |

---

## Sumário

1. Visão e Escopo do Projeto  
   1.1. Descrição do problema  
        1.1.1. Contexto do projeto  
        1.1.2. Stakeholders  
        1.1.3. Usuários  
        1.1.4. Premissas  
        1.1.5. Riscos (Complemento de Gestão)  
   1.2. Visão da solução  
        1.2.1. Declaração de visão  
        1.2.2. Cenários de utilização do sistema  
        1.2.3. Features do produto  

---

## 1. Visão e Escopo do Projeto

### 1.1. Descrição do problema

#### 1.1.1. Contexto do projeto

Microempreendedores e pequenos negócios que produzem **sob encomenda** — como confeitarias artesanais, docerias, marmitarias fitness e ateliês de produtos personalizados — enfrentam um gargalo operacional e financeiro recorrente: a gestão diária é realizada de forma fragmentada entre conversas de WhatsApp, cadernos de papel e planilhas isoladas.

Historicamente, esses empreendedores iniciam suas operações de maneira informal, focados na qualidade artesanal do produto. Conforme o volume de pedidos cresce, o controle manual entra em colapso e gera quatro problemas críticos:
1. **Precificação empírica e prejuízo oculto:** muitos produtores calculam o preço multiplicando o custo aproximado dos ingredientes por um fator fixo ("multiplicar por 3"), ignorando perdas, embalagens, custos indiretos e altas frequentes no preço dos insumos.
2. **Descontrole de agenda e capacidade produtiva:** sem uma visão consolidada das entregas por data, ocorre sobrecarga em fins de semana e datas comemorativas, gerando atrasos ou perda de qualidade.
3. **Inadimplência e desistência de última hora:** a ausência de controle estruturado do pagamento de sinal (ex.: 50% na confirmação) faz com que o produtor compre insumos e inicie a produção sem garantia financeira.
4. **Falta de visibilidade de lucro real:** receitas e despesas pessoais ou de compras se misturam, impedindo o dono do negócio de saber qual foi sua margem líquida real no mês.

##### Outros projetos existentes e motivo de criação do Keryx

| Alternativa Atual | Como Atua Hoje | Por que Não Resolve Adequadamente |
| :--- | :--- | :--- |
| **WhatsApp + Caderno / Planilhas** | Anotação manual de encomendas e contas soltas. | Alta taxa de erro humano, sem histórico pesquisável, sem alerta de capacidade diária e retrabalho manual sempre que um insumo sobe de preço. |
| **Apps de Delivery (iFood, Rappi)** | Marketplace e entregas imediatas. | Comissões elevadas (12% a 27%), foco em pronta entrega e incompatibilidade com encomendas agendadas com personalização e pagamento de sinal. |
| **ERPs Genéricos (Bling, Conta Azul, Omie)** | Gestão fiscal, estoque e contabilidade corporativa. | Complexidade e custo mensal altos para MEIs e autônomos; não possuem ficha técnica por rendimento culinário/artesanal nem link direto de orçamento para cliente final. |
| **Cardápios Digitais Simples (Goomer, Anota AI)** | Catálogo online conectado ao WhatsApp. | Voltados a restaurantes de giro rápido; não controlam limite diário de produção artesanal nem ciclo fracionado de sinal + quitação. |

**Decisão de construir o Keryx:** criar o **Keryx** como uma plataforma web **SaaS (Software as a Service)** preenche exatamente essa lacuna do mercado brasileiro, unindo em uma única interface simples: **precificação automática por ficha técnica**, **trava de capacidade na agenda de encomendas**, **link público de orçamento com chave Pix para sinal** e **fluxo de caixa simplificado**. Além de atender integralmente aos objetivos acadêmicos (modelagem UML, banco relacional MySQL e engenharia de requisitos), o sistema nasce estruturado para futura comercialização por assinatura mensal.

##### Business Model Canvas (Modelo SEBRAE — Justificativa do Produto)

| Bloco | Definição para o Keryx |
| :--- | :--- |
| **Segmentos de Clientes** | Confeitarias artesanais, docerias, marmitarias sob encomenda, padarias caseiras e pequenos ateliês de personalizados (MEIs e autônomos no Brasil). |
| **Proposta de Valor** | Eliminar prejuízos com precificação automática (ficha técnica), evitar furos de agenda por limite diário de produção, profissionalizar o atendimento com link público de pedido/Pix e revelar o lucro real do mês em minutos. |
| **Canais** | Instagram/TikTok (conteúdo educativo de precificação), grupos e comunidades de confeiteiras/empreendedoras, indicação boca a boca, SEO e página de vendas própria. |
| **Relacionamento com Clientes** | Onboarding guiado na plataforma, suporte humanizado via WhatsApp/chat, base de ajuda e comunidade de usuárias. |
| **Fontes de Receita** | **SaaS por assinatura mensal:**<br>• *Trial / Gratuito:* até 15 encomendas/mês;<br>• *Plano Essencial (R\$ 39,90/mês):* pedidos ilimitados, ficha técnica, agenda com trava e link público;<br>• *Plano Pro (R\$ 79,90/mês):* múltiplos atendentes, catálogo online, alertas automáticos e assistente de IA (Fase 2). |
| **Recursos Principais** | Aplicação web (React/TypeScript + Node.js/TypeScript + MySQL), infraestrutura cloud, marca e domínio Keryx, modelos prontos de ficha técnica. |
| **Atividades-Chave** | Desenvolvimento contínuo do software, segurança e disponibilidade multi-tenant dos dados, aquisição de clientes e suporte. |
| **Parcerias Principais** | Professores e influenciadores de confeitaria/gastronomia, fornecedores de embalagens/insumos, contabilidades para MEI e gateways Pix (Fase 2). |
| **Estrutura de Custos** | Hospedagem de aplicação e MySQL gerenciado, domínio/SSL, monitoramento, taxas de gateway de assinatura e marketing digital (pós-MVP). |

---

#### 1.1.2. Stakeholders

| Stakeholder | Grupo / Título | Necessidades |
| :--- | :--- | :--- |
| **Empreendedor / Produtor Sob Encomenda** | Proprietário(a) do negócio (Cliente pagante do SaaS). | Precificar produtos com segurança, controlar prazos de entrega sem estourar a capacidade, formalizar orçamentos com recebimento de sinal e enxergar o lucro mensal. |
| **Cliente Final** | Comprador da encomenda. | Visualizar claramente itens, personalizações, data combinada, valor de sinal/restante, chave Pix e status atualizado do pedido sem precisar criar conta. |
| **Desenvolvedora / Mantenedora** | Bárbara V. Silva (Idealizadora e única desenvolvedora). | Manter escopo enxuto e viável para entrega no semestre letivo, com arquitetura multi-tenant (`loja_id`) limpa, segura e preparada para comercialização futura. |
| **Docente Avaliador** | Prof. Marco Antonio Furlan de Souza (FATEC SCS). | Verificar aderência rigorosa ao processo de Engenharia de Software (Visão e Escopo, SRS, UML, DER MySQL, testes e sistema executável). |

---

#### 1.1.3. Usuários

Os usuários finais do sistema são divididos em **dois papéis principais**:

1. **Administrador / Empreendedor (Usuário Autenticado):** acessa o painel privado da sua loja para cadastrar insumos, montar fichas técnicas, gerenciar produtos, clientes, encomendas, agenda diária e fluxo de caixa.
2. **Cliente Final (Usuário Público via Link):** acessa exclusivamente a página pública do seu pedido por meio de um código único na URL, sem autenticação, para conferir detalhes, copiar a chave Pix e acompanhar o andamento da produção.

##### Personas

###### Persona 1 — Camila Souza (Administradora / Confeiteira Artesanal)
* **Personalização:** 29 anos, mora em São Caetano do Sul (SP), mãe de um filho, trabalha em cozinha própria em casa e divulga seus bolos e doces no Instagram.
* **Informações sobre o trabalho:** produz sob encomenda de 15 a 40 pedidos semanais, com forte concentração às sextas e sábados. Atende clientes pelo WhatsApp entre uma etapa de produção e outra.
* **Relevância:** precisa recalcular rapidamente o custo dos bolos quando ingredientes como chocolate e leite condensado sobem, impedir que pedidos ultrapassem sua capacidade diária e enviar um link profissional para o cliente pagar o sinal de 50% via Pix.
* **Educação:** Ensino Médio completo e cursos livres de confeitaria; usa muito o celular e aplicativos bancários, mas tem dificuldade com planilhas extensas e sistemas contábeis complexos.

###### Persona 2 — Rafael Mendes (Cliente Final)
* **Personalização:** 34 anos, analista administrativo, mora no ABC Paulista e costuma encomendar kits de festa e doces para aniversários e eventos corporativos.
* **Informações sobre o trabalho:** trabalha em horário comercial e resolve compras pessoais pelo celular no intervalo do almoço ou à noite.
* **Relevância:** quer ter segurança de que sabor, massa, quantidade e horário de retirada foram anotados corretamente, copiar rapidamente a chave Pix do sinal e acompanhar se a encomenda já está em produção ou pronta para retirada.
* **Educação:** Superior completo; habituado a compras online, valoriza clareza e rapidez sem precisar baixar aplicativo ou criar cadastro para uma encomenda pontual.

---

#### 1.1.4. Premissas

* **Recursos:** todo o levantamento, modelagem, codificação, testes e documentação serão executados individualmente por 1 desenvolvedora, utilizando computador pessoal e ferramentas gratuitas/open-source.
* **Orçamento:** durante a disciplina acadêmica o projeto terá custo zero de APIs pagas ou licenças; integrações pagas (gateway Pix automático, API oficial WhatsApp Business) serão contratadas apenas na fase comercial pós-semestre.
* **Escopo:** o escopo do MVP definido na seção `1.2.3` é fechado para garantir qualidade e conclusão dentro do semestre; funcionalidades extras ficam registradas como evolução comercial (Fase 2).
* **Tecnologia:** o sistema será uma aplicação web responsiva desenvolvida em **React + TypeScript** (frontend), **Node.js + Express + TypeScript** (backend) e **MySQL** (banco de dados relacional).

---

#### 1.1.5. Riscos *(Complemento conforme slides da disciplina)*

| ID | Risco | Prob. (1–5) | Impacto (1–5) | Prioridade | Ações de Mitigação |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **R01** | **Atraso no cronograma por desenvolvimento individual.** | 4 | 5 | **20** | Trabalhar em sprints semanais curtas, priorizando o núcleo de negócio (ficha técnica + pedidos + agenda) antes de melhorias visuais secundárias. |
| **R02** | **Aumento de escopo (*Scope Creep*)** com integrações externas complexas. | 4 | 4 | **16** | Manter disparo automático de WhatsApp e webhook bancário fora do MVP; utilizar link `wa.me` e exibição da chave Pix no MVP. |
| **R03** | **Erros de cálculo decimal ou conversão de unidades** (`g`/`kg`, `ml`/`L`). | 3 | 5 | **15** | Normalizar unidades base no MySQL (`DECIMAL`), utilizar biblioteca de precisão decimal (`decimal.js`) e validar com testes automatizados. |
| **R04** | **Falha de isolamento multi-tenant** entre lojas cadastradas. | 2 | 5 | **10** | Exigir `loja_id` em todas as tabelas de domínio e filtrar 100% das consultas pelo `loja_id` extraído do token JWT autenticado. |

---

### 1.2. Visão da solução

#### 1.2.1. Declaração de visão

Para **microempreendedores e produtores sob encomenda** que **enfrentam prejuízos por precificação intuitiva, sobrecarga de agenda e desorganização de pedidos no WhatsApp**, o **Keryx** é um **sistema web SaaS de gestão de encomendas e precificação inteligente** que **automatiza o cálculo de custo por ficha técnica, controla a capacidade produtiva diária, gera links públicos de acompanhamento com Pix para sinal e consolida o fluxo de caixa**.

Ao contrário de planilhas manuais, apps de delivery com altas taxas ou ERPs complexos, o **Keryx** entrega uma operação enxuta, intuitiva e orientada ao fluxo real de quem produz sob demanda, criando uma base sólida tanto para a avaliação acadêmica quanto para a monetização comercial recorrente.

---

#### 1.2.2. Cenários de utilização do sistema

##### Cenário 1 — Atualização de Insumo e Recálculo de Ficha Técnica
* **Nome do cenário:** Reajuste automático do custo de um bolo após alta de ingrediente.
* **Objetivo:** Garantir que o preço de venda continue lucrativo quando o custo de um insumo aumenta.
* **O que é necessário para alcançar o objetivo:** Ter os insumos cadastrados com unidade e valor pago, e o produto vinculado a uma ficha técnica com rendimento e margem desejada.
* **Personas / atores envolvidos:** Camila Souza (Empreendedora).
* **O problema que não pode ser resolvido pelo sistema atual:** No caderno ou planilha isolada, alterar o preço da barra de chocolate exige revisar manualmente dezenas de receitas, levando o produtor a vender com prejuízo sem perceber.
* **Possíveis formas que o problema pode ser abordado:** No Keryx, Camila edita o preço do insumo uma única vez; o sistema converte a unidade, recalcula automaticamente o custo de todas as fichas técnicas que usam o ingrediente e destaca produtos cuja margem real ficou abaixo da meta.

##### Cenário 2 — Registro de Encomenda com Trava de Agenda e Link Público
* **Nome do cenário:** Agendamento de pedido para fim de semana com cobrança de sinal de 50%.
* **Objetivo:** Registrar o pedido respeitando o limite diário da cozinha e formalizar o pagamento do sinal pelo cliente.
* **O que é necessário para alcançar o objetivo:** Ter o limite diário de encomendas e a chave Pix configurados na loja, além de cliente e produto cadastrados.
* **Personas / atores envolvidos:** Camila Souza (Empreendedora) e Rafael Mendes (Cliente Final).
* **O problema que não pode ser resolvido pelo sistema atual:** Pelo WhatsApp, é comum aceitar encomendas além da capacidade do dia ou perder o controle de quem já pagou o sinal de reserva.
* **Possíveis formas que o problema pode ser abordado:** Ao selecionar a data de entrega no Keryx, o sistema mostra quantas encomendas já existem naquele dia frente ao limite configurado. Ao salvar o pedido, gera-se um link público único; Camila envia o link via botão do WhatsApp (`wa.me`), Rafael confere os dados e copia a chave Pix, e, ao confirmar o recebimento do sinal no painel, o sistema muda o status para *Confirmado* e lança o valor no fluxo de caixa.

##### Cenário 3 — Acompanhamento Público e Fechamento Financeiro do Mês
* **Nome do cenário:** Consulta de status pelo cliente e análise de lucro líquido pela empreendedora.
* **Objetivo:** Dar transparência ao comprador sem interromper a produção com mensagens repetitivas e permitir à empreendedora visualizar seu resultado mensal.
* **O que é necessário para alcançar o objetivo:** Pedido criado com link público ativo e despesas/recebimentos registrados no período.
* **Personas / atores envolvidos:** Rafael Mendes (Cliente Final) e Camila Souza (Empreendedora).
* **O problema que não pode ser resolvido pelo sistema atual:** Clientes mandam mensagens perguntando o andamento ou detalhes do pedido, e a empreendedora não sabe quanto sobrou de lucro após descontar compras de insumos.
* **Possíveis formas que o problema pode ser abordado:** Rafael acompanha a linha do tempo do pedido diretamente pelo link público; no fim do mês, Camila abre o Dashboard Financeiro do Keryx e visualiza entradas confirmadas, despesas lançadas e lucro líquido estimado.

---

#### 1.2.3. Features do produto

##### 1.2.3.1. Autenticação e Configuração da Loja (Multi-tenant)
* **Ativação:** O usuário acessa a tela de criação de conta/login ou o menu "Configurações da Loja".
* **Entrada:** Nome do responsável, nome da loja, e-mail, senha, telefone WhatsApp, chave Pix padrão, percentual padrão de sinal (%) e capacidade máxima diária de encomendas.
* **Ação:** O sistema valida os campos, armazena a senha com hash `bcrypt`, autentica via JWT associado ao `loja_id` e salva os parâmetros operacionais da loja no MySQL.
* **Saída:** Usuário autenticado direcionado ao painel administrativo da sua loja, com regras padrão aplicadas aos novos pedidos.

##### 1.2.3.2. Gestão de Insumos e Conversão de Unidades
* **Ativação:** O usuário acessa "Insumos" e seleciona "Novo Insumo" ou "Editar".
* **Entrada:** Nome do insumo, categoria (ingrediente ou embalagem), unidade de compra (`kg`, `g`, `L`, `ml`, `un`), quantidade da embalagem e preço pago.
* **Ação:** O sistema converte a quantidade para unidade base (`g`, `ml` ou `un`), calcula o custo unitário com precisão decimal e recalcula automaticamente todas as fichas técnicas vinculadas quando o preço é atualizado.
* **Saída:** Lista de insumos atualizada com custo por unidade base e alerta visual caso algum produto fique abaixo da margem configurada.

##### 1.2.3.3. Ficha Técnica e Precificação Automática de Produtos
* **Ativação:** O usuário acessa "Produtos & Fichas Técnicas" e seleciona "Novo Produto" ou "Editar Ficha Técnica".
* **Entrada:** Nome do produto, categoria, rendimento (unidades/porções), insumos com respectivas quantidades usadas na receita, custo adicional/embalagem, margem de lucro desejada (%) e preço de venda (sugerido ou customizado).
* **Ação:** O sistema soma o custo proporcional de cada insumo, acrescenta custos adicionais, divide pelo rendimento para obter o custo unitário e calcula o preço sugerido conforme a margem desejada.
* **Saída:** Produto salvo no catálogo com detalhamento de custo unitário, margem real (%) e preço de venda definido.

##### 1.2.3.4. Cadastro e Histórico de Clientes
* **Ativação:** O usuário acessa "Clientes" -> "Novo Cliente" ou cria rapidamente durante o registro de uma encomenda.
* **Entrada:** Nome completo, telefone/WhatsApp, endereço de entrega padrão e observações (ex.: restrições alimentares).
* **Ação:** O sistema valida os dados e vincula o cliente à `loja_id`.
* **Saída:** Cliente disponível para seleção rápida em pedidos e exibição de histórico de encomendas e valor total consumido.

##### 1.2.3.5. Gestão de Encomendas, Trava de Agenda e Envio via WhatsApp
* **Ativação:** O usuário acessa "Encomendas" -> "Nova Encomenda" ou abre um pedido existente para atualizar status/pagamento.
* **Entrada:** Cliente, data e hora de entrega/retirada, itens do catálogo com quantidades, observações de personalização, frete/desconto, confirmação de sinal/quitação e novo status.
* **Ação:** O sistema consulta a quantidade de encomendas ativas naquela data em comparação ao limite diário da loja (exibindo alerta/bloqueio se exceder), calcula total, valor do sinal e saldo restante, gera um código público único (`UUID`) e registra mudanças no ciclo (`Orçamento -> Aguardando Sinal -> Confirmado -> Em Produção -> Pronto -> Entregue / Cancelado`). Quando sinal ou quitação é confirmado, registra entrada automática no financeiro.
* **Saída:** Encomenda salva na agenda, link público gerado e botão habilitado para abrir o WhatsApp (`wa.me`) com resumo pronto e link para o cliente.

##### 1.2.3.6. Link Público de Orçamento e Acompanhamento
* **Ativação:** O cliente final acessa a URL exclusiva do pedido (`/pedido/:codigo_publico`).
* **Entrada:** Código público único presente na rota.
* **Ação:** O sistema busca os dados não sensíveis do pedido (sem expor custos internos, margens ou outros clientes) e monta a página de acompanhamento.
* **Saída:** Visualização mobile-friendly com nome da loja, itens encomendados, data/horário combinados, linha do tempo do status atual, valor total, valor do sinal/restante e botão para copiar a chave Pix.

##### 1.2.3.7. Fluxo de Caixa Simplificado e Dashboard Operacional
* **Ativação:** O usuário acessa o "Dashboard" inicial ou o menu "Financeiro" -> "Novo Lançamento".
* **Entrada:** Filtro de período (hoje, semana, mês) ou lançamento manual de despesa/receita (descrição, categoria, valor, data, tipo).
* **Ação:** O sistema consolida automaticamente entradas vindas de pagamentos de encomendas, soma lançamentos manuais, calcula faturamento, despesas e lucro líquido do período e ordena as próximas entregas.
* **Saída:** Painel gerencial com indicadores financeiros, gráfico comparativo do período, pedidos aguardando sinal e lista de entregas iminentes.

##### 1.2.3.8. Características Não Contempladas no MVP *(Escopo Futuro — Fase 2 Comercial)*
Para assegurar a viabilidade do desenvolvimento individual durante o semestre letivo, ficam explicitamente fora do MVP atual e planejadas para a versão comercial v2:
* Envio automático em segundo plano via API oficial do WhatsApp Business (Meta) ou WPPConnect;
* Cobrança Pix automática com confirmação bancária por Webhook (Mercado Pago / Asaas);
* Checkout de assinatura recorrente do próprio SaaS (planos Essencial/Pro);
* Emissão de notas fiscais (NF-e / NFC-e / NFS-e);
* Assistente de IA (Gemini) para sugestões de preço sazonal e geração de legendas;
* Aplicativo mobile nativo (iOS/Android) e controle multi-usuário por perfil dentro da mesma loja.

# Keryx — Gestão Inteligente de Encomendas e Precificação

> **SaaS Web para Microempreendedores da Gastronomia e Confeitaria Artesanal**  
> *Projeto desenvolvido para a disciplina de Laboratório de Engenharia de Software (LabEngSW)*

---

## 👩‍💻 Informações do Projeto

* **Aluna:** Bárbara V. Silva
* **Curso:** Engenharia de Software
* **Disciplina:** Laboratório de Engenharia de Software (LabEngSW)
* **Status do Projeto:** Concluído / Pronto para Avaliação e Demonstração

---

## 🚀 Acesso Rápido e Demonstração

| Recurso | Descrição | Link de Acesso |
| :--- | :--- | :--- |
| 🌐 **Aplicação Web (GitHub Pages)** | Visualização interativa do sistema no navegador (Gratuita via GitHub Pages) | https://barbaravsilva.github.io/keryx-projeto-engsoft/ |
| 📑 **Documentação: Visão e Escopo** | Canvas, personas, análise de mercado e escopo | [Ver Documento 01](docs/01-Visao-e-Escopo.md) |
| 📋 **Documentação: Requisitos** | Casos de uso (UC01-UC12), RFs, RNFs e navegação | [Ver Documento 02](docs/02-Requisitos-de-Software.md) |
| 🏗️ **Documentação: Projeto & Impl.** | Arquitetura, DDL MySQL, testes e manual | [Ver Documento 03](docs/03-Projeto-e-Implementacao.md) |

### 🔑 Credenciais para Demonstração (Ambiente com Dados Pré-populados)
* **E-mail:** `camila@doces.com`
* **Senha:** `demo1234`
* *(Na tela de Login, basta clicar no botão **"Preencher"** para carregar os dados demo instantaneamente).*

---

## 💡 Sobre o Keryx

Microempreendedores que produzem **sob encomenda** (confeitarias artesanais, docerias, marmitarias e ateliês) enfrentam descontrole recorrente: precificação empírica ("multiplicar ingredientes por 3"), sobrecarga de produção em datas comemorativas e falta de recebimento do sinal financeiro.

O **Keryx** resolve essas dores em uma plataforma unificada:
1. **Ficha Técnica e Precificação Real:** decomposição de insumos em gramas, ml ou unidades, com soma de custos indiretos (% fixo de luz/gás/perdas), margem de lucro desejada e preço sugerido automático. Alerta visual quando a margem cai após o aumento de insumos.
2. **Trava e Gestão de Capacidade da Agenda:** limite diário de encomendas configurável com aviso em tempo real de vagas ocupadas (`3/5 vagas`) para evitar atrasos na entrega.
3. **Link Público de Acompanhamento do Pedido (`/pedido/:codigo`):** link amigável enviado ao cliente pelo WhatsApp para acompanhar status, resumo dos itens e botão de 1 clique para copiar a Chave Pix da loja, sem expor margens nem custos internos.
4. **Fluxo de Caixa com Entrada Automática de Sinal:** controle de 50% de sinal no pedido que alimenta automaticamente o livro caixa no momento da confirmação.
5. **Telemetria de UX:** rastreamento de métricas de usabilidade e conversão das ações operacionais.

---

## 🛠️ Tecnologias Utilizadas

### Frontend
* **React 19** + **TypeScript**
* **Vite 6** (Build rápido e HMR)
* **Tailwind CSS 4** (Design System moderno e responsivo)
* **Lucide React** (Ícones industriais limpos)
* **React Router Dom 7** (Roteamento SPA com rotas protegidas)
* **Axios** (Comunicação REST e interceptor JWT)

### Backend
* **Node.js** + **Express** + **TypeScript**
* **MySQL 8.4** (com pool de conexões `mysql2` e transações ACID)
* **Decimal.js** (Aritmética monetária de ponto fixo sem erros de arredondamento IEEE-754)
* **Zod** (Validação estrita de contratos de entrada)
* **JWT (JSON Web Tokens)** + **Bcrypt.js** (Autenticação e segurança de senhas)
* **Vitest** (Testes unitários e regras de domínio)

### Infraestrutura & DevOps
* **Docker** & **Docker Compose** (Container MySQL pré-configurado com volume persistente)
* **Git & GitHub** (Versionamento e rastreabilidade)

---

## 🏛️ Arquitetura da Solução

O sistema adota o padrão cliente-servidor desacoplado em 3 camadas:

```mermaid
flowchart LR
    subgraph Cliente ["Camada 1: Apresentação (Frontend)"]
        SPA["React 19 SPA (Vite + Tailwind)\n11 Telas Operacionais"]
    end

    subgraph Servidor ["Camada 2: Aplicação (Backend)"]
        API["Node.js + Express API REST\nDomain Services + JWT + Decimal.js"]
    end

    subgraph Dados ["Camada 3: Persistência"]
        DB[("MySQL 8.4 Relacional\nkeryx_db (10 tabelas)")]
    end

    SPA -->|"HTTPS / JSON (Porta 3301)"| API
    API -->|"TCP / SQL Pool (Porta 3308 / 3306)"| DB
```

---

## 📁 Estrutura do Repositório

```text
├── docs/                                 # Documentação de Engenharia de Software
│   ├── 01-Visao-e-Escopo.md             # Parte 1: Canvas, Personas, Cenários e Features
│   ├── 02-Requisitos-de-Software.md     # Parte 2: Casos de Uso, RFs, RNFs e Telas
│   └── 03-Projeto-e-Implementacao.md    # Parte 3: UML, Banco, Testes e Manual
├── keryx/                                # Código-fonte da aplicação
│   ├── backend/                         # API REST Node.js + Express + TypeScript
│   │   ├── src/                         # Controllers, Services, Repositories, Schemas
│   │   ├── tests/                       # Testes de unidade e regras de negócio
│   │   └── package.json
│   ├── frontend/                        # Interface Web React + Vite + TypeScript
│   │   ├── src/                         # Telas (Pages), Componentes, Contextos, Hooks
│   │   └── package.json
│   ├── database/                        # Scripts SQL de DDL e DML
│   │   ├── schema.sql                   # Criação do banco e das 10 tabelas relacionais
│   │   └── seed.sql                     # Carga inicial com dados de demonstração
│   └── docker-compose.yml               # Container MySQL 8.4 pronto para execução
└── README.md                             # Guia principal do repositório
```

---

## 💻 Instruções para Execução Local

### Pré-requisitos
* [Node.js](https://nodejs.org/) versão 20 ou superior
* [Docker Desktop](https://www.docker.com/) (opcional, mas recomendado para o MySQL)
* [Git](https://git-scm.com/)

---

### Passo a Passo Rápido

#### 1. Clonar o Repositório
```bash
git clone <URL_DO_REPOSITORIO>
cd "Projeto Eng Soft/keryx"
```

#### 2. Subir o Banco de Dados (MySQL via Docker)
O `docker-compose.yml` já cria o banco `keryx_db` e executa automaticamente as 10 tabelas de `database/schema.sql`:
```bash
docker compose up -d
```
> *Nota: O container expõe a porta `3308` para evitar conflito caso você já possua MySQL rodando na porta padrão 3306.*

#### 3. Configurar e Iniciar o Backend
```bash
cd backend
npm install
```
*Copie o arquivo de exemplo de variáveis de ambiente:*
```bash
cp .env.example .env
```
*(As configurações padrão do `.env.example` já estão alinhadas com o Docker).*

*Popular dados de teste (usuário Camila, insumos, produtos e encomendas):*
```bash
npm run seed
```

*Rodar os testes e iniciar a API:*
```bash
npm test
npm run dev
```
API disponível em: `http://localhost:3301/api/health`.

#### 4. Configurar e Iniciar o Frontend
Em outro terminal:
```bash
cd ../frontend
npm install
npm run dev
```
Aplicação disponível no navegador em: `http://localhost:5173`.

---

## 🧪 Suíte de Testes Automatizados

Para executar os testes unitários do motor de precificação, regras de margem e conversão de unidades:
```bash
cd keryx/backend
npm test
```
Para ver o relatório de cobertura:
```bash
npm run test:coverage
```

---

## 📄 Licença e Uso Acadêmico

Este projeto foi desenvolvido estritamente para fins acadêmicos e pedagógicos no âmbito da disciplina de **Laboratório de Engenharia de Software**. Todos os direitos do design e implementação pertencem à autora.

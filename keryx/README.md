# Keryx — Gestão Inteligente de Encomendas e Precificação

SaaS web para gestão de encomendas, fichas técnicas de precificação, controle de capacidade diária da agenda, link público de acompanhamento com Pix e fluxo de caixa simplificado.

## Como rodar o Banco de Dados (MySQL) e o Backend

1. **Subir o MySQL via Docker** (cria automaticamente o banco `keryx_db` e as 10 tabelas de [`database/schema.sql`](database/schema.sql)):
   ```bash
   docker compose up -d
   ```
   *(Caso use MySQL instalado localmente sem Docker, crie o banco `keryx_db`, execute `database/schema.sql` e ajuste `backend/.env`.)*

2. **Popular dados de demonstração (opcional):**
   ```bash
   cd backend
   npm run seed
   ```
   Credenciais demo: `camila@doces.com` / `demo1234`

3. **Rodar testes unitários e API em desenvolvimento:**
   ```bash
   cd backend
   npm test
   npm run dev
   ```
   API disponível em `http://localhost:3301/api/health`.

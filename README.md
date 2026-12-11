# Fintech Expenses — Gestão Financeira Corporativa

MVP de uma plataforma interna para colaboradores registrarem e acompanharem movimentações financeiras (entradas e saídas) por categoria, com dashboard calculado pela API.

- **Repositório:** https://github.com/JooaBaarbosa/fintech-expenses-challenge
- **Deploy (frontend):** https://fintech-web-xqxj.onrender.com
- **Deploy (API):** https://fintech-api-945g.onrender.com

> Os serviços estão no plano gratuito do Render: depois de um período sem acesso, a API hiberna e o primeiro acesso pode levar cerca de 1 minuto. O PostgreSQL gratuito do Render também expira após um período limitado; se o deploy parar de responder, basta recriar o banco pelo Blueprint (as migrations e o seed rodam automaticamente na inicialização da API).

**Usuário de teste (seed):** `demo@fintech.dev` / `Demo@1234`

## Stack

| Camada | Tecnologias |
| --- | --- |
| Backend | NestJS 11, TypeScript (strict), Prisma 6, PostgreSQL 16, `@nestjs/jwt`, class-validator / class-transformer, bcryptjs |
| Frontend | React 19, TypeScript (strict), Vite 8, React Router 8, TanStack Query 5, Axios, react-hook-form, sonner |
| Testes | Jest + supertest (e2e contra Postgres real), Vitest + Testing Library |
| Infra | Docker Compose (Postgres local), Render (API + Postgres + site estático) |

## Funcionalidades

- **Autenticação:** cadastro (nome, e-mail, senha) e login com JWT. Todas as rotas exigem token, exceto `/auth/*`.
- **Categorias:** CRUD completo, isolado por usuário. Nomes são únicos por usuário, e categorias com transações não podem ser excluídas (409).
- **Transações:** CRUD com descrição, valor, categoria, data e tipo (`INCOME`/`EXPENSE`); listagem paginada com filtros por tipo, categoria e período (datas inclusivas).
- **Dashboard:** saldo atual (todo o histórico), entradas e saídas no período e as 3 categorias com maior volume de saídas, tudo agregado no banco.
- **Interface:** dashboard, listagem com filtros sincronizados na URL, formulários de criação/edição, gestão de categorias e toasts de sucesso/erro.

## Decisões técnicas

### Backend

- **Módulos por responsabilidade:** `AuthModule`, `UsersModule`, `CategoriesModule`, `TransactionsModule`, `DashboardModule` e um `PrismaModule` global. Não há camadas extras (repositórios, CQRS, DDD), porque o problema não pede isso.
- **Guard global + `@Public()`:** o `JwtAuthGuard` é registrado como `APP_GUARD`, então nenhuma rota nova nasce desprotegida por esquecimento. Login e cadastro são marcados com `@Public()`. O decorator `@CurrentUser()` entrega o usuário autenticado já tipado.
- **Isolamento por usuário:** toda consulta filtra por `userId`. Recursos de outro usuário retornam **404** (e não 403), para não revelar que o registro existe. Uma transação também não pode apontar para a categoria de outro usuário.
- **Respostas padronizadas:** um interceptor envolve tudo em `{ data }` ou `{ data, meta }` (paginação). Um filtro global de exceções devolve `{ statusCode, error, message, path, timestamp }`, traduz erros conhecidos do Prisma (P2002 → 409, P2025 → 404) e esconde erros inesperados atrás de um 500 genérico.
- **Dinheiro:** `Decimal(14,2)` no banco. A API aceita no máximo 2 casas decimais e valor > 0. As somas do dashboard são feitas no PostgreSQL e subtraídas com `Prisma.Decimal`, sem acumular erro de ponto flutuante (0,10 + 0,20 = 0,30).
- **Datas:** a data da transação é uma data de calendário (`@db.Date`), trafegada como `YYYY-MM-DD`, sem problemas de fuso horário.
- **Validação:** `ValidationPipe` global com `whitelist`, `forbidNonWhitelisted` e `transform`. E-mails são normalizados (trim + minúsculas), e variáveis de ambiente são validadas na inicialização.

### Frontend — gerenciamento de estado

**Escolha: TanStack Query (React Query) para o estado do servidor + Context API apenas para a sessão.**

Praticamente todo o estado da aplicação são dados que pertencem à API: transações, categorias e dashboard. O React Query resolve exatamente esse problema, com cache por chave (filtros fazem parte da chave), estados de carregamento e erro, `keepPreviousData` na paginação e invalidação após mutações (criar uma transação invalida a listagem e o dashboard). Com Redux ou Zustand, seria preciso reimplementar tudo isso manualmente.

O único estado realmente global e do cliente é a sessão (usuário + token), que é pequena e muda raramente. Um Context simples basta, sem dependência extra. Os filtros da listagem ficam na URL (`useSearchParams`), então sobrevivem a recarregamentos e podem ser compartilhados.

### Outras decisões

- Componentes de função pequenos, com responsabilidades separadas: `api/` (HTTP), `hooks/` (queries e mutations), `features/` (componentes de domínio), `pages/` (composição).
- O cliente Axios normaliza erros em um `ApiError` tipado. Um 401 fora de `/auth/*` encerra a sessão automaticamente.
- Sem biblioteca de gráficos: o ranking de categorias usa barras em CSS.

## Pré-requisitos

- Node.js 20 ou superior (desenvolvido com Node 24)
- Docker (para o PostgreSQL local) **ou** um PostgreSQL 16 próprio

## Como rodar localmente

```bash
# 1. Banco de dados (dev na porta 5432 e testes na 5433)
docker compose up -d

# 2. Backend
cd backend
npm install
cp .env.example .env        # ajuste os valores se necessário
npx prisma migrate deploy   # aplica as migrations
npm run db:seed             # cria o usuário demo com dados de exemplo
npm run start:dev           # API em http://localhost:3000

# 3. Frontend (em outro terminal)
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm run dev                 # app em http://localhost:5173
```

### Variáveis de ambiente

**backend/.env**

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `DATABASE_URL` | Conexão do PostgreSQL | `postgresql://postgres:postgres@localhost:5432/fintech` |
| `JWT_SECRET` | Segredo de assinatura do JWT (mín. 8 caracteres) | `uma-string-longa-e-aleatoria` |
| `JWT_EXPIRES_IN` | Validade do token | `1d` |
| `PORT` | Porta HTTP | `3000` |
| `CORS_ORIGIN` | Origens permitidas, separadas por vírgula | `http://localhost:5173` |

**frontend/.env**

| Variável | Descrição | Exemplo |
| --- | --- | --- |
| `VITE_API_URL` | URL base da API | `http://localhost:3000` |

### Migrations

```bash
cd backend
npx prisma migrate deploy            # aplica as migrations existentes
npx prisma migrate dev --name <nome> # cria uma nova migration (desenvolvimento)
```

## Testes

```bash
# Backend — e2e contra o Postgres de teste (porta 5433, via docker compose)
cd backend
npm run test:e2e   # 42 testes: auth, categorias, transações, dashboard
npm test           # 9 testes unitários: filtro de exceções, interceptor e login

# Frontend
cd frontend
npm test           # 25 testes: formatação, erros da API e tradução, sessão, filtros e formulários
```

Os testes e2e cobrem as regras de negócio mais sensíveis: isolamento entre usuários, categoria de outro usuário em uma transação, exclusão de categoria em uso, limites de período inclusivos, validação de valores e precisão decimal no dashboard.

## API

Todas as rotas, exceto `/auth/*`, exigem `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/auth/register` | Cadastro (201), retorna token e usuário |
| POST | `/auth/login` | Login (200), retorna token e usuário |
| GET | `/users/me` | Usuário autenticado |
| GET | `/categories` | Lista as categorias do usuário |
| GET | `/categories/:id` | Detalha uma categoria |
| POST | `/categories` | Cria (201) |
| PATCH | `/categories/:id` | Atualiza |
| DELETE | `/categories/:id` | Remove (204); 409 se houver transações |
| GET | `/transactions` | Lista paginada. Query: `page`, `limit` (máx. 100), `type`, `categoryId`, `startDate`, `endDate` |
| GET | `/transactions/:id` | Detalha uma transação |
| POST | `/transactions` | Cria (201) |
| PATCH | `/transactions/:id` | Atualiza |
| DELETE | `/transactions/:id` | Remove (204) |
| GET | `/dashboard` | Resumo. Query: `startDate`, `endDate` (opcionais) |

Exemplo de resposta paginada:

```json
{
  "data": [{ "id": "…", "description": "Almoço", "amount": 50.5, "type": "EXPENSE", "date": "2026-03-10", "category": { "id": "…", "name": "Alimentação" } }],
  "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
}
```

## Deploy

O arquivo `render.yaml` descreve a infraestrutura no Render: um PostgreSQL gerenciado, a API (web service Node) e o frontend (site estático com rewrite para SPA).

1. No Render, crie um **Blueprint** apontando para este repositório.
2. Preencha `CORS_ORIGIN` (URL do frontend) na API e `VITE_API_URL` (URL da API) no site estático e faça um novo deploy.
3. Ao iniciar, a API aplica as migrations e roda o seed (idempotente), então o usuário demo já fica disponível.

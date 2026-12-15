# brev.ly

Encurtador de URL FullStack desenvolvido como desafio prático da pós-graduação Tech360 (Rocketseat).

Permite cadastrar, listar e remover links encurtados, contar os acessos de cada link, redirecionar
para a URL original e exportar um relatório CSV servido por CDN (Cloudflare R2).

| Pasta | Conteúdo |
|---|---|
| [`server/`](./server) | API (Back-end) + Dockerfile (DevOps) |
| [`web/`](./web) | SPA React (Front-end) |

## Checklist do desafio

### Back-end

- [x] Deve ser possível criar um link
- [x] Não deve ser possível criar um link com URL encurtada mal formatada
- [x] Não deve ser possível criar um link com URL encurtada já existente
- [x] Deve ser possível deletar um link
- [x] Deve ser possível obter a URL original por meio de uma URL encurtada
- [x] Deve ser possível listar todas as URL's cadastradas
- [x] Deve ser possível incrementar a quantidade de acessos de um link
- [x] Deve ser possível exportar os links criados em um CSV
- [x] Deve ser possível acessar o CSV por meio de uma CDN (Amazon S3, Cloudflare R2, etc)
- [x] Deve ser gerado um nome aleatório e único para o arquivo
- [x] Deve ser possível realizar a listagem de forma performática
- [x] O CSV deve ter campos como, URL original, URL encurtada, contagem de acessos e data de criação.

### Front-end

- [x] Deve ser possível criar um link
- [x] Não deve ser possível criar um link com encurtamento mal formatado
- [x] Não deve ser possível criar um link com encurtamento já existente
- [x] Deve ser possível deletar um link
- [x] Deve ser possível obter a URL original por meio do encurtamento
- [x] Deve ser possível listar todas as URL's cadastradas
- [x] Deve ser possível incrementar a quantidade de acessos de um link
- [x] Deve ser possível baixar um CSV com o relatório dos links criados
- [x] É obrigatória a criação de uma aplicação React no formato SPA utilizando o Vite como `bundler`
- [x] Siga o mais fielmente possível o layout do Figma
- [x] Trabalhe com elementos que tragam uma boa experiência ao usuário (`empty state`, ícones de carregamento, bloqueio de ações a depender do estado da aplicação)
- [x] Foco na responsividade: essa aplicação deve ter um bom uso tanto em desktops quanto em celulares

### Requisitos gerais

- [x] `.env.example` com as chaves exigidas em `server/` e `web/`
- [x] Script `db:migrate` para executar as migrations
- [x] `Dockerfile` (multi-stage, usuário não-root) gerando a imagem da API
- [x] CORS habilitado na API
- [x] TypeScript, Fastify, Drizzle e Postgres no back-end; TypeScript, React e Vite no front-end

## Tecnologias

- **Back-end:** TypeScript, Fastify, Drizzle ORM, PostgreSQL, Zod, Cloudflare R2 (API S3), Vitest
- **Front-end:** TypeScript, React, Vite, TailwindCSS, React Router, React Query, React Hook Form, Zod, Phosphor Icons
- **DevOps:** Docker (multi-stage), Docker Compose

## Como rodar

Pré-requisitos: Node.js 22+, Docker e um bucket no Cloudflare R2 com acesso público habilitado.

### 1. API (`server/`)

```bash
cd server
cp .env.example .env        # preencha as variáveis do Cloudflare R2
npm install
docker compose up -d        # sobe o Postgres (bancos brevly e brevly_test)
npm run db:migrate          # executa as migrations
npm run dev                 # http://localhost:3333 (documentação em /docs)
```

Testes (usam o banco `brevly_test` e o storage mockado):

```bash
npm test
```

Para rodar a API inteira em containers (Postgres + migrations + API):

```bash
docker compose --profile app up -d --build
```

### 2. Web (`web/`)

```bash
cd web
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

## Variáveis de ambiente

**server/.env**

| Variável | Descrição |
|---|---|
| `PORT` | Porta HTTP da API |
| `DATABASE_URL` | URL de conexão do Postgres |
| `CLOUDFLARE_ACCOUNT_ID` | ID da conta Cloudflare |
| `CLOUDFLARE_ACCESS_KEY_ID` | Access Key do token R2 |
| `CLOUDFLARE_SECRET_ACCESS_KEY` | Secret do token R2 |
| `CLOUDFLARE_BUCKET` | Nome do bucket |
| `CLOUDFLARE_PUBLIC_URL` | URL pública do bucket (CDN) |

**web/.env**

| Variável | Descrição |
|---|---|
| `VITE_FRONTEND_URL` | URL onde o front é servido (base dos links encurtados) |
| `VITE_BACKEND_URL` | URL da API |

## API

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/links` | Cria um link (`400` formato inválido, `409` encurtamento já existente) |
| `GET` | `/links?cursor=&pageSize=` | Lista os links, do mais recente ao mais antigo (paginação por cursor) |
| `GET` | `/links/:shortUrl` | Retorna a URL original de um encurtamento (`404` se não existir) |
| `PATCH` | `/links/:id/access` | Incrementa a contagem de acessos |
| `DELETE` | `/links/:id` | Remove um link |
| `POST` | `/links/exports` | Gera o CSV no R2 e retorna `{ reportUrl }` |

## Decisões

- **`id` para deletar e incrementar.** O encurtamento só é usado para buscar a URL original;
  as operações de escrita usam o `id`, de forma consistente.
- **Encurtamento:** de 3 a 32 caracteres, apenas letras, números, `-` e `_`. A regra é a mesma no
  front e na API, e a unicidade é garantida por uma constraint `UNIQUE` no banco.
- **Listagem performática:** paginação por cursor (keyset) sobre o `id` (uuidv7, ordenável por tempo),
  sem `OFFSET`, selecionando só as colunas necessárias. O front carrega as páginas com scroll infinito.
- **Contagem de acessos atômica:** `access_count = access_count + 1` no próprio banco, sem perder
  incrementos em acessos simultâneos.
- **CSV por stream:** as linhas são lidas com cursor do Postgres e enviadas ao R2 em stream, com memória
  constante independentemente da quantidade de links. Cada arquivo recebe um nome único
  (`downloads/<uuid>-links.csv`) e tem as colunas URL original, URL encurtada, acessos e data de criação.
- **Download direto do CSV:** para o navegador baixar o arquivo sem abrir uma nova aba, configure a
  política de CORS do bucket permitindo `GET` a partir da URL do front.

## Licença

[MIT](./LICENSE)

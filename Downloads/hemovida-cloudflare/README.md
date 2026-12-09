# Hemovida
Projeto 04 (Trilha Fullstack TypeScript): gestão de doadores e bolsas de sangue.
API em **Cloudflare Workers** + banco **PostgreSQL (Supabase)** + front-end estático em TypeScript servido pelo próprio Worker.

## Estrutura
```
src/
  index.ts            entry point do Worker: monta as dependências; /api/* -> API, resto -> front estático
  env.ts              tipo Env (segredos/variáveis do Worker)
  http/handler.ts     roteamento, CORS, JSON e tratamento de erros (Request/Response padrão Web)
  services/           regras de negócio
  repositories/       único ponto de acesso ao banco
  validators/         validação dos dados recebidos
  models/             Pessoa -> Doador (herança) e BolsaSangue (encapsulamento)
  errors/, utils/
frontend/             HTML5 + TypeScript (compilado para frontend/js)
database/             init.sql (tabelas, constraints e gatilho) e seed.sql (massa de demonstração)
tests/                npm test
wrangler.jsonc        configuração do Cloudflare
```

## Rodar localmente
1. No SQL Editor do Supabase, execute `database/init.sql` e depois `database/seed.sql`.
2. `cp .dev.vars.example .dev.vars` e preencha `SUPABASE_URL` e `SUPABASE_SECRET_KEY`.
3. `npm install`
4. `npm run dev` (o `wrangler dev` compila o front e sobe tudo em http://localhost:8787)

Outros comandos: `npm test`, `npm run typecheck`, `npm run verificar-banco [-- --escrita]`.

## Publicar na Cloudflare
```
npx wrangler login
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_SECRET_KEY
npm run deploy
```
O endereço final será `https://hemovida.<seu-subdomínio>.workers.dev`. Front e API ficam na mesma origem
(`frontend/config.js` usa `/api`), então não há CORS a configurar. Se hospedar o front em outro domínio,
coloque a URL completa da API em `frontend/config.js` e o endereço do front em `FRONTEND_ORIGIN` (`wrangler.jsonc`).

## Rotas
| Método | Rota |
|---|---|
| GET, POST | `/api/doadores` |
| GET, POST | `/api/bolsas` |
| PATCH | `/api/bolsas/:id/baixar` (`motivo`: `UTILIZACAO_CIRURGICA` ou `DESCARTE_TECNICO`) |

## Limitação
A API não tem autenticação. Use apenas dados fictícios em ambientes públicos.

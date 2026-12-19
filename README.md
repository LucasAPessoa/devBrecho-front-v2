# devBrecho · front v2

Backoffice do brechó para controlar as bolsas de peças em consignação: quem deixou,
onde está, quantas peças e quando vence o prazo de devolução.

React 19 + Vite 7 + TypeScript (strict), Tailwind 4 + shadcn/ui (Radix), TanStack Query 5,
react-hook-form + zod, axios e sonner. Lint e formatação com Biome; testes com Vitest +
Testing Library.

## Rodar local

```bash
cp .env.example .env.local   # ajuste a URL da API
npm install
npm run dev                  # http://localhost:5173
```

`VITE_API_BASE_URL` é a URL base da API **sem** `/api`: o client acrescenta `/api`
sozinho (`http://localhost:3333` → chamadas em `http://localhost:3333/api/...`).

## Scripts

| Script | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | `tsc -b` + build de produção em `dist/` |
| `npm run lint` | Biome (lint + formatação + imports); `npm run lint:fix` corrige |
| `npm run typecheck` | checagem de tipos |
| `npm test` | testes (Vitest) |
| `npm run preview` | serve o `dist/` |

O CI (`.github/workflows/ci.yml`) roda lint, typecheck, testes e build.

## Deploy (Vercel)

Projeto Vite estático. O `vercel.json` reescreve todas as rotas para `/index.html` (SPA).
Configure `VITE_API_BASE_URL` nas variáveis de ambiente do projeto.

## Organização

- `src/types/api.ts`: tipos do contrato HTTP da API v2.
- `src/lib/api.ts`: axios, token, erro `{error:{code,message}}` e 401 (limpa a sessão e
  volta ao login com a rota de origem).
- `src/services/`: uma função por rota. `src/hooks/queries.ts` e `mutations.ts`: TanStack
  Query (leituras com `useQuery`; mutations invalidam as telas afetadas).
- `src/pages/`: Login, Início, Bolsas, Prazos, Fornecedoras e Setores.
- Cor de marca: troque `--brand` em `src/index.css`.

Regra do prazo (15 dias a partir da mensagem) e situação do prazo vêm prontas da API.

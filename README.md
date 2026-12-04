# GUSTA

Aplicação web para estudantes organizarem a rotina acadêmica e pessoal, acompanharem atividades e visualizarem seu progresso.

## Stack

- Next.js 16 com App Router
- TypeScript
- Tailwind CSS v4
- Supabase (`@supabase/ssr` e `@supabase/supabase-js`)
- ESLint, Prettier, Vitest, Husky, lint-staged e commitlint

## Requisitos

Node.js 22.12 ou superior e npm. O Vitest atual requer Node 22.12 ou superior.

## Como rodar

```sh
npm install
npm run dev
```

Abra <http://localhost:3000>. Configure `.env.local` com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Consulte `.env.example` para os nomes das variáveis. Nunca use a chave `service_role` no navegador.

## Scripts

| Comando                | Ação                                  |
| ---------------------- | ------------------------------------- |
| `npm run dev`          | Inicia o servidor de desenvolvimento. |
| `npm run build`        | Gera a versão de produção.            |
| `npm run start`        | Inicia a versão de produção.          |
| `npm run lint`         | Executa ESLint.                       |
| `npm run typecheck`    | Executa `tsc --noEmit`.               |
| `npm run format`       | Formata os arquivos com Prettier.     |
| `npm run format:check` | Confere a formatação.                 |
| `npm test`             | Inicia Vitest em modo watch.          |
| `npm run test:run`     | Executa Vitest uma vez.               |

## Git

Crie uma branch por feature (`feat/<nome>`) e use mensagens Conventional Commits em inglês, minúsculas e no imperativo, por exemplo `feat: add task inbox` ou `fix: preserve task date`. Os hooks validam a mensagem e executam ESLint/Prettier nos arquivos staged. Integre branches na `main` com `git merge --no-ff` e marque cada feature concluída com uma tag.

## Documentação do projeto

- [Visão do produto](docs/01-visao-do-produto.md)
- [Decisões](docs/02-decisoes.md)
- [Bibliotecas](docs/03-bibliotecas.md)
- [Regras para agentes](AGENTS.md)

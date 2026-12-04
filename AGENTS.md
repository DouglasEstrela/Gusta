# AGENTS.md

## Produto e stack

GUSTA ajuda estudantes a organizar a rotina acadêmica e pessoal e acompanhar atividades e progresso. A stack é Next.js (App Router), TypeScript, Tailwind CSS v4 e Supabase.

## Prioridade e código

- Priorize funcionalidades e estrutura. Mantenha o visual mínimo e funcional.
- Use TypeScript estrito. Prefira Server Components; use Client Components apenas quando houver interação no navegador.
- Valide dados no servidor com Zod. Antes de instalar bibliotecas, siga `docs/03-bibliotecas.md`.
- Não use valores visuais soltos. Cores, fonte, raio e espaçamento vêm de `src/styles/theme.css`.
- Mantenha módulos de negócio em `src/features/<modulo>/`; `src/components/` contém apenas componentes compartilhados.

## Dados e Supabase

- Use somente o projeto Supabase do GUSTA: `gqhdqiltdowcnmfnsaiz`.
- Toda tabela com dados de usuário deve ter `user_id`, `created_at` e `updated_at`, RLS habilitada e policies de usuário baseadas em `(select auth.uid()) = user_id`.
- Crie migrations como arquivos em `supabase/migrations/`; depois aplique-as pelo MCP com o mesmo nome.
- Nunca execute `DROP`, `TRUNCATE` ou `DELETE` contra dados existentes.
- Nunca crie usuários ou insira dados falsos no banco real.
- Nunca exponha uma chave `service_role` no navegador.

## Git

- Use uma branch por feature (`feat/<nome>`). Use Conventional Commits em inglês, em minúsculas e no imperativo.
- Integre branches na `main` com `git merge --no-ff` e crie uma tag para cada feature concluída.
- Nunca use comandos destrutivos para descartar ou remover alterações.

## Autonomia e decisões

Não faça perguntas durante uma feature autorizada. Se faltar uma regra, escolha a opção conservadora, preserve dados e alterações e registre a decisão em `docs/02-decisoes.md`.

## Bibliotecas

Antes de instalar uma biblioteca, leia a documentação oficial atual, compare alternativas por compatibilidade, manutenção, acessibilidade, bundle e licença, e registre a escolha em `docs/03-bibliotecas.md`.

## Rodar e verificar

- `npm run dev` inicia o ambiente local.
- `npm run lint`, `npm run typecheck`, `npm run format:check` e `npm run test:run` verificam o código.
- `npm run build` gera a versão de produção.

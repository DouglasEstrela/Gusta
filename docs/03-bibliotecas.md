# Bibliotecas

Bibliotecas diretas instaladas para a fundação. Versões conferidas no ambiente em 2026-12-04.

| Nome                              | Versão  | Motivo                                                                          |
| --------------------------------- | ------- | ------------------------------------------------------------------------------- |
| `next`                            | 16.5.0  | Framework App Router e execução da aplicação.                                   |
| `react`                           | 19.3.1  | Componentes da aplicação Next.js.                                               |
| `react-dom`                       | 19.3.1  | Renderização React na web.                                                      |
| `tailwindcss`                     | 4.3.3   | Utilitários CSS; o tema do projeto fica em `src/styles/theme.css`.              |
| `@tailwindcss/turbopack`          | 4.3.3   | Integração Tailwind v4 gerada pelo scaffold atual do Next.js.                   |
| `typescript`                      | 5.9.3   | Tipagem estática em modo estrito.                                               |
| `eslint`                          | 10.16.0 | Análise estática do código.                                                     |
| `eslint-config-next`              | 16.5.0  | Regras ESLint para Next.js.                                                     |
| `@types/node`                     | 22.20.7 | Tipos Node compatíveis com Vitest 5.                                            |
| `@types/react`                    | 19.3.3  | Tipos React.                                                                    |
| `@types/react-dom`                | 19.3.0  | Tipos React DOM.                                                                |
| `prettier`                        | 3.10.2  | Formatação consistente do código e documentação.                                |
| `prettier-plugin-tailwindcss`     | 0.8.1   | Ordenação de classes Tailwind; configurado com o CSS de entrada do Tailwind v4. |
| `vitest`                          | 5.1.2   | Testes de lógica pura no ambiente Node.                                         |
| `husky`                           | 9.1.7   | Execução dos hooks Git locais.                                                  |
| `lint-staged`                     | 16.4.0  | ESLint e Prettier apenas nos arquivos staged.                                   |
| `lucide-react`                    | 1.87.0  | Ícones SVG tipados e tree-shakable para menus React.                            |
| `@commitlint/cli`                 | 21.3.0  | Validação das mensagens de commit.                                              |
| `@commitlint/config-conventional` | 21.3.0  | Regras Conventional Commits do commitlint.                                      |
| `@supabase/ssr`                   | 0.12.7  | Clientes Supabase com sessão baseada em cookies no App Router.                  |
| `@supabase/supabase-js`           | 2.120.0 | Cliente JavaScript oficial do Supabase.                                         |
| `zod`                             | 4.6.7   | Schemas tipados para validar formulários no servidor e normalizar entradas.     |

## Avaliação das escolhas

- **Formato:** Prettier foi escolhido em vez de concentrar formatação no ESLint ou adotar Biome porque o projeto usa o plugin oficial Tailwind para ordenar classes. O plugin requer Prettier 3+ e, no Tailwind v4, aponta para `src/app/globals.css`. Licenças MIT; ferramenta de desenvolvimento, sem impacto no bundle da aplicação ou acessibilidade da interface.
- **Testes:** Vitest foi escolhido em vez do `node:test` nativo ou Jest por ser o executor solicitado e oferecer ambiente Node sem instalar DOM simulado. A versão atual requer Node 22.12+; o ambiente usa Node 22.14. Licença MIT; dependência somente de desenvolvimento, sem efeito no bundle final.
- **Hooks Git:** Husky, lint-staged e commitlint foram escolhidos em vez de hooks manuais e validação por revisão. Eles executam as verificações nos arquivos staged e validam Conventional Commits. Licenças MIT; são ferramentas de desenvolvimento, sem efeito na acessibilidade ou no bundle do produto.
- **Supabase:** `@supabase/ssr` e `@supabase/supabase-js` foram escolhidos em vez de chamadas REST manuais porque a documentação oficial atual recomenda o wrapper SSR para sessões em cookies no Next.js App Router. Ambos têm licença MIT e são compatíveis com o uso de chave publishable; não há chave administrativa no cliente.
- **Demais dependências:** Next.js, React, Tailwind CSS e as configurações ESLint são as tecnologias solicitadas ou geradas pelo scaffold oficial. Suas licenças diretas são MIT, exceto TypeScript, Apache-2.0. Nenhuma biblioteca de UI, animação, gráficos ou formulários foi adicionada.

## Documentação oficial consultada

- [Supabase SSR com Next.js App Router](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- [Prettier plugins](https://prettier.io/docs/plugins/) e [plugin Tailwind](https://github.com/tailwindlabs/prettier-plugin-tailwindcss)
- [Vitest: início](https://main.vitest.dev/guide/) e [ambiente de teste](https://main.vitest.dev/guide/environment)
- [Husky: início](https://github.com/typicode/husky/blob/main/docs/get-started.md)
- [lint-staged](https://github.com/lint-staged/lint-staged)
- [commitlint: configuração](https://commitlint.js.org/guides/getting-started)

## Zod

- Instalado `zod@4.6.7` para validação server-side, mensagens localizadas e inferência TypeScript. Alternativas avaliadas: validação manual e Valibot; a manual duplica regras sem tipos derivados e Valibot oferece tree shaking mais granular, mas a API escolhida atende ao padrão solicitado e não entra no bundle do navegador.
- Zod e Valibot têm licença MIT. Como são validadores sem UI, não afetam acessibilidade; os erros são ligados aos campos e anunciados pela interface.
- Documentação: [Zod API](https://zod.dev/api), [licença Zod](https://github.com/colinhacks/zod/blob/main/LICENSE), [Valibot instalação e tree shaking](https://valibot.dev/guides/installation/), [licença Valibot](https://github.com/open-circle/valibot/blob/main/LICENSE.md).

- web-push@4.0.0 foi escolhido para VAPID e criptografia Web Push na Edge Function; o runtime Edge do Supabase oferece compatibilidade com npm e APIs Node. Não é dependência do navegador nem do Next.js.

## Ícones e animações da navegação

- `lucide-react@1.87.0` foi escolhido para ícones do menu e perfil. A documentação oficial confirma componentes SVG tipados e tree-shaking; `react-icons` agrega muitas famílias diferentes, enquanto a identidade desta interface pede um conjunto único e coerente. Licença ISC e compatível com React 19.
- Para a abertura do painel e estados de foco/hover, CSS nativo foi escolhido em vez de Motion (`motion`) porque são transições curtas e locais; uma biblioteca de animação aumentaria o bundle sem necessidade de gestos ou animações complexas. A implementação respeita `prefers-reduced-motion`.
- Documentação: [Lucide React](https://lucide.dev/guide/react/getting-started), [acessibilidade Lucide](https://lucide.dev/how-to/accessibility), [licença Lucide](https://github.com/lucide-icons/lucide/blob/main/LICENSE), [React Icons](https://react-icons.github.io/react-icons/), [Motion for React](https://motion.dev/docs/react), [Motion e movimento reduzido](https://motion.dev/docs/react-accessibility).

# Decisões

| Data       | Decisão                                                                                                | Motivo                                                                                                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-04 | Usar o projeto Supabase GUSTA, ID `gqhdqiltdowcnmfnsaiz` (`https://gqhdqiltdowcnmfnsaiz.supabase.co`). | O MCP desta sessão está escopado para esse projeto e confirmou sua URL e chave publishable. A ferramenta disponível não lista projetos da conta; nenhum outro projeto foi consultado ou alterado. O nome GUSTA vem do contexto do projeto. |
| 2026-12-04 | Preservar `.env.local` e gerar o scaffold em uma pasta temporária antes de copiá-lo para a raiz.       | A raiz continha `.env.local` e `.editorconfig`, que o `create-next-app` não aceita sobrescrever.                                                                                                                                           |
| 2026-12-04 | Usar Next.js 16.5.0, React 19.3.1 e Tailwind CSS 4.3.3.                                                | Versões geradas pelo `create-next-app@latest`; as flags foram conferidas com `--help`.                                                                                                                                                     |
| 2026-12-04 | Atualizar `@types/node` de 20 para 22.                                                                 | Vitest 5 exige tipos de Node 22 ou superiores; o ambiente usa Node 22.14.                                                                                                                                                                  |
| 2026-12-04 | Usar `vitest.config.mts`.                                                                              | O carregador mostrou um aviso de incompatibilidade de módulo com `vitest.config.ts` no pacote sem `type: module`; `.mts` removeu o aviso sem mudar o tipo do pacote.                                                                       |
| 2026-12-04 | Preencher `.env.local` com a URL e a chave publishable obtidas do MCP, e mantê-lo ignorado pelo Git.   | A aplicação deve apontar para o projeto GUSTA, sem gravar a chave `service_role` ou publicar variáveis locais.                                                                                                                             |
| 2026-12-04 | Não criar tabelas, autenticação, dados ou telas nesta etapa.                                           | O escopo é somente a fundação e a preparação dos clientes Supabase.                                                                                                                                                                        |
| 2026-12-04 | Desativar os blocos automáticos de instruções e lembretes de upgrade do Next.js.                       | Manter `AGENTS.md` como fonte única das regras do projeto, escrita em português e mantida pelo repositório.                                                                                                                                |

## Banco base e login

- Tabela criada: `public.profiles`, ligada a `auth.users`, com RLS e acesso por proprietário.
- Proxy: `src/proxy.ts`, ao lado de `src/app`, conforme a convenção do Next.js 16.5.0; a lógica de sessão fica em `src/lib/supabase/proxy.ts`.
- Decisao: migration adicional restringe execucao de `handle_new_user()` e da preexistente `rls_auto_enable()` apos alertas; leituras de sessao ficam em `Suspense` por `cacheComponents`.
- Cadastro e recuperação sempre retornam mensagens genéricas para não revelar se o e-mail existe; nenhum usuário ou dado de teste foi criado.
- Erros de infraestrutura no cadastro são exibidos genericamente; e-mails já cadastrados mantêm resposta indistinguível.
- A confirmação por e-mail usa uma etapa explícita para evitar que scanners consumam links de uso único; o template hospedado fica pronto para aplicar no Dashboard.

## Esqueleto do app

- A configuração tipada em `src/lib/navigation.ts` é a fonte comum para os menus desktop e mobile.
- O menu mobile reinicia por rota, o que fecha ao navegar sem sincronização extra de estado.

## Tarefas

- Criar `public.tasks` com enums de quadrante/estado, RLS por proprietário e sem privilégios para `anon`.
- A semana dos filtros representa hoje e os seis dias seguintes no fuso do perfil.
- Perfis sem fuso válido usam `America/Sao_Paulo`, igual ao padrão da tabela `profiles`.
- Tarefas com o mesmo dia ordenam horários definidos antes das tarefas sem horário.

## Início

- A semana das tarefas concluídas vai de segunda a domingo no fuso do perfil.
- A caixa inicial conta apenas tarefas pendentes; perfil sem fuso válido usa `America/Sao_Paulo`.

## Agenda

- Migration cria `events` com RLS e policies por usuário.
- A primeira ocorrência é mantida; `recurrence_until` inclui o dia informado.
- Ao editar, os horários e a série passam a usar o fuso atual do perfil.

- Metas: `goals` e `goal_milestones` usam RLS; o usuário escolhe o horizonte, o atraso considera a data local do perfil e a conclusão é manual.

- Hábitos e autocuidado: criadas `habits`, `habit_checkins` e `selfcare_logs`, com RLS por usuário e limites validados no servidor.
- A semana dos hábitos vai de segunda ao dia selecionado; dias futuros não entram no resumo parcial.

- Diário: criada `public.diary_entries` com uma entrada por usuário e dia; a interpretação é um resumo determinístico, sem chamadas externas.
- `src/lib/time.ts` usa a conversão de fuso da Agenda para intervalos locais `[início, fim)`; datas futuras são bloqueadas no fuso do perfil.

- Carga de atividades: pesos, capacidade de referência e faixas ficam centralizados em `src/features/carga/config.ts`; a semana usa os sete dias a partir da data selecionada, eventos recorrentes seguem a expansão semanal da Agenda e eventos que cruzam dias têm sua duração dividida pelo fuso do perfil.
- Gamificação: o teto diário é serializado por usuário/grupo no banco para evitar concessões concorrentes acima do limite; falhas dos triggers são registradas como aviso sem bloquear a ação original.
- Loja: compra, equipamento e remoção são executados apenas pelas funções SECURITY DEFINER do banco; as tabelas não permitem escrita direta pelo usuário.
- O catálogo é semeado por migration com 14 itens e os preços definidos no escopo; avatares, molduras e títulos usam símbolos/texto até o redesign.
- `sort_order` preserva a ordem dos itens no pedido; `user_items` e `user_equipped` incluem `created_at` para cumprir o padrão de auditoria do `AGENTS.md`.

- Perfil: aceita fusos IANA reconhecidos por `Intl`, com os fusos brasileiros primeiro; fuso inválido anterior usa `America/Sao_Paulo` na exibição.
- Estatísticas usam semanas de segunda a domingo no fuso do perfil; janelas de 30 dias são locais e inclusivas, e séries de quatro semanas são limitadas a 5.000 linhas.
- Nenhuma migration ou biblioteca nova; estatísticas usam contagens exatas quando possível e atualizações ficam sob RLS do usuário autenticado.

- Alarmes usam tabelas separadas e cron por minuto → Edge Function → Web Push; eventos no app são a rede de segurança. Recorrências disparam uma vez e saltam ocorrências perdidas. Contato VAPID: mailto:contato@gusta.app.

- A extensão pg_net não aceita ALTER EXTENSION SET SCHEMA no Postgres deste projeto; mantive a instalação existente sem remoção e corrigi os índices de FKs.

- Assistente de voz: prévia e execução usam o mesmo parser no servidor e as actions de domínio existentes; nenhuma escrita ocorre antes de confirmação explícita.
- O reconhecimento usa a Web Speech API do navegador em pt-BR; o GUSTA não armazena áudio nem transcrições, e a fala só é ativada por ação do usuário.
- Limites deliberados: um comando por vez, sem síntese de voz ou IA, e suporte apenas a português do Brasil.
- Por decisão própria, compromisso sem data retorna uma orientação para incluir a data; horário sem data em tarefa ou lembrete usa hoje no fuso do perfil.

## Navegação e hierarquia

- A navegação inferior agrupa destinos em quatro áreas expansíveis; Início fica como atalho e Perfil/Configurações ficam no menu circular da conta.
- O painel acima da barra permite navegar com os links agrupados sem ocupar a tela permanentemente; a entrada usa movimento curto e desativa animações para quem prefere movimento reduzido.
- O Início mantém seus cartões Bento; páginas internas ganham uma superfície comum, com largura máxima e espaço inferior para não ficarem sob a navegação fixa.

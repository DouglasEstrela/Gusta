import type { Metadata } from "next";
import Link from "next/link";
import { levelInfo } from "@/features/recompensas/levels";
import {
  getEvents,
  getRewards,
  getRules,
  REWARD_EVENTS_PAGE_SIZE,
} from "@/features/recompensas/queries";

export const metadata: Metadata = { title: "Recompensas" };

type SearchParams = Promise<{ pagina?: string | string[] }>;

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR").format(value);
}

const groupLabels: Record<string, string> = {
  task: "Tarefas",
  milestone: "Marcos de meta",
  goal: "Metas",
  habit: "Hábitos",
  selfcare: "Autocuidado",
  diary: "Diário",
};

function formatEventDate(date: string, timezone: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date(date));
}

export default async function RecompensasPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const requestedPage = Number.parseInt(first(params.pagina) ?? "1", 10);
  const page = Number.isSafeInteger(requestedPage)
    ? Math.max(1, requestedPage)
    : 1;
  const [rewards, rules, statement] = await Promise.all([
    getRewards(),
    getRules(),
    getEvents(page),
  ]);
  const level = levelInfo(rewards.total_xp);
  const groups = Array.from(
    new Map(rules.map((rule) => [rule.cap_group, rule.group_daily_xp_cap])),
  );
  const hasPrevious = statement.page > 1;
  const hasNext = statement.page * REWARD_EVENTS_PAGE_SIZE < statement.total;
  const pageHref = (nextPage: number) => `/recompensas?pagina=${nextPage}`;

  return (
    <div className="rewards-page">
      <h1>Recompensas</h1>

      <section
        className="home-block rewards-summary"
        aria-labelledby="rewards-current-title"
      >
        <h2 id="rewards-current-title">Seu nível atual</h2>
        <p className="rewards-level">Nível {formatNumber(level.nivel)}</p>
        <p>{formatNumber(rewards.total_xp)} XP no total</p>
        <progress
          aria-label={`Progresso até o nível ${formatNumber(level.nivel + 1)}`}
          max={level.xpParaProximo}
          value={level.xpNoNivel}
        />
        <p>
          {formatNumber(level.xpNoNivel)} de {formatNumber(level.xpParaProximo)}{" "}
          XP para o nível {formatNumber(level.nivel + 1)}
        </p>
        <p>Saldo: {formatNumber(rewards.coins)} moedas</p>
      </section>

      <section
        className="home-block rewards-rules"
        aria-labelledby="rewards-rules-title"
      >
        <h2 id="rewards-rules-title">Como ganhar XP e moedas</h2>
        {rules.length === 0 ? (
          <p>As regras de recompensa não estão disponíveis.</p>
        ) : (
          <div className="rewards-table-wrapper">
            <table className="rewards-table">
              <caption className="visually-hidden">
                Regras de XP e moedas por ação
              </caption>
              <thead>
                <tr>
                  <th scope="col">Ação</th>
                  <th scope="col">XP</th>
                  <th scope="col">Moedas</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.rule_key}>
                    <th scope="row">{rule.description}</th>
                    <td>{formatNumber(rule.xp)}</td>
                    <td>{formatNumber(rule.coins)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {groups.length > 0 && (
          <ul className="reward-caps">
            {groups.map(([group, cap]) => (
              <li key={group}>
                {groupLabels[group] ?? group}: até {formatNumber(cap)} XP por
                dia.
              </li>
            ))}
          </ul>
        )}
        <p>
          Vale para ações feitas no dia atual (hábitos, autocuidado e diário) e
          uma vez por item.
        </p>
      </section>

      <section
        className="home-block rewards-statement"
        aria-labelledby="rewards-statement-title"
      >
        <h2 id="rewards-statement-title">Extrato</h2>
        {statement.events.length === 0 ? (
          <p>Nenhuma recompensa ainda. Conclua uma tarefa para começar.</p>
        ) : (
          <>
            <ul className="task-list">
              {statement.events.map((event) => (
                <li className="reward-event" key={event.id}>
                  <time dateTime={event.created_at}>
                    {formatEventDate(event.created_at, statement.timezone)}
                  </time>
                  <span>{event.description}</span>
                  <span>+{formatNumber(event.xp)} XP</span>
                  <span>+{formatNumber(event.coins)} moedas</span>
                </li>
              ))}
            </ul>
            <nav
              className="reward-pagination"
              aria-label="Paginação do extrato"
            >
              {hasPrevious ? (
                <Link href={pageHref(statement.page - 1)}>Anterior</Link>
              ) : (
                <span aria-hidden="true" />
              )}
              <span>Página {formatNumber(statement.page)}</span>
              {hasNext && (
                <Link href={pageHref(statement.page + 1)}>Próxima</Link>
              )}
            </nav>
          </>
        )}
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { moodLabel } from "@/features/diario/moods";
import {
  getDiaryEntries,
  getDiaryTodayEntry,
  isMonthKey,
  shiftMonth,
} from "@/features/diario/queries";

export const metadata: Metadata = { title: "Diário" };

type SearchParams = Promise<{
  mes?: string | string[];
  q?: string | string[];
  pagina?: string | string[];
}>;

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function longDate(day: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}

function excerpt(content: string) {
  const characters = Array.from(content);
  return characters.length > 160
    ? `${characters.slice(0, 160).join("")}…`
    : content;
}

function monthLabel(month: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T12:00:00Z`));
}

export default async function DiaryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const { today } = await getDiaryTodayEntry();
  const requestedMonth = first(params.mes);
  const currentMonth = today.slice(0, 7);
  const month =
    requestedMonth && isMonthKey(requestedMonth)
      ? requestedMonth
      : currentMonth;
  const query = first(params.q)?.trim().slice(0, 200) ?? "";
  const requestedPage = Number.parseInt(first(params.pagina) ?? "1", 10);
  let page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1;
  let result = await getDiaryEntries({ month, query, page });
  let totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
  if (page > totalPages) {
    page = totalPages;
    result = await getDiaryEntries({ month, query, page });
    totalPages = Math.max(1, Math.ceil(result.total / result.pageSize));
  }
  const previousMonth = shiftMonth(month, -1);
  const nextMonth = shiftMonth(month, 1);
  const previousPage = page - 1;
  const nextPage = page + 1;
  const listHref = (targetPage: number) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    else search.set("mes", month);
    search.set("pagina", String(targetPage));
    return `/diario?${search.toString()}`;
  };

  return (
    <div className="diary-page">
      <div className="diary-page-heading">
        <h1>Diário</h1>
        <Link className="button-link" href={`/diario/${today}`}>
          Escrever hoje
        </Link>
      </div>
      <form method="get" action="/diario" className="task-filters diary-search">
        <label htmlFor="diary-search">Buscar no diário</label>
        <input
          id="diary-search"
          name="q"
          defaultValue={query}
          maxLength={200}
        />
        <input type="hidden" name="mes" value={month} />
        <button type="submit">Buscar</button>
      </form>
      {query ? (
        <p>Resultados da busca em todos os meses para “{query}”.</p>
      ) : (
        <nav
          className="home-actions diary-month-nav"
          aria-label="Selecionar mês"
        >
          <Link href={`/diario?mes=${previousMonth}`}>Mês anterior</Link>
          <h2>{monthLabel(month)}</h2>
          {nextMonth <= currentMonth && (
            <Link href={`/diario?mes=${nextMonth}`}>Próximo</Link>
          )}
        </nav>
      )}
      {result.entries.length === 0 ? (
        <section className="home-block diary-empty">
          {query ? (
            <>
              <p>Nada encontrado.</p>
              <Link href={`/diario?mes=${month}`}>Limpar busca</Link>
            </>
          ) : !result.hasEntries ? (
            <>
              <p>
                O diário guarda, em texto, o que você quiser registrar sobre o
                seu dia.
              </p>
              <Link href={`/diario/${today}`}>Escrever a primeira entrada</Link>
            </>
          ) : (
            <>
              <p>Nenhuma entrada neste mês.</p>
              <Link href={`/diario/${today}`}>Escrever hoje</Link>
            </>
          )}
        </section>
      ) : (
        <>
          <ul className="task-list diary-entry-list">
            {result.entries.map((entry) => (
              <li className="diary-entry-preview" key={entry.id}>
                <div className="diary-entry-preview-heading">
                  <h2>
                    <Link href={`/diario/${entry.day}`}>
                      <time dateTime={entry.day}>{longDate(entry.day)}</time>
                    </Link>
                  </h2>
                  {moodLabel(entry.mood) && <p>{moodLabel(entry.mood)}</p>}
                </div>
                <p className="diary-entry-excerpt">{excerpt(entry.content)}</p>
                <Link href={`/diario/${entry.day}`}>Abrir entrada</Link>
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <nav
              className="home-actions diary-pagination"
              aria-label="Paginação"
            >
              {previousPage >= 1 && (
                <Link href={listHref(previousPage)}>Anterior</Link>
              )}
              <p>
                Página {page} de {totalPages}
              </p>
              {page < totalPages && (
                <Link href={listHref(nextPage)}>Próxima</Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}

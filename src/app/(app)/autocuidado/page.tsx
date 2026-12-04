import type { Metadata } from "next";
import Link from "next/link";
import { addDateDays } from "@/lib/date-keys";
import { getSelfcareData } from "@/features/autocuidado/queries";
import { SelfcareForm } from "@/features/autocuidado/components/selfcare-form";
import { SelfcareHistory } from "@/features/autocuidado/components/selfcare-history";
import { selfcareKinds } from "@/features/autocuidado/kinds";

export const metadata: Metadata = { title: "Autocuidado" };

function dateLabel(day: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}

export default async function AutocuidadoPage({
  searchParams,
}: {
  searchParams: Promise<{ data?: string | string[] }>;
}) {
  const params = await searchParams;
  const requested = Array.isArray(params.data) ? params.data[0] : params.data;
  const result = await getSelfcareData(requested);
  const previous = addDateDays(result.selectedDay, -1);
  const logByKind = new Map(result.logs.map((log) => [log.kind, log]));
  return (
    <div className="selfcare-page">
      <h1>Autocuidado</h1>
      <nav aria-label="Selecionar dia" className="home-actions">
        <Link href={`/autocuidado?data=${previous}`}>Dia anterior</Link>
        {result.selectedDay !== result.today && (
          <Link href={`/autocuidado?data=${result.today}`}>Hoje</Link>
        )}
        <time dateTime={result.selectedDay}>
          {dateLabel(result.selectedDay)}
        </time>
      </nav>
      <div className="selfcare-grid">
        {selfcareKinds.map((kind) => (
          <SelfcareForm
            key={kind.key}
            kind={kind}
            day={result.selectedDay}
            log={logByKind.get(kind.key)}
          />
        ))}
      </div>
      <SelfcareHistory history={result.history} endDay={result.selectedDay} />
    </div>
  );
}

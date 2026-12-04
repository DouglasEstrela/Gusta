import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DiaryEntryForm } from "@/features/diario/components/diary-entry-form";
import { DaySummary } from "@/features/diario/components/day-summary";
import { getDiaryDayData } from "@/features/diario/queries";
import { moodLabel } from "@/features/diario/moods";
import { isDateKey, addDateDays } from "@/lib/date-keys";

export const metadata: Metadata = { title: "Entrada do diário" };

function longDate(day: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}

export default async function DiaryDayPage({
  params,
}: {
  params: Promise<{ data: string }>;
}) {
  const { data: day } = await params;
  if (!isDateKey(day)) notFound();
  const result = await getDiaryDayData(day);
  if (result.tooFar) notFound();
  const previous = addDateDays(day, -1);
  const next = addDateDays(day, 1);
  const label = longDate(day);

  return (
    <div className="diary-day-page">
      <h1>Diário · {label}</h1>
      {result.entry?.mood && (
        <p>Humor registrado: {moodLabel(result.entry.mood)}.</p>
      )}
      <nav
        className="home-actions diary-day-nav"
        aria-label="Navegar entre dias"
      >
        <Link href={`/diario/${previous}`}>Dia anterior</Link>
        {day < result.today && (
          <Link href={`/diario/${next}`}>Dia seguinte</Link>
        )}
        <Link href="/diario">Todas as entradas</Link>
      </nav>
      <DiaryEntryForm key={day} day={day} entry={result.entry} />
      <DaySummary
        sentences={result.summary.sentences}
        sections={result.summary.sections}
      />
    </div>
  );
}

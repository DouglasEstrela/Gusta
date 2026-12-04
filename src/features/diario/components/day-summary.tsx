import Link from "next/link";
import type { DaySummarySection } from "@/features/diario/summary";

export function DaySummary({
  sentences,
  sections,
}: {
  sentences: string[];
  sections: DaySummarySection[];
}) {
  return (
    <section className="diary-summary" aria-labelledby="diary-summary-title">
      <h2 id="diary-summary-title">Resumo do dia</h2>
      <p>Resumo automático dos registros do GUSTA neste dia.</p>
      <ul className="diary-summary-sentences">
        {sentences.map((sentence) => (
          <li key={sentence}>{sentence}</li>
        ))}
      </ul>
      {sections.map((section) => (
        <section key={section.key} aria-labelledby={`${section.key}-title`}>
          <h3 id={`${section.key}-title`}>{section.title}</h3>
          <p>{section.sentence}</p>
          <ul>
            {section.items.map((item, index) => (
              <li key={`${section.key}-${index}`}>{item}</li>
            ))}
          </ul>
          <Link href={section.href}>
            Abrir {section.title.toLocaleLowerCase("pt-BR")}
          </Link>
        </section>
      ))}
    </section>
  );
}

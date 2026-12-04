import Link from "next/link";
import { getDiaryTodayEntry } from "@/features/diario/queries";

export async function HomeDiary() {
  const { today, entry } = await getDiaryTodayEntry();
  return (
    <section className="home-block" aria-labelledby="home-diary-title">
      <div className="home-block-heading">
        <h2 id="home-diary-title">Diário de hoje</h2>
        {entry ? (
          <>
            <p>Entrada de hoje escrita</p>
            <Link href={`/diario/${today}`}>Abrir</Link>
          </>
        ) : (
          <Link href={`/diario/${today}`}>Escrever hoje</Link>
        )}
      </div>
    </section>
  );
}

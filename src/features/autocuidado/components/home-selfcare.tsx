import Link from "next/link";
import { getSelfcareForHome } from "@/features/autocuidado/queries";
import { selfcareKinds } from "@/features/autocuidado/kinds";

export async function HomeSelfcare() {
  const { logs } = await getSelfcareForHome();
  const recorded = new Set(logs.map((log) => log.kind));
  const missing = selfcareKinds.filter((kind) => !recorded.has(kind.key));
  return (
    <section className="home-block" aria-labelledby="home-selfcare-title">
      <div className="home-block-heading">
        <h2 id="home-selfcare-title">Autocuidado de hoje</h2>
        <Link href="/autocuidado">Registrar</Link>
      </div>
      <p>
        Registrados {recorded.size} de {selfcareKinds.length}
      </p>
      {missing.length > 0 && (
        <p>Sem registro: {missing.map((kind) => kind.name).join(", ")}.</p>
      )}
    </section>
  );
}

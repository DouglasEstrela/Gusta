import Link from "next/link";
import type { HomeData } from "@/features/inicio/queries";
import {
  HomeBlockUnavailable,
  readHomeData,
} from "@/features/inicio/components/home-block-state";

export async function HomeIndicators({
  data: dataPromise,
}: {
  data: Promise<HomeData>;
}) {
  const data = await readHomeData(dataPromise);
  if (!data) return <HomeBlockUnavailable />;
  if (!data.hasTasks) return null;
  const values = [
    {
      label: "Fazer agora",
      value: data.indicators.doingNow,
      href: "/tarefas?quadrante=fazer_agora",
    },
    {
      label: "Com prazo hoje",
      value: data.indicators.dueToday,
      href: "/tarefas?prazo=hoje",
    },
    {
      label: "Atrasadas",
      value: data.indicators.overdue,
      href: "/tarefas?prazo=atrasadas",
    },
    {
      label: "Concluídas nesta semana",
      value: data.indicators.completedThisWeek,
      href: "/tarefas?status=concluidas",
    },
  ];
  return (
    <section aria-labelledby="home-indicators-title" className="home-block">
      <h2 id="home-indicators-title">Indicadores</h2>
      <ul className="home-indicators">
        {values.map((indicator) => (
          <li key={indicator.label}>
            <Link href={indicator.href}>
              <strong>{indicator.value}</strong> {indicator.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

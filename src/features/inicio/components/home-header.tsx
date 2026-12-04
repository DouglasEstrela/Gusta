import type { HomeData } from "@/features/inicio/queries";
import {
  HomeBlockUnavailable,
  readHomeData,
} from "@/features/inicio/components/home-block-state";

type Props = { data: Promise<HomeData> };

function attentionSummary(data: HomeData) {
  const parts = [
    data.indicators.doingNow > 0 &&
      `${data.indicators.doingNow} em Fazer agora`,
    data.indicators.overdue > 0 &&
      `${data.indicators.overdue} ${data.indicators.overdue === 1 ? "atrasada" : "atrasadas"}`,
    data.indicators.dueToday > 0 && `${data.indicators.dueToday} para hoje`,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Nada urgente por enquanto.";
}

export async function HomeHeader({ data: dataPromise }: Props) {
  const data = await readHomeData(dataPromise);
  if (!data) return <HomeBlockUnavailable />;
  return (
    <header className="home-heading">
      <h1>
        {data.greeting}
        {data.firstName ? `, ${data.firstName}` : ""}
      </h1>
      <p>{data.dateLabel}</p>
      <p>{attentionSummary(data)}</p>
    </header>
  );
}

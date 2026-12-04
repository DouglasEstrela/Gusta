import type { Metadata } from "next";
import Link from "next/link";
import { addDateDays, isDateKey } from "@/lib/date-keys";
import { workloadConfig } from "@/features/carga/config";
import { workloadMessage } from "@/features/carga/load";
import { getWorkloadData } from "@/features/carga/queries";

export const metadata: Metadata = { title: "Carga de atividades" };

type SearchParams = Promise<{ data?: string | string[] }>;

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function longDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

function number(value: number) {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(
    value,
  );
}

function points(value: number) {
  return `${number(value)} ${value === 1 ? "ponto" : "pontos"}`;
}

function meterValue(value: number) {
  return Math.min(value, workloadConfig.referenceCapacity);
}

function WorkloadMeter({ value, label }: { value: number; label: string }) {
  return (
    <meter
      aria-label={label}
      className="workload-meter"
      min={0}
      max={workloadConfig.referenceCapacity}
      low={workloadConfig.levels.low.maxExclusive}
      high={workloadConfig.levels.high.maxExclusive}
      optimum={
        (workloadConfig.levels.low.maxExclusive +
          workloadConfig.levels.adequate.maxExclusive) /
        2
      }
      value={meterValue(value)}
    >
      {number(value)}
    </meter>
  );
}

export default async function CargaPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const requested = first(params.data);
  const selectedDate =
    requested && isDateKey(requested) ? requested : undefined;
  const data = await getWorkloadData(selectedDate);
  const selectedDay = data.days[0];
  const highestPoints = Math.max(...data.days.map((day) => day.points));
  const previousDay = addDateDays(selectedDay.date, -1);
  const nextDay = addDateDays(selectedDay.date, 1);

  return (
    <div className="workload-page">
      <header className="workload-heading">
        <h1>Carga de {longDate(selectedDay.date)}</h1>
        <nav className="workload-day-nav" aria-label="Navegar por dia">
          <Link href={`/carga?data=${previousDay}`}>Dia anterior</Link>
          <Link href={`/carga?data=${data.today}`}>Hoje</Link>
          <Link href={`/carga?data=${nextDay}`}>Próximo dia</Link>
        </nav>
      </header>

      <section className="workload-summary" aria-labelledby="workload-level">
        <div className="workload-level-row">
          <WorkloadMeter
            value={selectedDay.points}
            label={`Carga: ${selectedDay.label}, ${points(selectedDay.points)}`}
          />
          <p id="workload-level" className="workload-level">
            {selectedDay.label}
          </p>
          <p className="workload-score">
            {number(selectedDay.points)} de {workloadConfig.referenceCapacity}{" "}
            pontos
          </p>
        </div>
        <p>{selectedDay.note ?? workloadMessage(selectedDay.level)}</p>
        {(selectedDay.level === "high" || selectedDay.level === "overload") && (
          <nav
            className="workload-day-nav"
            aria-label="Abrir atividades do dia"
          >
            <Link href={`/agenda?vista=lista&data=${selectedDay.date}`}>
              Ver compromissos do dia
            </Link>
            <Link href={`/tarefas?status=pending&due=today`}>
              Ver tarefas pendentes
            </Link>
          </nav>
        )}
      </section>

      <section
        className="home-block workload-details"
        aria-labelledby="workload-details-title"
      >
        <h2 id="workload-details-title">O que compõe esta carga</h2>
        {selectedDay.items.length === 0 ? (
          <p>Nenhuma atividade registrada.</p>
        ) : (
          <ul className="task-list">
            {selectedDay.items.map((item) => {
              const href = {
                commitments: `/agenda?vista=lista&data=${selectedDay.date}`,
                tasks: "/tarefas",
                overdue: "/tarefas?due=overdue",
                habits: "/habitos",
              }[item.key];
              const singular = {
                commitments: "compromisso",
                tasks: "tarefa",
                overdue: "tarefa atrasada",
                habits: "hábito",
              }[item.key];
              const plural = {
                commitments: "compromissos",
                tasks: "tarefas",
                overdue: "tarefas atrasadas",
                habits: "hábitos",
              }[item.key];
              const quantity = `${item.quantity} ${item.quantity === 1 ? singular : plural}`;
              const hours =
                item.minutes === undefined
                  ? null
                  : `${number(item.minutes / workloadConfig.commitment.minutesPerHour)} h`;
              return (
                <li className="workload-detail-item" key={item.key}>
                  <Link href={href}>
                    {quantity}
                    {hours ? ` · ${hours}` : ""} · {points(item.points)}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section
        className="home-block workload-week"
        aria-labelledby="workload-week-title"
      >
        <h2 id="workload-week-title">Próximos 7 dias</h2>
        <ul className="task-list">
          {data.days.map((day) => (
            <li className="workload-week-day" key={day.date}>
              <Link href={`/carga?data=${day.date}`}>
                <time dateTime={day.date}>{longDate(day.date)}</time>
              </Link>
              <WorkloadMeter
                value={day.points}
                label={`Carga de ${longDate(day.date)}`}
              />
              <span>{day.label}</span>
              <span>{number(day.points)} pts</span>
              {day.points === highestPoints && highestPoints > 0 && (
                <strong>Mais carregado</strong>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section
        className="home-block workload-method"
        aria-labelledby="workload-method-title"
      >
        <h2 id="workload-method-title">Como é calculado</h2>
        <p>
          Compromissos com horário valem{" "}
          {number(workloadConfig.commitment.pointsPerHour)} pontos por hora,
          limitados a {workloadConfig.commitment.maxHoursPerDay} horas por dia;
          de dia inteiro valem {number(workloadConfig.commitment.allDayPoints)}{" "}
          pontos.
        </p>
        <p>
          Tarefas: Fazer agora {number(workloadConfig.taskPoints.fazer_agora)},
          Planejar {number(workloadConfig.taskPoints.planejar)}, Delegar{" "}
          {number(workloadConfig.taskPoints.delegar)}, Eliminar{" "}
          {number(workloadConfig.taskPoints.eliminar)} e sem quadrante{" "}
          {number(workloadConfig.taskPoints.inbox)} pontos.
        </p>
        <p>
          Atrasadas pendentes contam{" "}
          {number(workloadConfig.overdue.pointsPerTask)} ponto cada, até{" "}
          {number(workloadConfig.overdue.maxPoints)}; cada hábito ativo
          aplicável vale {number(workloadConfig.habitPoints)} ponto.
        </p>
        <p>
          Capacidade de referência: {number(workloadConfig.referenceCapacity)}{" "}
          pontos. Faixas: menos de{" "}
          {number(workloadConfig.levels.low.maxExclusive)}{" "}
          {workloadConfig.levels.low.label}; de{" "}
          {number(workloadConfig.levels.low.maxExclusive)} a menos de{" "}
          {number(workloadConfig.levels.adequate.maxExclusive)}{" "}
          {workloadConfig.levels.adequate.label}; de{" "}
          {number(workloadConfig.levels.adequate.maxExclusive)} a menos de{" "}
          {number(workloadConfig.levels.high.maxExclusive)}{" "}
          {workloadConfig.levels.high.label}; a partir de{" "}
          {number(workloadConfig.levels.high.maxExclusive)}{" "}
          {workloadConfig.levels.overload.label}.
        </p>
      </section>
    </div>
  );
}

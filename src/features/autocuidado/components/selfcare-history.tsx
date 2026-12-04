import { selfcareKinds } from "@/features/autocuidado/kinds";
import type { SelfcareLog } from "@/features/autocuidado/queries";
import { addDateDays } from "@/lib/date-keys";

function formatDay(day: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(`${day}T12:00:00Z`));
}

export function SelfcareHistory({
  history,
  endDay,
}: {
  history: SelfcareLog[];
  endDay: string;
}) {
  const startDay = addDateDays(endDay, -6);
  const days = Array.from({ length: 7 }, (_, index) =>
    addDateDays(startDay, index),
  );
  const byDayKind = new Map(
    history.map((log) => [`${log.day}:${log.kind}`, log]),
  );
  return (
    <section
      className="selfcare-history"
      aria-labelledby="selfcare-history-title"
    >
      <h2 id="selfcare-history-title">Últimos 7 dias</h2>
      <div className="selfcare-table-scroll">
        <table>
          <caption>Registros de autocuidado por dia e tipo</caption>
          <thead>
            <tr>
              <th scope="col">Dia</th>
              {selfcareKinds.map((kind) => (
                <th scope="col" key={kind.key}>
                  {kind.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day}>
                <th scope="row">
                  <time dateTime={day}>{formatDay(day)}</time>
                </th>
                {selfcareKinds.map((kind) => {
                  const log = byDayKind.get(`${day}:${kind.key}`);
                  return (
                    <td key={kind.key}>
                      {log
                        ? log.amount === null
                          ? "Registrado"
                          : `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(log.amount)} ${kind.unit}`
                        : "–"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

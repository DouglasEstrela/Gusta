import { workloadConfig, type WorkloadLevel } from "./config";
import { dayRange } from "../../lib/time";

export type WorkloadEvent = { minutes: number; allDay?: boolean };
export type WorkloadTask = {
  id: string;
  quadrant: "fazer_agora" | "planejar" | "delegar" | "eliminar" | null;
};

export function eventContributionForDay(
  event: { starts_at: string; ends_at: string; all_day: boolean },
  day: string,
  timezone: string,
): WorkloadEvent | null {
  const [dayStart, dayEnd] = dayRange(day, timezone);
  const start = Math.max(Date.parse(event.starts_at), Date.parse(dayStart));
  const end = Math.min(Date.parse(event.ends_at), Date.parse(dayEnd));
  if (end < start || (end === start && !event.all_day)) return null;
  if (event.all_day) return { allDay: true, minutes: 0 };
  return {
    minutes: Math.max(
      0,
      (end - start) / workloadConfig.commitment.millisecondsPerMinute,
    ),
  };
}
export type DayWorkloadInput = {
  events: WorkloadEvent[];
  tasks: WorkloadTask[];
  overduePending: number;
  isToday: boolean;
  activeHabits: number;
};
export type WorkloadItem = {
  key: "commitments" | "tasks" | "overdue" | "habits";
  quantity: number;
  points: number;
  minutes?: number;
};

const levelForPoints = (points: number): WorkloadLevel => {
  if (points < workloadConfig.levels.low.maxExclusive) return "low";
  if (points < workloadConfig.levels.adequate.maxExclusive) return "adequate";
  if (points < workloadConfig.levels.high.maxExclusive) return "high";
  return "overload";
};

export function computeDayLoad(
  input: DayWorkloadInput,
  config = workloadConfig,
) {
  const eventMinutes = input.events.reduce((total, event) => {
    if (event.allDay) return total;
    return (
      total +
      Math.min(
        Math.max(0, event.minutes),
        config.commitment.maxHoursPerDay * config.commitment.minutesPerHour,
      )
    );
  }, 0);
  const allDayCount = input.events.filter((event) => event.allDay).length;
  const eventPoints =
    (eventMinutes / config.commitment.minutesPerHour) *
      config.commitment.pointsPerHour +
    allDayCount * config.commitment.allDayPoints;

  const tasks = new Map(input.tasks.map((task) => [task.id, task]));
  const taskPoints = [...tasks.values()].reduce(
    (total, task) =>
      total +
      (task.quadrant
        ? config.taskPoints[task.quadrant]
        : config.taskPoints.inbox),
    0,
  );
  const overdueCount = input.isToday ? Math.max(0, input.overduePending) : 0;
  const overduePoints = Math.min(
    overdueCount * config.overdue.pointsPerTask,
    config.overdue.maxPoints,
  );
  const habitPoints = Math.max(0, input.activeHabits) * config.habitPoints;
  const items: WorkloadItem[] = [];
  if (eventPoints > 0) {
    items.push({
      key: "commitments",
      quantity: input.events.length,
      points: eventPoints,
      ...(eventMinutes > 0 ? { minutes: eventMinutes } : {}),
    });
  }
  if (taskPoints > 0)
    items.push({
      key: "tasks",
      quantity: tasks.size,
      points: taskPoints,
    });
  if (overduePoints > 0)
    items.push({
      key: "overdue",
      quantity: Math.min(overdueCount, config.overdue.maxPoints),
      points: overduePoints,
    });
  if (habitPoints > 0)
    items.push({
      key: "habits",
      quantity: input.activeHabits,
      points: habitPoints,
    });

  const points =
    Math.round(
      (eventPoints + taskPoints + overduePoints + habitPoints) *
        config.decimalPrecisionFactor,
    ) / config.decimalPrecisionFactor;
  const level = levelForPoints(points);
  return {
    points,
    level,
    label: config.levels[level].label,
    items,
    note: items.length === 0 ? "Nenhuma atividade registrada" : undefined,
  };
}

export function workloadMessage(level: WorkloadLevel) {
  return {
    low: "Poucas atividades registradas para este dia.",
    adequate: "Carga dentro da faixa de referência.",
    high: "Dia com muitas atividades.",
    overload: "Carga acima da faixa de referência. Veja o que compõe este dia.",
  }[level];
}

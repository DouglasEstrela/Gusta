import { dateInTimezone, weekRange } from "../inicio/dates";

export type CompletionRow = { completed_at: string | null };
export type DayRow = { day: string };

export type ActivityWeek = {
  start: string;
  end: string;
  tasks: number;
  habits: number;
  diary: number;
  current: boolean;
};

function shiftDay(day: string, amount: number) {
  const [year, month, date] = day.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, date + amount));
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(shifted.getUTCDate()).padStart(2, "0")}`;
}

function weeksFor(now: Date, timezone: string) {
  const current = weekRange(now, timezone);
  return Array.from({ length: 4 }, (_, index) => {
    const start = shiftDay(current.start, (index - 3) * 7);
    return { start, end: shiftDay(start, 6), current: index === 3 };
  });
}

function groupByWeek<T>(
  rows: T[],
  dateOf: (row: T) => string,
  now: Date,
  timezone: string,
) {
  return weeksFor(now, timezone).map((week) => ({
    ...week,
    count: rows.filter((row) => {
      const day = dateOf(row);
      return day >= week.start && day <= week.end;
    }).length,
  }));
}

export function countCompletionsInWeek(
  rows: CompletionRow[],
  now: Date,
  timezone: string,
) {
  const { start, end } = weekRange(now, timezone);
  return rows.filter((row) => {
    if (!row.completed_at) return false;
    const localDay = dateInTimezone(new Date(row.completed_at), timezone);
    return localDay >= start && localDay <= end;
  }).length;
}

export function activityForLastFourWeeks(
  input: { tasks: CompletionRow[]; habits: DayRow[]; diary: DayRow[] },
  now: Date,
  timezone: string,
): ActivityWeek[] {
  const taskWeeks = groupByWeek(
    input.tasks,
    (row) => {
      if (!row.completed_at) return "";
      return dateInTimezone(new Date(row.completed_at), timezone);
    },
    now,
    timezone,
  );
  const habitWeeks = groupByWeek(input.habits, (row) => row.day, now, timezone);
  const diaryWeeks = groupByWeek(input.diary, (row) => row.day, now, timezone);
  return taskWeeks.map((week, index) => ({
    start: week.start,
    end: week.end,
    tasks: week.count,
    habits: habitWeeks[index].count,
    diary: diaryWeeks[index].count,
    current: week.current,
  }));
}

export function formatDateRange(start: string, end: string) {
  const format = (value: string) =>
    new Intl.DateTimeFormat("pt-BR", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    })
      .format(new Date(`${value}T12:00:00Z`))
      .replace(" de ", " ");
  return `${format(start)} a ${format(end)}`;
}

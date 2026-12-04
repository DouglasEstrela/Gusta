type Deadline = { due_date: string | null; due_time: string | null };

type PrioritizedTask = Deadline & {
  status: "pending" | "done";
  created_at: string;
};

function localParts(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(
    parts.map(({ type, value }) => [type, Number(value)]),
  );
}

function dateKey(date: { year: number; month: number; day: number }) {
  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

export function todayInTimezone(now: Date, timezone: string) {
  const parts = localParts(now, timezone);
  return dateKey(parts as { year: number; month: number; day: number });
}

export function isOverdue(task: Deadline, timezone: string, now = new Date()) {
  if (!task.due_date) return false;
  const today = todayInTimezone(now, timezone);
  if (task.due_date < today) return true;
  if (task.due_date > today || !task.due_time) return false;
  const { hour, minute } = localParts(now, timezone) as {
    hour: number;
    minute: number;
  };
  const [dueHour, dueMinute] = task.due_time.slice(0, 5).split(":").map(Number);
  return hour * 60 + minute > dueHour * 60 + dueMinute;
}

export function sortTasksByRelevance<T extends PrioritizedTask>(
  tasks: readonly T[],
  timezone: string,
  now = new Date(),
) {
  return [...tasks].sort((a, b) => {
    const aOverdue = a.status === "pending" && isOverdue(a, timezone, now);
    const bOverdue = b.status === "pending" && isOverdue(b, timezone, now);
    if (aOverdue !== bOverdue) return aOverdue ? -1 : 1;
    if (!a.due_date || !b.due_date) {
      if (a.due_date !== b.due_date) return a.due_date ? -1 : 1;
      return b.created_at.localeCompare(a.created_at);
    }
    const dateOrder = a.due_date.localeCompare(b.due_date);
    if (dateOrder) return dateOrder;
    if (a.due_time !== b.due_time) {
      if (!a.due_time) return 1;
      if (!b.due_time) return -1;
      const timeOrder = a.due_time.localeCompare(b.due_time);
      if (timeOrder) return timeOrder;
    }
    return b.created_at.localeCompare(a.created_at);
  });
}

export function deadlineLabel(
  task: Deadline,
  timezone: string,
  now = new Date(),
) {
  if (!task.due_date) return null;
  const today = todayInTimezone(now, timezone);
  const [year, month, day] = task.due_date.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const [todayYear, todayMonth, todayDay] = today.split("-").map(Number);
  const tomorrowDate = new Date(Date.UTC(todayYear, todayMonth - 1, todayDay));
  tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1);
  const tomorrow = dateKey({
    year: tomorrowDate.getUTCFullYear(),
    month: tomorrowDate.getUTCMonth() + 1,
    day: tomorrowDate.getUTCDate(),
  });
  const label =
    task.due_date === today
      ? "Hoje"
      : task.due_date === tomorrow
        ? "Amanhã"
        : new Intl.DateTimeFormat("pt-BR", {
            weekday: "short",
            day: "2-digit",
            month: "short",
            timeZone: "UTC",
          }).format(date);
  return task.due_time ? `${label} às ${task.due_time.slice(0, 5)}` : label;
}

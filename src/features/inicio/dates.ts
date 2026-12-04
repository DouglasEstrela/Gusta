type LocalDate = { year: number; month: number; day: number };

function localParts(date: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(
    parts.map(({ type, value }) => [type, Number(value)]),
  );
}

function localDate(date: Date, timezone: string): LocalDate {
  const parts = localParts(date, timezone);
  return parts as LocalDate;
}

function dateKey({ year, month, day }: LocalDate) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function dateInTimezone(date: Date, timezone: string) {
  return dateKey(localDate(date, timezone));
}

export function greetingForTimezone(date: Date, timezone: string) {
  const { hour } = localParts(date, timezone) as LocalDate & { hour: number };
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function weekRange(date: Date, timezone: string) {
  const current = localDate(date, timezone);
  const currentDate = new Date(
    Date.UTC(current.year, current.month - 1, current.day),
  );
  const mondayOffset = (currentDate.getUTCDay() + 6) % 7;
  const monday = new Date(currentDate);
  monday.setUTCDate(monday.getUTCDate() - mondayOffset);
  const sunday = new Date(monday);
  sunday.setUTCDate(sunday.getUTCDate() + 6);
  return {
    start: dateKey({
      year: monday.getUTCFullYear(),
      month: monday.getUTCMonth() + 1,
      day: monday.getUTCDate(),
    }),
    end: dateKey({
      year: sunday.getUTCFullYear(),
      month: sunday.getUTCMonth() + 1,
      day: sunday.getUTCDate(),
    }),
  };
}

export function longDateInTimezone(date: Date, timezone: string) {
  const { year, month, day } = localDate(date, timezone);
  const local = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(local);
}

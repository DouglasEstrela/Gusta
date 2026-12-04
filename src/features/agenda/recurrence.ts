export type EventInterval = {
  starts_at: string;
  ends_at: string;
};

export type WeeklySeries = EventInterval & {
  id: string;
  title: string;
  timezone: string;
  recurrence_weekdays: number[] | null;
  recurrence_until: string | null;
};

export type EventOccurrence<T extends WeeklySeries = WeeklySeries> = Omit<
  T,
  "starts_at" | "ends_at"
> & {
  starts_at: string;
  ends_at: string;
  occurrence_date: string;
};

export function addDays(date: string, amount: number) {
  const [year, month, day] = date.split("-").map(Number);
  const value = new Date(Date.UTC(year, month - 1, day + amount));
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`;
}

export function dateKeyFromInstant(instant: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

export function dateAndTimeInTimezone(instant: string, timezone: string) {
  const parts = dateTimeParts(new Date(instant), timezone);
  return {
    date: `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`,
    time: `${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`,
  };
}

function dateTimeParts(instant: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  return Object.fromEntries(
    parts.map(({ type, value }) => [type, Number(value)]),
  ) as Record<string, number>;
}

export function zonedDateTimeToIso(
  date: string,
  time: string,
  timezone: string,
) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const target = Date.UTC(year, month - 1, day, hour, minute);
  let guess = target;
  const guesses: number[] = [];
  for (let attempt = 0; attempt < 6; attempt += 1) {
    if (guesses.includes(guess)) break;
    guesses.push(guess);
    const parts = dateTimeParts(new Date(guess), timezone);
    const represented = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
    );
    const adjustment = target - represented;
    guess += adjustment;
    if (adjustment === 0) return new Date(guess).toISOString();
  }
  const candidates = [...guesses, guess].map((instant) => {
    const parts = dateTimeParts(new Date(instant), timezone);
    const represented = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
    );
    const sameDate =
      parts.year === year && parts.month === month && parts.day === day;
    return { instant, difference: represented - target, sameDate };
  });
  const afterGap = candidates
    .filter((candidate) => candidate.sameDate && candidate.difference > 0)
    .sort((a, b) => a.difference - b.difference)[0];
  const nearest = candidates.sort(
    (a, b) => Math.abs(a.difference) - Math.abs(b.difference),
  )[0];
  return new Date((afterGap ?? nearest).instant).toISOString();
}

function localDateTime(instant: Date, timezone: string) {
  const parts = dateTimeParts(instant, timezone);
  return {
    date: `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`,
    time: `${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`,
    weekday: new Date(
      Date.UTC(parts.year, parts.month - 1, parts.day),
    ).getUTCDay(),
  };
}

function wallEpoch(date: string, time: string) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return Date.UTC(year, month - 1, day, hour, minute);
}

export function intersectsIntervals(
  first: EventInterval,
  second: { starts_at: string; ends_at: string },
) {
  return (
    Date.parse(first.starts_at) <= Date.parse(second.ends_at) &&
    Date.parse(first.ends_at) >= Date.parse(second.starts_at)
  );
}

export function eventDatesInRange(
  event: { starts_at: string; ends_at: string; all_day?: boolean },
  timezone: string,
  rangeStart: string,
  rangeEnd: string,
) {
  const startDate = dateKeyFromInstant(new Date(event.starts_at), timezone);
  let endDate = dateKeyFromInstant(new Date(event.ends_at), timezone);
  const endIsMidnight =
    new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date(event.ends_at)) === "00:00";
  if (
    !event.all_day &&
    Date.parse(event.ends_at) > Date.parse(event.starts_at) &&
    endIsMidnight
  ) {
    endDate = addDays(endDate, -1);
  }
  const first = startDate > rangeStart ? startDate : rangeStart;
  const last = endDate < rangeEnd ? endDate : rangeEnd;
  if (last < first) return [];
  const days: string[] = [];
  for (let day = first; day <= last; day = addDays(day, 1)) days.push(day);
  return days;
}

export function expandWeeklySeries<T extends WeeklySeries>(
  series: T,
  rangeStart: string,
  rangeEnd: string,
): EventOccurrence<T>[] {
  const start = new Date(series.starts_at);
  const end = new Date(series.ends_at);
  const firstStart = localDateTime(start, series.timezone);
  const firstEnd = localDateTime(end, series.timezone);
  const wallDuration =
    wallEpoch(firstEnd.date, firstEnd.time) -
    wallEpoch(firstStart.date, firstStart.time);
  const weekdays = series.recurrence_weekdays ?? [];
  const lastDay =
    series.recurrence_until && series.recurrence_until < rangeEnd
      ? series.recurrence_until
      : rangeEnd;
  const durationDays = Math.max(1, Math.ceil(wallDuration / 86_400_000));
  const earliestIntersectingStart = addDays(rangeStart, -durationDays);
  const firstDay =
    firstStart.date > earliestIntersectingStart
      ? firstStart.date
      : earliestIntersectingStart;
  if (lastDay < firstDay) return [];

  const occurrences: EventOccurrence<T>[] = [];
  for (let date = firstDay; date <= lastDay; date = addDays(date, 1)) {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (date !== firstStart.date && !weekdays.includes(weekday)) continue;
    const startIso = zonedDateTimeToIso(date, firstStart.time, series.timezone);
    const endWall = new Date(wallEpoch(date, firstStart.time) + wallDuration);
    const endDate = `${endWall.getUTCFullYear()}-${String(endWall.getUTCMonth() + 1).padStart(2, "0")}-${String(endWall.getUTCDate()).padStart(2, "0")}`;
    const endTime = `${String(endWall.getUTCHours()).padStart(2, "0")}:${String(endWall.getUTCMinutes()).padStart(2, "0")}`;
    occurrences.push({
      ...series,
      starts_at: startIso,
      ends_at: zonedDateTimeToIso(endDate, endTime, series.timezone),
      occurrence_date: date,
    });
  }
  return occurrences;
}

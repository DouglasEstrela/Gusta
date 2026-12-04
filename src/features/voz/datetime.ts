import {
  addDays,
  dateKeyFromInstant,
  zonedDateTimeToIso,
} from "../agenda/recurrence";
import { normalize } from "./normalize";
import { parseNumber, parseSpokenNumber } from "./numbers";

const weekdays = [
  "domingo",
  "segunda",
  "terca",
  "quarta",
  "quinta",
  "sexta",
  "sabado",
];
const months = [
  "janeiro",
  "fevereiro",
  "marco",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const clockParts = (date: Date, timezone: string) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
export type ParsedDateTime = {
  data?: string;
  hora?: string;
  instante?: string;
  textoRestante: string;
};

function restoreOriginalWords(original: string, normalizedRemaining: string) {
  const wanted = normalizedRemaining.split(" ").filter(Boolean);
  if (!wanted.length) return "";
  const words = [...original.matchAll(/[\p{L}\p{N}]+/gu)].map(
    (match) => match[0],
  );
  const kept: string[] = [];
  let cursor = 0;
  for (const word of words) {
    if (normalize(word) === wanted[cursor]) {
      kept.push(word);
      cursor += 1;
    }
    if (cursor === wanted.length) break;
  }
  return cursor === wanted.length ? kept.join(" ") : normalizedRemaining;
}

export function parseDateTime(
  text: string,
  now: Date,
  timezone: string,
): ParsedDateTime {
  const protectedText = text
    .replace(/\b(\d{1,2}):(\d{2})\b/g, " $1h$2 ")
    .replace(/\b(\d{1,2})\/(\d{1,2})\b/g, " dia $1 de $2 ");
  let remaining = normalize(protectedText);
  let date: string | undefined;
  let time: string | undefined;
  const nowLocal = clockParts(now, timezone);
  const today = `${nowLocal.year}-${nowLocal.month}-${nowLocal.day}`;
  const consume = (
    pattern: RegExp,
    fn: (match: RegExpMatchArray) => void | boolean,
  ) => {
    const match = remaining.match(pattern);
    if (match && fn(match) !== false) {
      remaining = remaining.replace(match[0], " ").replace(/\s+/g, " ").trim();
    }
  };
  consume(/\bdepois de amanha\b/, () => {
    date = addDays(today, 2);
  });
  if (!date)
    consume(/\bamanha\b/, () => {
      date = addDays(today, 1);
    });
  if (!date)
    consume(/\bhoje\b/, () => {
      date = today;
    });
  if (!date)
    consume(
      /\b(?:segunda|terca|quarta|quinta|sexta|sabado|domingo)(?: feira)?\b/,
      (m) => {
        const weekday = weekdays.indexOf(m[0].replace(" feira", ""));
        const current = new Date(`${today}T00:00:00Z`).getUTCDay();
        date = addDays(today, (weekday - current + 7) % 7 || 7);
      },
    );
  if (!date)
    consume(
      /\bdia (\d{1,2}|[a-z]+)(?: de (\d{1,2}|janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro))?\b/,
      (m) => {
        const day = parseNumber(m[1]);
        if (!day || day > 31) return false;
        const month = m[2]
          ? /^\d+$/.test(m[2])
            ? Number(m[2])
            : months.indexOf(m[2]) + 1
          : Number(nowLocal.month);
        if (month < 1 || month > 12) return false;
        let year = Number(nowLocal.year);
        if (
          month < Number(nowLocal.month) ||
          (month === Number(nowLocal.month) && day < Number(nowLocal.day))
        )
          year++;
        date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      },
    );
  if (!date)
    consume(
      /\b(\d{1,2}|[a-z]+) de (janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b/,
      (m) => {
        const day = parseNumber(m[1]);
        if (!day || day > 31) return false;
        const month = months.indexOf(m[2]) + 1;
        let year = Number(nowLocal.year);
        if (
          month < Number(nowLocal.month) ||
          (month === Number(nowLocal.month) && day < Number(nowLocal.day))
        )
          year++;
        date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      },
    );
  let relative: Date | undefined;
  consume(
    /\b(?:daqui a|em) (\d+(?:[,.]\d+)?|[a-z ]+?) (minutos?|horas?)\b/,
    (m) => {
      const amount = parseNumber(m[1]);
      if (amount !== null)
        relative = new Date(
          now.getTime() + amount * (m[2].startsWith("hora") ? 3600000 : 60000),
        );
    },
  );
  if (!time)
    consume(/\b(?:meio dia)\b/, () => {
      time = "12:00";
    });
  if (!time)
    consume(/\b(?:meia noite)\b/, () => {
      time = "00:00";
    });
  if (!time)
    consume(/\b(?:as )?(\d{1,2}) e meia\b/, (m) => {
      const hour = Number(m[1]);
      if (hour < 24) time = `${String(hour).padStart(2, "0")}:30`;
    });
  if (!time)
    consume(/\b(?:as )?(\d{1,2}) e (quinze|quarenta e cinco)\b/, (m) => {
      const hour = Number(m[1]);
      if (hour < 24)
        time = `${String(hour).padStart(2, "0")}:${m[2] === "quinze" ? "15" : "45"}`;
    });
  if (!time)
    consume(/\b(?:as )?([a-z]+) e meia\b/, (m) => {
      const hour = parseNumber(m[1]);
      if (hour !== null && hour < 24)
        time = `${String(hour).padStart(2, "0")}:30`;
    });
  if (!time)
    consume(/\b(?:as )?([a-z]+) e (quinze|quarenta e cinco)\b/, (m) => {
      const hour = parseNumber(m[1]);
      if (hour !== null && hour < 24)
        time = `${String(hour).padStart(2, "0")}:${m[2] === "quinze" ? "15" : "45"}`;
    });
  if (!time)
    consume(/\b(?:as )?(\d{1,2})(?: ([0-5]\d)|h(?:([0-5]\d))?)?\b/, (m) => {
      const hour = Number(m[1]);
      if (hour < 24)
        time = `${String(hour).padStart(2, "0")}:${m[2] ?? m[3] ?? "00"}`;
      else return false;
    });
  if (!time)
    consume(/\bas ([a-z]+)\b/, (m) => {
      const hour = parseSpokenNumber(m[1])?.value;
      if (hour !== undefined && hour < 24)
        time = `${String(hour).padStart(2, "0")}:00`;
      else return false;
    });
  if (relative) {
    const p = clockParts(relative, timezone);
    date = `${p.year}-${p.month}-${p.day}`;
    time = `${p.hour}:${p.minute}`;
  }
  let instante: string | undefined;
  if (
    date &&
    time &&
    /^\d{4}-\d\d-\d\d$/.test(date) &&
    Number(time.slice(0, 2)) < 24
  )
    instante = zonedDateTimeToIso(date, time, timezone);
  return {
    ...(date ? { data: date } : {}),
    ...(time ? { hora: time } : {}),
    ...(instante ? { instante } : {}),
    textoRestante: restoreOriginalWords(text, remaining),
  };
}

export function todayInTimezone(now: Date, timezone: string) {
  return dateKeyFromInstant(now, timezone);
}

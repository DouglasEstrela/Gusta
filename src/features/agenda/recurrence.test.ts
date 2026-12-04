import { describe, expect, it } from "vitest";
import { eventInputSchema } from "./schemas";
import {
  expandWeeklySeries,
  eventDatesInRange,
  intersectsIntervals,
  zonedDateTimeToIso,
} from "./recurrence";
import { monthGridRange, shiftPeriod, startOfWeek } from "./dates";

function series(overrides: Record<string, unknown> = {}) {
  return {
    id: "event-1",
    title: "Aula",
    starts_at: "2026-04-06T12:00:00.000Z",
    ends_at: "2026-04-06T13:00:00.000Z",
    timezone: "America/Sao_Paulo",
    recurrence_weekdays: [1],
    recurrence_until: null,
    ...overrides,
  };
}

describe("expansão semanal", () => {
  it("mantém a primeira ocorrência mesmo quando o dia não está na lista", () => {
    const expanded = expandWeeklySeries(
      series({ recurrence_weekdays: [3] }),
      "2026-04-06",
      "2026-04-15",
    );
    expect(expanded.map((item) => item.occurrence_date)).toEqual([
      "2026-04-06",
      "2026-04-08",
      "2026-04-15",
    ]);
  });

  it("expande vários dias da semana e mantém o horário de parede", () => {
    const expanded = expandWeeklySeries(
      series({ recurrence_weekdays: [1, 3, 5] }),
      "2026-04-06",
      "2026-04-10",
    );
    expect(expanded.map((item) => item.occurrence_date)).toEqual([
      "2026-04-06",
      "2026-04-08",
      "2026-04-10",
    ]);
    expect(new Date(expanded[1].starts_at).toISOString()).toBe(
      "2026-04-08T12:00:00.000Z",
    );
  });

  it("respeita intervalo parcial e inclui a data final", () => {
    const expanded = expandWeeklySeries(
      series({ recurrence_until: "2026-04-20" }),
      "2026-04-13",
      "2026-04-30",
    );
    expect(expanded.map((item) => item.occurrence_date)).toEqual([
      "2026-04-13",
      "2026-04-20",
    ]);
  });

  it("trata viradas de mês e de ano", () => {
    const monthly = expandWeeklySeries(
      series({
        starts_at: "2026-12-28T12:00:00.000Z",
        ends_at: "2026-12-28T13:00:00.000Z",
        recurrence_until: "2027-01-11",
      }),
      "2026-12-28",
      "2027-01-11",
    );
    expect(monthly.map((item) => item.occurrence_date)).toEqual([
      "2026-12-28",
      "2027-01-04",
      "2027-01-11",
    ]);
    expect(startOfWeek("2026-11-01")).toBe("2026-10-26");
    expect(monthGridRange("2026-12-15")).toEqual({
      start: "2026-11-30",
      end: "2027-01-03",
    });
    expect(shiftPeriod("2026-01-31", 1, "month")).toBe("2026-02-28");
  });

  it("interpreta o horário semanal no fuso salvo no evento", () => {
    const start = zonedDateTimeToIso("2026-04-06", "09:30", "America/New_York");
    expect(start).toBe("2026-04-06T13:30:00.000Z");
    const expanded = expandWeeklySeries(
      series({
        starts_at: start,
        ends_at: zonedDateTimeToIso("2026-04-06", "10:30", "America/New_York"),
        timezone: "America/New_York",
        recurrence_weekdays: [1, 2],
      }),
      "2026-04-06",
      "2026-04-07",
    );
    expect(expanded[1].starts_at).toBe("2026-04-07T13:30:00.000Z");
  });

  it("mantém o horário de parede ao atravessar o início do horário de verão", () => {
    const expanded = expandWeeklySeries(
      series({
        starts_at: "2026-03-06T14:00:00.000Z",
        ends_at: "2026-03-06T15:00:00.000Z",
        timezone: "America/New_York",
        recurrence_weekdays: [5],
      }),
      "2026-03-06",
      "2026-03-13",
    );
    expect(expanded.map((item) => item.starts_at)).toEqual([
      "2026-03-06T14:00:00.000Z",
      "2026-03-13T13:00:00.000Z",
    ]);
  });

  it("avança para o primeiro horário válido quando a hora local não existe", () => {
    const instant = zonedDateTimeToIso(
      "2026-03-08",
      "02:30",
      "America/New_York",
    );
    expect(instant).toBe("2026-03-08T07:30:00.000Z");
  });
});

describe("intervalos e calendário", () => {
  it("detecta interseção inclusive entre limites", () => {
    expect(
      intersectsIntervals(
        { starts_at: "2026-04-01T10:00:00Z", ends_at: "2026-04-01T11:00:00Z" },
        { starts_at: "2026-04-01T11:00:00Z", ends_at: "2026-04-01T12:00:00Z" },
      ),
    ).toBe(true);
    expect(
      intersectsIntervals(
        { starts_at: "2026-04-01T10:00:00Z", ends_at: "2026-04-01T11:00:00Z" },
        { starts_at: "2026-04-01T11:00:01Z", ends_at: "2026-04-01T12:00:00Z" },
      ),
    ).toBe(false);
  });

  it("inclui evento de dia inteiro e cada dia de evento com vários dias", () => {
    expect(
      eventDatesInRange(
        {
          starts_at: "2026-04-01T03:00:00Z",
          ends_at: "2026-04-02T02:59:00Z",
          all_day: true,
        },
        "America/Sao_Paulo",
        "2026-04-01",
        "2026-04-03",
      ),
    ).toEqual(["2026-04-01"]);
    expect(
      eventDatesInRange(
        { starts_at: "2026-04-01T12:00:00Z", ends_at: "2026-04-03T12:00:00Z" },
        "UTC",
        "2026-04-01",
        "2026-04-04",
      ),
    ).toEqual(["2026-04-01", "2026-04-02", "2026-04-03"]);
  });
});

describe("validação de compromissos", () => {
  const valid = {
    title: "Prova",
    description: "",
    location: "",
    category: "prova",
    allDay: "false",
    startDate: "2026-04-06",
    startTime: "09:00",
    endDate: "2026-04-06",
    endTime: "10:00",
    recurrence: "none",
    weekdays: [],
    recurrenceUntil: "",
  };

  it("aceita compromisso válido e igualdade de início/fim", () => {
    expect(
      eventInputSchema.safeParse({ ...valid, endTime: "09:00" }).success,
    ).toBe(true);
  });

  it("valida título, categoria, intervalo e repetição semanal", () => {
    expect(eventInputSchema.safeParse({ ...valid, title: " " }).success).toBe(
      false,
    );
    expect(
      eventInputSchema.safeParse({ ...valid, category: "invalida" }).success,
    ).toBe(false);
    expect(
      eventInputSchema.safeParse({ ...valid, endDate: "2026-04-05" }).success,
    ).toBe(false);
    expect(
      eventInputSchema.safeParse({ ...valid, recurrence: "weekly" }).success,
    ).toBe(false);
    expect(
      eventInputSchema.safeParse({
        ...valid,
        recurrence: "weekly",
        weekdays: [1],
        recurrenceUntil: "2026-04-05",
      }).success,
    ).toBe(false);
  });
});

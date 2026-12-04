import { describe, expect, it } from "vitest";
import { workloadConfig } from "./config";
import { computeDayLoad } from "./load";
import { eventContributionForDay } from "./load";
import { isApplicable } from "../habitos/stats";
import { dayRange } from "../../lib/time";

const empty = {
  events: [],
  tasks: [],
  overduePending: 0,
  isToday: false,
  activeHabits: 0,
};

describe("computeDayLoad", () => {
  it("soma cada componente isoladamente", () => {
    expect(computeDayLoad({ ...empty, events: [{ minutes: 60 }] }).points).toBe(
      2,
    );
    expect(
      computeDayLoad({
        ...empty,
        tasks: [{ id: "a", quadrant: "fazer_agora" }],
      }).points,
    ).toBe(3);
    expect(
      computeDayLoad({ ...empty, overduePending: 2, isToday: true }).points,
    ).toBe(2);
    expect(computeDayLoad({ ...empty, activeHabits: 2 }).points).toBe(1);
  });

  it("usa os pesos de cada quadrante e da caixa de entrada", () => {
    const quadrants = [
      ["fazer_agora", 3],
      ["planejar", 2],
      ["delegar", 1],
      ["eliminar", 1],
      [null, 2],
    ] as const;
    for (const [quadrant, expected] of quadrants) {
      expect(
        computeDayLoad({
          ...empty,
          tasks: [{ id: String(quadrant), quadrant }],
        }).points,
      ).toBe(expected);
    }
  });

  it("limita cada compromisso a oito horas por dia", () => {
    expect(
      computeDayLoad({ ...empty, events: [{ minutes: 600 }] }).points,
    ).toBe(16);
  });

  it("divide compromisso que cruza meia-noite entre os dias locais", () => {
    const event = {
      starts_at: "2026-12-05T02:00:00.000Z",
      ends_at: "2026-12-05T04:00:00.000Z",
      all_day: false,
    };
    expect(
      eventContributionForDay(event, "2026-12-04", "America/Bahia"),
    ).toEqual({ minutes: 60 });
    expect(
      eventContributionForDay(event, "2026-12-05", "America/Bahia"),
    ).toEqual({ minutes: 60 });
  });

  it("conta compromisso de dia inteiro como pontuação fixa", () => {
    expect(
      computeDayLoad({ ...empty, events: [{ minutes: 0, allDay: true }] })
        .points,
    ).toBe(2);
  });

  it("aplica hábito somente nos dias da semana configurados", () => {
    expect(isApplicable([2, 4], "2026-12-08")).toBe(true);
    expect(isApplicable([2, 4], "2026-12-09")).toBe(false);
  });

  it("usa os limites do dia no fuso local, inclusive quando UTC muda de data", () => {
    expect(dayRange("2026-12-04", "Pacific/Kiritimati")).toEqual([
      "2026-12-03T10:00:00.000Z",
      "2026-12-04T10:00:00.000Z",
    ]);
  });

  it("conta tarefa com prazo e conclusão no dia uma única vez por id", () => {
    expect(
      computeDayLoad({
        ...empty,
        tasks: [
          { id: "a", quadrant: "planejar" },
          { id: "a", quadrant: "planejar" },
        ],
      }).points,
    ).toBe(2);
  });

  it("limita atrasadas a cinco pontos e só inclui no dia atual", () => {
    expect(
      computeDayLoad({ ...empty, overduePending: 9, isToday: true }).points,
    ).toBe(5);
    expect(
      computeDayLoad({ ...empty, overduePending: 9, isToday: false }).points,
    ).toBe(0);
  });

  it.each([
    [3.5, "low"],
    [4, "adequate"],
    [9.5, "adequate"],
    [10, "high"],
    [13.5, "high"],
    [14, "overload"],
  ] as const)("classifica %s pontos como %s", (points, expected) => {
    const result = computeDayLoad({ ...empty, activeHabits: points * 2 });
    expect(result.level).toBe(expected);
  });

  it("retorna o estado vazio com nota e referências da configuração", () => {
    const result = computeDayLoad(empty);
    expect(result).toMatchObject({
      level: "low",
      points: 0,
      note: "Nenhuma atividade registrada",
      items: [],
    });
    expect(workloadConfig.referenceCapacity).toBe(16);
  });
});

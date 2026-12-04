import { describe, expect, it } from "vitest";
import {
  activityForLastFourWeeks,
  countCompletionsInWeek,
  formatDateRange,
} from "./stats";

describe("estatísticas do perfil", () => {
  it("conta tarefas pela data local, inclusive às 23:30", () => {
    const row = { completed_at: "2026-06-01T02:30:00.000Z" };
    expect(
      countCompletionsInWeek(
        [row],
        new Date("2026-06-01T12:00:00Z"),
        "America/Sao_Paulo",
      ),
    ).toBe(0);
    const weeks = activityForLastFourWeeks(
      { tasks: [row], habits: [], diary: [] },
      new Date("2026-06-01T12:00:00Z"),
      "America/Sao_Paulo",
    );
    expect(weeks[2].tasks).toBe(1);
  });

  it("agrupa janelas semanais e devolve semanas sem atividade com zeros", () => {
    const weeks = activityForLastFourWeeks(
      { tasks: [], habits: [], diary: [] },
      new Date("2026-06-03T12:00:00Z"),
      "America/Bahia",
    );
    expect(weeks).toHaveLength(4);
    expect(weeks[0].start).toBe("2026-05-11");
    expect(weeks[3].current).toBe(true);
    expect(
      weeks.every((week) => week.tasks + week.habits + week.diary === 0),
    ).toBe(true);
  });

  it("formata intervalos em português na virada do mês", () => {
    expect(formatDateRange("2026-05-25", "2026-05-31")).toMatch(
      /25.*mai.*31.*mai/i,
    );
    expect(
      activityForLastFourWeeks(
        { tasks: [], habits: [], diary: [] },
        new Date("2026-06-01T12:00:00Z"),
        "America/Bahia",
      )[3].start,
    ).toBe("2026-06-01");
  });
});

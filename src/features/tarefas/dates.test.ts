import { describe, expect, it } from "vitest";
import { deadlineLabel, isOverdue, todayInTimezone } from "./dates";

describe("datas de tarefas por fuso", () => {
  it("calcula hoje corretamente ao atravessar a virada do dia", () => {
    const now = new Date("2026-12-05T02:30:00.000Z");
    expect(todayInTimezone(now, "America/Sao_Paulo")).toBe("2026-12-04");
    expect(todayInTimezone(now, "Europe/Lisbon")).toBe("2026-12-05");
  });

  it("rotula hoje e amanhã no fuso do perfil", () => {
    const now = new Date("2026-12-04T15:00:00.000Z");
    expect(
      deadlineLabel(
        { due_date: "2026-12-04", due_time: null },
        "America/Sao_Paulo",
        now,
      ),
    ).toBe("Hoje");
    expect(
      deadlineLabel(
        { due_date: "2026-12-05", due_time: null },
        "America/Sao_Paulo",
        now,
      ),
    ).toBe("Amanhã");
  });

  it("considera vencida uma tarefa de hoje só depois da hora", () => {
    const task = { due_date: "2026-12-04", due_time: "12:00:00" };
    expect(
      isOverdue(task, "America/Sao_Paulo", new Date("2026-12-04T14:00:00Z")),
    ).toBe(false);
    expect(
      isOverdue(task, "America/Sao_Paulo", new Date("2026-12-04T15:01:00Z")),
    ).toBe(true);
  });

  it("respeita fusos diferentes ao comparar o mesmo instante", () => {
    const task = { due_date: "2026-12-05", due_time: "06:00:00" };
    const now = new Date("2026-12-05T03:45:00Z");
    expect(isOverdue(task, "America/Sao_Paulo", now)).toBe(false);
    expect(isOverdue(task, "Asia/Tokyo", now)).toBe(true);
  });

  it("trata ausência de data e de hora", () => {
    const now = new Date("2026-12-04T18:00:00Z");
    expect(
      isOverdue({ due_date: null, due_time: null }, "America/Sao_Paulo", now),
    ).toBe(false);
    expect(
      isOverdue(
        { due_date: "2026-12-04", due_time: null },
        "America/Sao_Paulo",
        now,
      ),
    ).toBe(false);
    expect(
      deadlineLabel(
        { due_date: null, due_time: null },
        "America/Sao_Paulo",
        now,
      ),
    ).toBeNull();
  });

  it("considera vencida qualquer data anterior a hoje", () => {
    expect(
      isOverdue(
        { due_date: "2026-12-03", due_time: null },
        "America/Sao_Paulo",
        new Date("2026-12-04T15:00:00Z"),
      ),
    ).toBe(true);
  });
});

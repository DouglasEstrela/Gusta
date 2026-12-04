import { describe, expect, it } from "vitest";
import {
  dateInTimezone,
  greetingForTimezone,
  longDateInTimezone,
  weekRange,
} from "./dates";

describe("datas e saudações da página Início", () => {
  it("escolhe saudação conforme a hora local", () => {
    expect(
      greetingForTimezone(new Date("2026-06-15T14:59:00Z"), "America/Bahia"),
    ).toBe("Bom dia");
    expect(
      greetingForTimezone(new Date("2026-06-15T15:00:00Z"), "America/Bahia"),
    ).toBe("Boa tarde");
    expect(
      greetingForTimezone(new Date("2026-06-15T21:00:00Z"), "America/Bahia"),
    ).toBe("Boa noite");
  });

  it("obtém hoje pelo fuso do perfil", () => {
    const instant = new Date("2026-01-01T02:00:00Z");
    expect(dateInTimezone(instant, "America/Bahia")).toBe("2025-12-31");
    expect(dateInTimezone(instant, "Asia/Tokyo")).toBe("2026-01-01");
  });

  it("calcula a semana de segunda a domingo ao virar o mês", () => {
    expect(
      weekRange(new Date("2026-12-01T15:00:00Z"), "America/Bahia"),
    ).toEqual({
      start: "2026-11-30",
      end: "2026-12-06",
    });
  });

  it("formata a data por extenso em português", () => {
    expect(
      longDateInTimezone(new Date("2026-12-04T15:00:00Z"), "America/Bahia"),
    ).toBe("sexta-feira, 4 de dezembro de 2026");
  });
});

import { describe, expect, it } from "vitest";
import { diaryEntrySchema } from "./schemas";

const today = "2026-12-04";

describe("validação da entrada diária", () => {
  it("aceita conteúdo com humor opcional e remove espaços externos", () => {
    const parsed = diaryEntrySchema(today).safeParse({
      day: today,
      content: "  Hoje escrevi.  ",
      mood: "4",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.content).toBe("Hoje escrevi.");
    expect(
      diaryEntrySchema(today).safeParse({ day: today, content: "Registro" })
        .success,
    ).toBe(true);
  });

  it("rejeita datas futuras, impossíveis e conteúdo vazio", () => {
    const schema = diaryEntrySchema(today);
    expect(
      schema.safeParse({ day: "2026-12-05", content: "Texto", mood: "" })
        .success,
    ).toBe(false);
    expect(
      schema.safeParse({ day: "2026-02-30", content: "Texto", mood: "" })
        .success,
    ).toBe(false);
    expect(
      schema.safeParse({ day: today, content: "   ", mood: "" }).success,
    ).toBe(false);
  });

  it("limita o texto a 10.000 caracteres e o humor entre 1 e 5", () => {
    const schema = diaryEntrySchema(today);
    expect(
      schema.safeParse({ day: today, content: "a".repeat(10000), mood: "1" })
        .success,
    ).toBe(true);
    expect(
      schema.safeParse({ day: today, content: "a".repeat(10001), mood: "" })
        .success,
    ).toBe(false);
    expect(
      schema.safeParse({ day: today, content: "Texto", mood: "6" }).success,
    ).toBe(false);
  });
});

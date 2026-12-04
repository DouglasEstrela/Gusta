import { describe, expect, it } from "vitest";
import { normalize } from "./normalize";
import { parseNumber } from "./numbers";

describe("normalização e números pt-BR", () => {
  it.each([
    ["7", 7],
    ["7,5", 7.5],
    ["7.5", 7.5],
    ["sete", 7],
    ["quarenta e cinco", 45],
    ["cem", 100],
    ["duzentos e trinta", 230],
    ["meia", 0.5],
    ["e meia", 0.5],
    ["e quinze", 0.25],
    ["e quarenta e cinco", 0.75],
    ["um quarto", 0.25],
    ["meia hora", 0.5],
  ])("interpreta %s", (text, expected) =>
    expect(parseNumber(text)).toBe(expected),
  );
  it("normaliza acentos, pontuação e espaços", () =>
    expect(normalize("  Ágenda,  Hoje! ")).toBe("agenda hoje"));
});

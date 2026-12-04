import { describe, expect, it } from "vitest";
import { isValidTimezone, listTimezones } from "./timezones";

describe("timezones", () => {
  it("valida fusos reconhecidos e rejeita valores inválidos", () => {
    expect(isValidTimezone("America/Bahia")).toBe(true);
    expect(isValidTimezone("UTC")).toBe(true);
    expect(isValidTimezone("fuso/inexistente")).toBe(false);
  });

  it("prioriza os fusos brasileiros e não repete valores", () => {
    const values = listTimezones();
    expect(values.slice(0, 11)).toEqual([
      "America/Sao_Paulo",
      "America/Bahia",
      "America/Fortaleza",
      "America/Recife",
      "America/Belem",
      "America/Manaus",
      "America/Cuiaba",
      "America/Campo_Grande",
      "America/Porto_Velho",
      "America/Rio_Branco",
      "America/Noronha",
    ]);
    expect(new Set(values).size).toBe(values.length);
  });
});

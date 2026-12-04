import { describe, expect, it } from "vitest";
import { parseDateTime } from "./datetime";

describe("data e hora no fuso", () => {
  const now = new Date("2026-12-04T15:00:00.000Z");
  const timezone = "America/Bahia";
  it.each([
    ["hoje", "2026-12-04"],
    ["amanhã", "2026-12-05"],
    ["depois de amanhã", "2026-12-06"],
    ["dia 15", "2026-12-15"],
    ["15 de dezembro", "2026-12-15"],
    ["15/12", "2026-12-15"],
  ])("lê a data %s", (phrase, date) =>
    expect(parseDateTime(phrase, now, timezone).data).toBe(date),
  );
  it("avança o mês na virada do ano", () =>
    expect(
      parseDateTime(
        "depois de amanhã",
        new Date("2026-12-31T15:00:00Z"),
        timezone,
      ).data,
    ).toBe("2027-01-02"));
  it("usa a próxima semana quando o dia da semana é hoje", () =>
    expect(
      parseDateTime("domingo", new Date("2026-12-06T15:00:00Z"), timezone).data,
    ).toBe("2026-12-13"));
  it("interpreta horários falados e digitados", () => {
    expect(parseDateTime("amanhã às 8 e meia", now, timezone).hora).toBe(
      "08:30",
    );
    expect(parseDateTime("às 14:30", now, timezone).hora).toBe("14:30");
    expect(parseDateTime("às 14h", now, timezone).hora).toBe("14:00");
    expect(parseDateTime("às oito", now, timezone).hora).toBe("08:00");
  });
  it("reconhece meia-noite e meio-dia", () => {
    expect(parseDateTime("meia-noite", now, timezone).hora).toBe("00:00");
    expect(parseDateTime("meio-dia", now, timezone).hora).toBe("12:00");
  });
  it("calcula relativo que cruza a meia-noite", () => {
    const result = parseDateTime(
      "daqui a 30 minutos",
      new Date("2026-12-05T02:45:00Z"),
      timezone,
    );
    expect(result.data).toBe("2026-12-05");
    expect(result.hora).toBe("00:15");
  });
  it("converte o mesmo horário no fuso indicado", () => {
    const bahia = parseDateTime("amanhã às 8", now, "America/Bahia").instante;
    const tokyo = parseDateTime("amanhã às 8", now, "Asia/Tokyo").instante;
    expect(Date.parse(bahia!)).not.toBe(Date.parse(tokyo!));
  });
});

import { describe, expect, it } from "vitest";
import {
  base64UrlToBytes,
  isFutureReminder,
  localReminderToIso,
  repeatLabel,
} from "./dates";
import { reminderInputSchema } from "./schemas";

describe("helpers de alarmes", () => {
  it("converte horário local em fusos distintos e na virada do dia", () => {
    expect(localReminderToIso("2026-01-01", "00:30", "America/Sao_Paulo")).toBe(
      "2026-01-01T03:30:00.000Z",
    );
    expect(
      localReminderToIso("2026-01-01", "00:30", "Pacific/Kiritimati"),
    ).toBe("2025-12-31T10:30:00.000Z");
  });
  it("valida formulário e horário futuro", () => {
    expect(
      reminderInputSchema.safeParse({
        title: "Ler",
        date: "2026-01-01",
        time: "10:00",
        repeat: "none",
      }).success,
    ).toBe(true);
    expect(
      reminderInputSchema.safeParse({
        title: "Ler",
        date: "2026-02-30",
        time: "10:00",
        repeat: "none",
      }).success,
    ).toBe(false);
    expect(
      reminderInputSchema.safeParse({
        title: "",
        date: "x",
        time: "25:00",
        repeat: "hourly",
      }).success,
    ).toBe(false);
    expect(
      isFutureReminder(
        "2026-01-02T00:00:00Z",
        new Date("2026-01-01T00:00:00Z"),
      ),
    ).toBe(true);
    expect(
      isFutureReminder(
        "2026-01-01T00:00:00Z",
        new Date("2026-01-01T00:00:00Z"),
      ),
    ).toBe(false);
  });
  it("formata repetição e decodifica base64url", () => {
    expect(repeatLabel("daily")).toBe("Todos os dias");
    expect(repeatLabel("weekly")).toBe("Toda semana");
    expect(repeatLabel("none")).toBe("Não repete");
    expect([...base64UrlToBytes("AQID")]).toEqual([1, 2, 3]);
  });
});

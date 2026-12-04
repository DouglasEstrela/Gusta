import { describe, expect, it } from "vitest";
import { isNotFutureDate } from "../../lib/date-keys";
import { isApplicable, summarizeHabitWeek } from "./stats";
import { habitInputSchema } from "./schemas";

describe("habit schedule and weekly summary", () => {
  it("checks whether a habit applies on a date", () => {
    expect(isApplicable([1, 3, 5], "2026-12-04")).toBe(true);
    expect(isApplicable([1, 3, 5], "2026-12-05")).toBe(false);
  });

  it("summarizes only scheduled days through the selected weekday", () => {
    expect(
      summarizeHabitWeek([2, 4, 6], ["2026-12-01", "2026-12-03"], "2026-12-06"),
    ).toEqual({
      applicableDays: 3,
      doneDays: 2,
      label: "2 de 3 dias nesta semana",
    });
    expect(
      summarizeHabitWeek([2, 4, 6], ["2026-12-01"], "2026-12-02").label,
    ).toBe("1 de 1 dia nesta semana");
  });

  it("keeps Monday to Sunday across a month boundary", () => {
    expect(
      summarizeHabitWeek([1, 5, 0], ["2026-01-26", "2026-01-30"], "2026-02-01"),
    ).toEqual({
      applicableDays: 3,
      doneDays: 2,
      label: "2 de 3 dias nesta semana",
    });
  });

  it("rejects future dates and invalid schedules", () => {
    expect(isNotFutureDate("2026-12-05", "2026-12-04")).toBe(false);
    expect(isNotFutureDate("2026-12-04", "2026-12-04")).toBe(true);
    expect(
      habitInputSchema.safeParse({ title: "Caminhar", weekdays: [1, 3] })
        .success,
    ).toBe(true);
    expect(
      habitInputSchema.safeParse({ title: "", weekdays: [] }).success,
    ).toBe(false);
  });
});

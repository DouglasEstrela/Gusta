import { describe, expect, it } from "vitest";
import { dateInTimezone } from "../inicio/dates";
import { goalProgress, isOverdue } from "./progress";
import { goalInputSchema, milestoneInputSchema } from "./schemas";

describe("goalProgress", () => {
  it("reports a goal without milestones", () =>
    expect(goalProgress(0, 0)).toEqual({
      completed: 0,
      total: 0,
      label: "Sem marcos",
    }));
  it.each([
    [0, 5, "0 de 5 marcos"],
    [3, 5, "3 de 5 marcos"],
    [5, 5, "5 de 5 marcos"],
  ])("formats %i/%i", (done, total, label) => {
    expect(goalProgress(done, total).label).toBe(label);
  });
});

describe("isOverdue", () => {
  it("compares calendar dates and only active goals", () => {
    expect(isOverdue("2026-12-03", "active", "2026-12-04")).toBe(true);
    expect(isOverdue(null, "active", "2026-12-04")).toBe(false);
    expect(isOverdue("2026-12-04", "active", "2026-12-04")).toBe(false);
    expect(isOverdue("2026-12-03", "done", "2026-12-04")).toBe(false);
  });

  it("honors the date in the profile timezone across midnight", () => {
    const localToday = dateInTimezone(
      new Date("2026-12-04T02:30:00Z"),
      "America/Sao_Paulo",
    );
    expect(localToday).toBe("2026-12-03");
    expect(isOverdue("2026-12-02", "active", localToday)).toBe(true);
    expect(isOverdue("2026-12-03", "active", localToday)).toBe(false);
  });
});

describe("goal schemas", () => {
  it("accepts valid goals and optional dates", () => {
    expect(
      goalInputSchema.safeParse({
        title: "Estudar",
        description: "",
        horizon: "curto",
        targetDate: "",
      }).success,
    ).toBe(true);
  });
  it("returns Portuguese validation messages", () => {
    const result = goalInputSchema.safeParse({
      title: "",
      description: "",
      horizon: "errado",
      targetDate: "",
    });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(result.error.issues.map((issue) => issue.message)).toContain(
        "Informe o título.",
      );
    expect(milestoneInputSchema.safeParse({ title: "" }).success).toBe(false);
  });
});

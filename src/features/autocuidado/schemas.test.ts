import { describe, expect, it } from "vitest";
import { selfcareInputSchema } from "./schemas";
import { selfcareKinds } from "./kinds";

describe("selfcare amount validation", () => {
  it.each(
    selfcareKinds.flatMap(
      (kind) =>
        [
          [kind.key, kind.min, true],
          [kind.key, kind.max, true],
          [kind.key, kind.max + kind.step, false],
        ] as const,
    ),
  )("validates %s amount %s", (kind, amount, valid) => {
    expect(
      selfcareInputSchema.safeParse({
        day: "2026-12-04",
        kind,
        amount: String(amount),
        quality: "",
        notes: "",
      }).success,
    ).toBe(valid);
  });

  it("enforces the sleep step and quality bounds", () => {
    expect(
      selfcareInputSchema.safeParse({
        day: "2026-12-04",
        kind: "sono",
        amount: "7.5",
        quality: "5",
        notes: "",
      }).success,
    ).toBe(true);
    expect(
      selfcareInputSchema.safeParse({
        day: "2026-12-04",
        kind: "sono",
        amount: "7.2",
        quality: "",
        notes: "",
      }).success,
    ).toBe(false);
    expect(
      selfcareInputSchema.safeParse({
        day: "2026-12-04",
        kind: "sono",
        amount: "7",
        quality: "6",
        notes: "",
      }).success,
    ).toBe(false);
  });
});

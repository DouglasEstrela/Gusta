import { describe, expect, it } from "vitest";
import { dayRange } from "./time";

function contains(range: [string, string], instant: string) {
  const value = Date.parse(instant);
  return value >= Date.parse(range[0]) && value < Date.parse(range[1]);
}

describe("limite do dia local em UTC", () => {
  it("inclui 23:30 local quando o instante UTC já está no dia seguinte", () => {
    const range = dayRange("2026-12-04", "America/Bahia");
    expect(range).toEqual([
      "2026-12-04T03:00:00.000Z",
      "2026-12-05T03:00:00.000Z",
    ]);
    expect(contains(range, "2026-12-05T02:30:00.000Z")).toBe(true);
  });

  it("inclui 00:10 local quando o instante UTC ainda está no dia anterior", () => {
    const range = dayRange("2026-12-04", "Pacific/Kiritimati");
    expect(range).toEqual([
      "2026-12-03T10:00:00.000Z",
      "2026-12-04T10:00:00.000Z",
    ]);
    expect(contains(range, "2026-12-03T10:10:00.000Z")).toBe(true);
  });
});

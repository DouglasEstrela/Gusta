import { addDays, zonedDateTimeToIso } from "../features/agenda/recurrence";

export function dayRange(day: string, timezone: string): [string, string] {
  return [
    zonedDateTimeToIso(day, "00:00", timezone),
    zonedDateTimeToIso(addDays(day, 1), "00:00", timezone),
  ];
}

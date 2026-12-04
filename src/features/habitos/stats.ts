import { weekDates } from "../../lib/date-keys";

export function isApplicable(weekdays: number[], day: string) {
  const [year, month, date] = day.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
  return weekdays.includes(weekday);
}

export type HabitWeekSummary = {
  applicableDays: number;
  doneDays: number;
  label: string;
};

export function summarizeHabitWeek(
  weekdays: number[],
  checkins: string[],
  through: string,
): HabitWeekSummary {
  const applicable = weekDates(through).filter((day) =>
    isApplicable(weekdays, day),
  );
  const completed = applicable.filter((day) => checkins.includes(day)).length;
  return {
    applicableDays: applicable.length,
    doneDays: completed,
    label: `${completed} de ${applicable.length} ${applicable.length === 1 ? "dia" : "dias"} nesta semana`,
  };
}

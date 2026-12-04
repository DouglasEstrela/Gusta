export function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function addDateDays(value: string, amount: number): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + amount));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

export function startOfWeek(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const mondayOffset = (date.getUTCDay() + 6) % 7;
  return addDateDays(value, -mondayOffset);
}

export function weekDates(through: string): string[] {
  const start = startOfWeek(through);
  const last =
    through > addDateDays(start, 6) ? addDateDays(start, 6) : through;
  const days: string[] = [];
  for (let current = start; current <= last; current = addDateDays(current, 1))
    days.push(current);
  return days;
}

export function isNotFutureDate(value: string, today: string): boolean {
  return isDateKey(value) && value <= today;
}

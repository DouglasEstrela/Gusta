export type GoalProgress = { completed: number; total: number; label: string };

export function goalProgress(completed: number, total: number): GoalProgress {
  if (total <= 0) return { completed: 0, total: 0, label: "Sem marcos" };
  const safeCompleted = Math.min(Math.max(completed, 0), total);
  return {
    completed: safeCompleted,
    total,
    label: `${safeCompleted} de ${total} marcos`,
  };
}

export function isOverdue(
  targetDate: string | null,
  status: string,
  today: string,
) {
  return status === "active" && targetDate !== null && targetDate < today;
}

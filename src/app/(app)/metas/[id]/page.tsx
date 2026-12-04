import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DeleteGoalForm,
  GoalNavigation,
  GoalStatusForm,
} from "@/features/metas/components/goal-controls";
import { Milestones } from "@/features/metas/components/milestones";
import { getGoalById } from "@/features/metas/queries";
import { goalProgress } from "@/features/metas/progress";
import { horizonName } from "@/features/metas/horizons";

export const metadata: Metadata = { title: "Meta" };

function formatDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

export default async function GoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const goal = await getGoalById(id);
  if (!goal) notFound();
  const completed = goal.milestones.filter(
    (milestone) => milestone.done,
  ).length;
  const progress = goalProgress(completed, goal.milestones.length);
  const allComplete =
    goal.milestones.length > 0 && completed === goal.milestones.length;
  return (
    <article className="home-page">
      <h1>{goal.title}</h1>
      <p>{horizonName(goal.horizon)}</p>
      {goal.target_date && (
        <p>
          Data-alvo: {formatDate(goal.target_date)}
          {goal.overdue && <span className="task-overdue"> · Atrasada</span>}
        </p>
      )}
      {goal.description && <p>{goal.description}</p>}
      <p>{progress.label}</p>
      {progress.total > 0 && (
        <progress
          value={progress.completed}
          max={progress.total}
          aria-label={`Progresso: ${progress.label}`}
        />
      )}

      {allComplete && goal.status === "active" && (
        <div aria-live="polite">
          <p>Todos os marcos concluídos. Concluir a meta?</p>
          <GoalStatusForm id={goal.id} status="done" label="Concluir meta" />
        </div>
      )}
      <Milestones goalId={goal.id} milestones={goal.milestones} />
      <div className="home-actions">
        {goal.status === "active" && (
          <GoalStatusForm id={goal.id} status="done" label="Concluir meta" />
        )}
        {goal.status === "done" && (
          <GoalStatusForm id={goal.id} status="active" label="Reabrir" />
        )}
        {goal.status !== "archived" && (
          <GoalStatusForm id={goal.id} status="archived" label="Arquivar" />
        )}
        <GoalNavigation id={goal.id} />
        <DeleteGoalForm id={goal.id} title={goal.title} />
        <Link href="/metas">Voltar para Metas</Link>
      </div>
    </article>
  );
}

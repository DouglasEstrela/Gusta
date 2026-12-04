import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GoalForm } from "@/features/metas/components/goal-form";
import { getGoalById } from "@/features/metas/queries";

export const metadata: Metadata = { title: "Editar meta" };

export default async function EditGoalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const goal = await getGoalById(id);
  if (!goal) notFound();
  return (
    <>
      <h1>Editar meta</h1>
      <GoalForm goal={goal} redirectTo={`/metas/${goal.id}`} />
    </>
  );
}

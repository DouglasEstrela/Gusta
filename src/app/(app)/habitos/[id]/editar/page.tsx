import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DeleteHabit,
  HabitStatus,
} from "@/features/habitos/components/habit-actions";
import { HabitForm } from "@/features/habitos/components/habit-form";
import { getHabitById } from "@/features/habitos/queries";

export const metadata: Metadata = { title: "Editar hábito" };

export default async function EditHabitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const habit = await getHabitById(id);
  if (!habit) notFound();
  return (
    <div className="habits-page">
      <h1>Editar hábito</h1>
      <HabitForm habit={habit} />
      <div className="home-actions">
        <HabitStatus
          id={habit.id}
          status={habit.status === "archived" ? "archived" : "active"}
        />
        <DeleteHabit id={habit.id} title={habit.title} />
        <Link href="/habitos">Voltar para Hábitos</Link>
      </div>
    </div>
  );
}

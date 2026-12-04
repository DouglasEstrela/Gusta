import type { Metadata } from "next";
import { HabitForm } from "@/features/habitos/components/habit-form";

export const metadata: Metadata = { title: "Novo hábito" };

export default function NewHabitPage() {
  return (
    <>
      <h1>Novo hábito</h1>
      <HabitForm />
    </>
  );
}

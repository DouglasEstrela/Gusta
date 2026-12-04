import type { Metadata } from "next";
import { GoalForm } from "@/features/metas/components/goal-form";

export const metadata: Metadata = { title: "Nova meta" };

export default function NewGoalPage() {
  return (
    <>
      <h1>Nova meta</h1>
      <GoalForm redirectTo="/metas" />
    </>
  );
}

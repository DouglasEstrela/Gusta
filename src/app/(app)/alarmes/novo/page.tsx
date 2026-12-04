import type { Metadata } from "next";
import { ReminderForm } from "@/features/alarmes/components/reminder-form";

export const metadata: Metadata = { title: "Novo lembrete" };
export default function NewReminderPage() {
  return (
    <>
      <h1>Novo lembrete</h1>
      <ReminderForm />
    </>
  );
}

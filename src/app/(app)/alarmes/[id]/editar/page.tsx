import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { dateAndTimeInTimezone } from "@/features/agenda/recurrence";
import { reminderIdSchema } from "@/features/alarmes/schemas";
import { ReminderForm } from "@/features/alarmes/components/reminder-form";

export const metadata: Metadata = { title: "Editar lembrete" };
export default async function EditReminderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!reminderIdSchema.safeParse(id).success) notFound();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) notFound();
  const { data: reminder, error } = await supabase
    .from("reminders")
    .select("id,title,remind_at,timezone,repeat")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error || !reminder) notFound();
  const local = dateAndTimeInTimezone(reminder.remind_at, reminder.timezone);
  return (
    <>
      <h1>Editar lembrete</h1>
      <ReminderForm
        initial={{
          id,
          title: reminder.title,
          date: local.date,
          time: local.time,
          repeat: reminder.repeat,
        }}
      />
    </>
  );
}

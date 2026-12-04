import type { Metadata } from "next";
import { EventForm } from "@/features/agenda/components/event-form";
import { getAgendaTimezone } from "@/features/agenda/queries";
import { isDateKey } from "@/features/agenda/dates";

export const metadata: Metadata = { title: "Novo compromisso" };

export default async function NewEventPage({
  searchParams,
}: {
  searchParams: Promise<{ data?: string }>;
}) {
  const [{ data }, timezone] = await Promise.all([
    searchParams,
    getAgendaTimezone(),
  ]);
  return (
    <>
      <h1>Novo compromisso</h1>
      <EventForm
        timezone={timezone}
        initialDate={data && isDateKey(data) ? data : undefined}
      />
    </>
  );
}

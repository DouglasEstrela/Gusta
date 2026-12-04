import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventForm } from "@/features/agenda/components/event-form";
import { getAgendaTimezone, getEventById } from "@/features/agenda/queries";

export const metadata: Metadata = { title: "Editar compromisso" };

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [event, timezone] = await Promise.all([
    getEventById(id),
    getAgendaTimezone(),
  ]);
  if (!event) notFound();
  return (
    <>
      <h1>Editar compromisso</h1>
      <EventForm event={event} timezone={timezone} />
    </>
  );
}

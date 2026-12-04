import type { Metadata } from "next";
import { getReminderData } from "@/features/alarmes/queries";
import { PushToggle } from "@/features/alarmes/components/push-toggle";
import { AlarmList } from "@/features/alarmes/components/alarm-list";
import Link from "next/link";

export const metadata: Metadata = { title: "Alarmes" };

export default async function AlarmesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const data = await getReminderData(page);
  return (
    <div className="reminder-page">
      <h1>Alarmes</h1>
      <PushToggle />
      <p>
        <Link href="/alarmes/novo">Novo lembrete</Link>
      </p>
      <AlarmList
        timezone={data.timezone}
        reminders={data.reminders}
        events={data.events}
        unreadCount={data.unreadCount}
        eventPage={page}
        eventCount={data.eventCount}
      />
    </div>
  );
}

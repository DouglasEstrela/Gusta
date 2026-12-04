import Link from "next/link";
import { getUpcomingReminders } from "../queries";
import { formatReminderDate } from "../dates";

export async function HomeUpcomingReminders() {
  const data = await getUpcomingReminders();
  return (
    <section aria-labelledby="home-reminders-heading">
      <h2 id="home-reminders-heading">Próximos alarmes</h2>
      {data.reminders.length === 0 ? (
        <p>
          <Link href="/alarmes/novo">Novo lembrete</Link>
        </p>
      ) : (
        <>
          <ul>
            {data.reminders.map((reminder) => (
              <li key={reminder.id}>
                <Link href="/alarmes">
                  {formatReminderDate(reminder.next_fire_at!, data.timezone)} ·{" "}
                  {reminder.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/alarmes">Ver todos</Link>
        </>
      )}
    </section>
  );
}

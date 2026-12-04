import Link from "next/link";
import { eventCategoryName } from "@/features/agenda/categories";
import type { AgendaEventItem } from "@/features/agenda/queries";

export function AgendaEventItemView({
  item,
  timezone,
  compact = false,
}: {
  item: AgendaEventItem;
  timezone: string;
  compact?: boolean;
}) {
  const time = item.all_day
    ? "Dia inteiro"
    : new Intl.DateTimeFormat("pt-BR", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(item.starts_at));
  return (
    <li className="agenda-item agenda-event-item">
      {!compact && <time dateTime={item.starts_at}>{time}</time>}
      <Link href={`/agenda/${item.id}`} className="agenda-item-title">
        {item.title}
      </Link>
      <span>{eventCategoryName(item.category)}</span>
    </li>
  );
}

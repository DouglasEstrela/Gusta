import { getUnreadReminderCount } from "@/features/alarmes/queries";
import { BottomNavigation } from "@/app/(app)/bottom-navigation";

export async function NavigationMenu() {
  let unreadCount = 0;
  try {
    unreadCount = await getUnreadReminderCount();
  } catch {
    /* contagem opcional */
  }
  return <BottomNavigation unreadCount={unreadCount} />;
}

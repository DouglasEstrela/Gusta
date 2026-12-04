import { getUnreadReminderCount } from "@/features/alarmes/queries";
import { MobileNavigation } from "@/app/(app)/mobile-navigation";
import { DesktopNavigationLinks } from "@/app/(app)/desktop-navigation-links";

export async function NavigationMenu() {
  let unreadCount = 0;
  try {
    unreadCount = await getUnreadReminderCount();
  } catch {
    /* contagem opcional */
  }
  return (
    <>
      <DesktopNavigationLinks unreadCount={unreadCount} />
      <MobileNavigation unreadCount={unreadCount} />
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/lib/navigation";

export function DesktopNavigationLinks({
  unreadCount,
}: {
  unreadCount: number;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="desktop-navigation">
      {navigation.map((group) => (
        <section className="navigation-group" key={group.label}>
          <h2>{group.label}</h2>
          <ul>
            {group.items.map((item) => (
              <li key={item.href}>
                <Link
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="navigation-link"
                  href={item.href}
                >
                  {item.href === "/alarmes" && unreadCount > 0
                    ? `Alarmes (${unreadCount})`
                    : item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}

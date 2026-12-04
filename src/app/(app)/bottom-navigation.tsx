"use client";

import {
  CalendarDays,
  HeartPulse,
  House,
  LayoutGrid,
  ListTodo,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  bottomNavigation,
  homeNavigation,
  type NavigationIcon,
} from "@/lib/navigation";

const icons = {
  home: House,
  organization: ListTodo,
  planning: CalendarDays,
  routine: HeartPulse,
  "reflection-evolution": Sparkles,
  account: LayoutGrid,
} satisfies Record<NavigationIcon, typeof House>;

function isCurrentPath(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function BottomNavigation({ unreadCount }: { unreadCount: number }) {
  const pathname = usePathname();
  const [openGroupState, setOpenGroupState] = useState<{
    pathname: string;
    groupId: string;
  } | null>(null);
  const openGroup =
    openGroupState?.pathname === pathname ? openGroupState.groupId : null;
  const dockRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    const activeGroupId = openGroup;
    if (!activeGroupId) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenGroupState(null);
        triggerRefs.current.get(activeGroupId as string)?.focus();
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (!dockRef.current?.contains(event.target as Node)) {
        setOpenGroupState(null);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openGroup]);

  const selectedGroup = openGroup
    ? bottomNavigation.find((group) => group.id === openGroup)
    : undefined;

  return (
    <div className="bottom-navigation-dock" ref={dockRef}>
      {selectedGroup && (
        <div
          className="bottom-navigation-panel"
          id={`navigation-panel-${selectedGroup.id}`}
        >
          <h2>{selectedGroup.label}</h2>
          <nav aria-label={selectedGroup.label}>
            <ul>
              {selectedGroup.items.map((item) => (
                <li key={item.href}>
                  <Link
                    aria-current={
                      isCurrentPath(pathname, item.href) ? "page" : undefined
                    }
                    className="bottom-navigation-link"
                    href={item.href}
                  >
                    {item.href === "/alarmes" && unreadCount > 0
                      ? `Alarmes (${unreadCount})`
                      : item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
      <nav aria-label="Principal" className="bottom-navigation-bar">
        <Link
          aria-current={pathname === homeNavigation.href ? "page" : undefined}
          className="bottom-navigation-item"
          href={homeNavigation.href}
        >
          <House aria-hidden="true" />
          <span>{homeNavigation.label}</span>
        </Link>
        {bottomNavigation.map((group) => {
          const Icon = icons[group.icon];
          const active = group.items.some((item) =>
            isCurrentPath(pathname, item.href),
          );
          const expanded = openGroup === group.id;

          return (
            <button
              aria-expanded={expanded}
              aria-controls={
                expanded ? `navigation-panel-${group.id}` : undefined
              }
              className="bottom-navigation-item"
              data-current={active ? "true" : undefined}
              key={group.id}
              onClick={() =>
                setOpenGroupState(
                  expanded ? null : { pathname, groupId: group.id },
                )
              }
              ref={(element) => {
                if (element) triggerRefs.current.set(group.id, element);
                else triggerRefs.current.delete(group.id);
              }}
              type="button"
            >
              <Icon aria-hidden="true" />
              <span>{group.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

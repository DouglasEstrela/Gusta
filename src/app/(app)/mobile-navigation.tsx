"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigation } from "@/lib/navigation";

export function MobileNavigation({ unreadCount }: { unreadCount: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);
  return (
    <div className="mobile-navigation">
      <button
        aria-controls="mobile-navigation-list"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        ref={buttonRef}
        type="button"
      >
        Menu
      </button>
      {open && (
        <nav
          aria-label="Principal"
          className="mobile-navigation-list"
          id="mobile-navigation-list"
        >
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
                      onClick={() => setOpen(false)}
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
      )}
    </div>
  );
}

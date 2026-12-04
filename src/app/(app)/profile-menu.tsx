"use client";

import { LogOut, Settings, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/features/auth/actions";
import { accountNavigation } from "@/lib/navigation";

const accountIcons = [UserRound, Settings];

export function ProfileMenu({ displayName }: { displayName: string }) {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<{
    pathname: string;
    open: boolean;
  } | null>(null);
  const open = openForPath?.pathname === pathname && openForPath.open;
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenForPath(null);
        triggerRef.current?.focus();
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpenForPath(null);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div className="profile-menu" ref={menuRef}>
      <button
        aria-label="Abrir perfil e configurações"
        aria-expanded={open}
        aria-controls={open ? "profile-menu-panel" : undefined}
        className="profile-menu-trigger"
        onClick={() => setOpenForPath(open ? null : { pathname, open: true })}
        ref={triggerRef}
        type="button"
      >
        <span aria-hidden="true">
          {displayName.trim().charAt(0).toLocaleUpperCase("pt-BR") || "D"}
        </span>
      </button>
      {open && (
        <div className="profile-menu-panel" id="profile-menu-panel">
          <p className="profile-menu-name">{displayName}</p>
          <nav aria-label="Perfil e configurações">
            {accountNavigation.map((item, index) => {
              const Icon = accountIcons[index];
              return (
                <Link
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="profile-menu-link"
                  href={item.href}
                  key={item.href}
                  onClick={() => setOpenForPath(null)}
                >
                  <Icon aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <form action={signOut}>
            <button className="profile-menu-link" type="submit">
              <LogOut aria-hidden="true" />
              Sair
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

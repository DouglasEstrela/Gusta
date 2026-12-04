import type { ReactNode } from "react";
import { Suspense } from "react";
import { UserHeader } from "@/app/(app)/user-header";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={<header aria-busy="true" />}>
        <UserHeader />
      </Suspense>
      {children}
    </>
  );
}

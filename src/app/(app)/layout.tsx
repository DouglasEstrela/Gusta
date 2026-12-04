import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { NavigationMenu } from "@/app/(app)/navigation-menu";
import { RewardHeaderSummary } from "@/app/(app)/reward-header-summary";
import { UserHeader } from "@/app/(app)/user-header";
import { VoiceAssistant } from "@/features/voz/components/VoiceAssistant";

export const metadata: Metadata = {
  title: { default: "GUSTA", template: "%s · GUSTA" },
};

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <div className="app-content">
        <header className="app-header">
          <div className="app-header-inner">
            <Suspense fallback={<div aria-busy="true" />}>
              <RewardHeaderSummary />
            </Suspense>
            <Link aria-label="GUSTA — Início" className="app-brand" href="/">
              <Image
                alt="GUSTA"
                height={48}
                priority
                src="/gusta-logo.svg"
                width={206}
              />
            </Link>
            <Suspense fallback={<div aria-busy="true" />}>
              <UserHeader />
            </Suspense>
          </div>
        </header>
        <main id="conteudo">
          <div className="page-content">{children}</div>
        </main>
      </div>
      <Suspense fallback={<div aria-busy="true" />}>
        <NavigationMenu />
      </Suspense>
      <VoiceAssistant />
    </div>
  );
}

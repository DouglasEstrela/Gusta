import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { UserHeader } from "@/app/(app)/user-header";
import { NavigationMenu } from "@/app/(app)/navigation-menu";
import { RewardHeaderSummary } from "@/app/(app)/reward-header-summary";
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
      <aside aria-label="Navegação do aplicativo" className="app-sidebar">
        <Suspense fallback={<div aria-busy="true" />}>
          <NavigationMenu />
        </Suspense>
      </aside>
      <div className="app-content">
        <header className="app-header">
          <Suspense fallback={<div aria-busy="true" />}>
            <NavigationMenu />
          </Suspense>
          <Suspense fallback={<div aria-busy="true" />}>
            <UserHeader />
          </Suspense>
          <Suspense fallback={<div aria-busy="true" />}>
            <RewardHeaderSummary />
          </Suspense>
        </header>
        <main id="conteudo">{children}</main>
      </div>
      <VoiceAssistant />
    </div>
  );
}

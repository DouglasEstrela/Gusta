import type { Metadata } from "next";
import { Suspense } from "react";
import { getHomeData } from "@/features/inicio/queries";
import { HomeHeader } from "@/features/inicio/components/home-header";
import { HomeInbox } from "@/features/inicio/components/home-inbox";
import { HomeIndicators } from "@/features/inicio/components/home-indicators";
import { HomeMatrix } from "@/features/inicio/components/home-matrix";
import { HomeToday } from "@/features/inicio/components/home-today";
import { HomeErrorBoundary } from "@/features/inicio/components/home-error-boundary";
import { HomeUpcomingEvents } from "@/features/agenda/components/home-upcoming-events";
import { HomeGoals } from "@/features/metas/components/home-goals";
import { HomeHabits } from "@/features/habitos/components/home-habits";
import { HomeSelfcare } from "@/features/autocuidado/components/home-selfcare";
import { HomeDiary } from "@/features/diario/components/home-diary";
import { HomeWorkload } from "@/features/carga/components/home-workload";
import { HomeRewards } from "@/features/recompensas/components/home-rewards";
import { HomeUpcomingReminders } from "@/features/alarmes/components/home-upcoming-reminders";

export const metadata: Metadata = { title: "Início" };

export default function HomePage() {
  const data = getHomeData();
  return (
    <div className="home-page">
      <div className="home-tile home-tile--welcome">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeHeader data={data} />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--matrix">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeMatrix data={data} />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--today">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeToday data={data} />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--indicators">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeIndicators data={data} />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--inbox">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeInbox data={data} />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--events">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeUpcomingEvents />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--reminders">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeUpcomingReminders />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--goals">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeGoals />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--habits">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeHabits />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--selfcare">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeSelfcare />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--diary">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeDiary />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--workload">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeWorkload />
          </HomeErrorBoundary>
        </Suspense>
      </div>
      <div className="home-tile home-tile--rewards">
        <Suspense fallback={<p>Carregando...</p>}>
          <HomeErrorBoundary>
            <HomeRewards />
          </HomeErrorBoundary>
        </Suspense>
      </div>
    </div>
  );
}

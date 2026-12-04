import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { isOverdue, sortTasksByRelevance } from "@/features/tarefas/dates";
import { quadrants, type Quadrant } from "@/features/tarefas/quadrants";
import {
  dateInTimezone,
  greetingForTimezone,
  longDateInTimezone,
  weekRange,
} from "@/features/inicio/dates";

type Task = Tables<"tasks">;
type QuadrantOverview = {
  key: Quadrant;
  name: string;
  count: number;
  tasks: Task[];
};

export type HomeData = {
  firstName: string;
  greeting: string;
  dateLabel: string;
  timezone: string;
  hasTasks: boolean;
  quadrants: QuadrantOverview[];
  indicators: {
    doingNow: number;
    dueToday: number;
    overdue: number;
    completedThisWeek: number;
  };
  todayAndOverdue: Task[];
  inbox: { count: number; tasks: Task[] };
};

export async function getHomeData(): Promise<HomeData> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError)
    throw new Error("Não foi possível carregar sua página inicial.");

  if (!user) {
    return emptyHomeData("America/Sao_Paulo", new Date());
  }

  const [profileResult, taskResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, timezone")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("tasks").select("*").eq("user_id", user.id),
  ]);

  if (profileResult.error || taskResult.error) {
    throw new Error("Não foi possível carregar sua página inicial.");
  }

  let timezone = "America/Sao_Paulo";
  try {
    if (profileResult.data?.timezone) {
      new Intl.DateTimeFormat("en-US", {
        timeZone: profileResult.data.timezone,
      });
      timezone = profileResult.data.timezone;
    }
  } catch {
    // Mantém o fuso padrão quando o perfil não contém um fuso válido.
  }

  const now = new Date();
  const tasks = taskResult.data ?? [];
  const pending = tasks.filter((task) => task.status === "pending");
  const today = dateInTimezone(now, timezone);
  const week = weekRange(now, timezone);
  const overdueTasks = pending.filter((task) => isOverdue(task, timezone, now));
  const dueTodayTasks = pending.filter((task) => task.due_date === today);
  const relevant = sortTasksByRelevance(pending, timezone, now);

  return {
    firstName: profileResult.data?.display_name.trim().split(/\s+/)[0] ?? "",
    greeting: greetingForTimezone(now, timezone),
    dateLabel: longDateInTimezone(now, timezone),
    timezone,
    hasTasks: tasks.length > 0,
    quadrants: quadrants.map((quadrant) => {
      const items = relevant.filter((task) => task.quadrant === quadrant.key);
      return {
        key: quadrant.key,
        name: quadrant.name,
        count: items.length,
        tasks: items.slice(0, 3),
      };
    }),
    indicators: {
      doingNow: pending.filter((task) => task.quadrant === "fazer_agora")
        .length,
      dueToday: dueTodayTasks.length,
      overdue: overdueTasks.length,
      completedThisWeek: tasks.filter((task) => {
        if (task.status !== "done" || !task.completed_at) return false;
        const completedDate = dateInTimezone(
          new Date(task.completed_at),
          timezone,
        );
        return completedDate >= week.start && completedDate <= week.end;
      }).length,
    },
    todayAndOverdue: sortTasksByRelevance(
      pending.filter(
        (task) => task.due_date === today || isOverdue(task, timezone, now),
      ),
      timezone,
      now,
    ).slice(0, 8),
    inbox: (() => {
      const items = tasks
        .filter((task) => task.status === "pending" && task.quadrant === null)
        .sort((a, b) => b.created_at.localeCompare(a.created_at));
      return { count: items.length, tasks: items.slice(0, 3) };
    })(),
  };
}

function emptyHomeData(timezone: string, now: Date): HomeData {
  return {
    firstName: "",
    greeting: greetingForTimezone(now, timezone),
    dateLabel: longDateInTimezone(now, timezone),
    timezone,
    hasTasks: false,
    quadrants: quadrants.map(({ key, name }) => ({
      key,
      name,
      count: 0,
      tasks: [],
    })),
    indicators: { doingNow: 0, dueToday: 0, overdue: 0, completedThisWeek: 0 },
    todayAndOverdue: [],
    inbox: { count: 0, tasks: [] },
  };
}

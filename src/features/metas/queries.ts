import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { dateInTimezone } from "@/features/inicio/dates";
import { goalIdSchema } from "./schemas";
import { isOverdue } from "./progress";

export type Goal = Tables<"goals">;
export type GoalMilestone = Tables<"goal_milestones">;
export type GoalSummary = Goal & {
  milestoneCount: number;
  completedMilestones: number;
  overdue: boolean;
};

function milestoneCounts(relation: unknown) {
  const milestones = Array.isArray(relation)
    ? (relation as Array<{ done: boolean }>)
    : [];
  return {
    milestoneCount: milestones.length,
    completedMilestones: milestones.filter((item) => item.done).length,
  };
}

async function goalContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) throw new Error("Não foi possível carregar suas metas.");
  if (!user) return { supabase, user: null, timezone: "America/Sao_Paulo" };
  const { data } = await supabase
    .from("profiles")
    .select("timezone")
    .eq("id", user.id)
    .maybeSingle();
  let timezone = data?.timezone ?? "America/Sao_Paulo";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
  } catch {
    timezone = "America/Sao_Paulo";
  }
  return { supabase, user, timezone };
}

export async function getGoals(status: "active" | "done" | "archived") {
  const { supabase, user, timezone } = await goalContext();
  if (!user)
    return { goals: [] as GoalSummary[], timezone, hasAnyGoals: false };
  const [goalsResult, existenceResult] = await Promise.all([
    supabase
      .from("goals")
      .select("*, goal_milestones(done)")
      .eq("user_id", user.id)
      .eq("status", status)
      .order("target_date", { ascending: true, nullsFirst: false }),
    supabase.from("goals").select("id").eq("user_id", user.id).limit(1),
  ]);
  if (goalsResult.error || existenceResult.error)
    throw new Error("Não foi possível carregar suas metas.");
  const today = dateInTimezone(new Date(), timezone);
  const goals = (goalsResult.data ?? []).map((goal) => {
    const counts = milestoneCounts(goal.goal_milestones);
    return {
      ...goal,
      ...counts,
      overdue: isOverdue(goal.target_date, goal.status, today),
    };
  });
  return {
    goals,
    timezone,
    hasAnyGoals: (existenceResult.data ?? []).length > 0,
  };
}

export async function getGoalById(id: string) {
  if (!goalIdSchema.safeParse(id).success) return null;
  const { supabase, user, timezone } = await goalContext();
  if (!user) return null;
  const { data, error } = await supabase
    .from("goals")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar a meta.");
  if (!data) return null;
  const { data: milestones, error: milestoneError } = await supabase
    .from("goal_milestones")
    .select("*")
    .eq("goal_id", id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });
  if (milestoneError) throw new Error("Não foi possível carregar os marcos.");
  const today = dateInTimezone(new Date(), timezone);
  return {
    ...data,
    milestones: milestones ?? [],
    timezone,
    overdue: isOverdue(data.target_date, data.status, today),
  };
}

export async function getActiveGoalsForHome() {
  const { supabase, user } = await goalContext();
  if (!user) return [] as GoalSummary[];
  const { data, error } = await supabase
    .from("goals")
    .select("*, goal_milestones(done)")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("target_date", { ascending: true, nullsFirst: false })
    .limit(3);
  if (error)
    throw new Error("Não foi possível carregar as metas em andamento.");
  return (data ?? []).map((goal) => ({
    ...goal,
    ...milestoneCounts(goal.goal_milestones),
    overdue: false,
  }));
}

import { dateInTimezone, weekRange } from "@/features/inicio/dates";
import { levelInfo } from "@/features/recompensas/levels";
import { createClient } from "@/lib/supabase/server";
import { dayRange } from "@/lib/time";
import { activityForLastFourWeeks } from "./stats";

const fallbackTimezone = "America/Sao_Paulo";
const rowLimit = 5000;

function shiftDay(day: string, amount: number) {
  const [year, month, date] = day.split("-").map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, date + amount));
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}-${String(shifted.getUTCDate()).padStart(2, "0")}`;
}

function monthRange(day: string) {
  const start = `${day.slice(0, 7)}-01`;
  const [year, month] = day.split("-").map(Number);
  const next = new Date(Date.UTC(year, month, 1));
  return {
    start,
    end: `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-01`,
  };
}

function queryError() {
  return new Error("Não foi possível carregar os dados do perfil.");
}

export async function getProfileData() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) throw queryError();
  if (!user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("display_name, timezone, created_at")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError || !profile) throw queryError();

  let timezone = profile.timezone || fallbackTimezone;
  try {
    new Intl.DateTimeFormat("pt-BR", { timeZone: timezone });
  } catch {
    timezone = fallbackTimezone;
  }
  const now = new Date();
  const today = dateInTimezone(now, timezone);
  const thisWeek = weekRange(now, timezone);
  const start30 = shiftDay(today, -29);
  const fourWeeksStart = shiftDay(thisWeek.start, -21);
  const [monthStart, monthEnd] = Object.values(monthRange(today));
  const rangeStart = dayRange(start30, timezone)[0];
  const rangeEnd = dayRange(today, timezone)[1];
  const weekStartIso = dayRange(thisWeek.start, timezone)[0];
  const fourWeeksStartIso = dayRange(fourWeeksStart, timezone)[0];
  const todayEndIso = dayRange(today, timezone)[1];

  const [
    rewards,
    owned,
    pending,
    overdue,
    completedWeek,
    completed30,
    completedTotal,
    activeGoals,
    completedGoals,
    activeHabits,
    habit30,
    diaryMonth,
    diaryTotal,
    taskRows,
    habitRows,
    diaryRows,
    selfcareRows,
  ] = await Promise.all([
    supabase
      .from("user_rewards")
      .select("total_xp, coins")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("user_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "pending"),
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "pending")
      .lt("due_date", today),
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "done")
      .gte("completed_at", weekStartIso)
      .lt("completed_at", todayEndIso),
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "done")
      .gte("completed_at", rangeStart)
      .lt("completed_at", rangeEnd),
    supabase
      .from("tasks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "done"),
    supabase
      .from("goals")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "active"),
    supabase
      .from("goals")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "done"),
    supabase
      .from("habits")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "active"),
    supabase
      .from("habit_checkins")
      .select("day", { count: "exact" })
      .eq("user_id", user.id)
      .gte("day", start30)
      .lte("day", today)
      .order("day")
      .limit(rowLimit),
    supabase
      .from("diary_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("day", monthStart)
      .lt("day", monthEnd),
    supabase
      .from("diary_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("tasks")
      .select("completed_at")
      .eq("user_id", user.id)
      .eq("status", "done")
      .gte("completed_at", fourWeeksStartIso)
      .lt("completed_at", todayEndIso)
      .order("completed_at")
      .limit(rowLimit),
    supabase
      .from("habit_checkins")
      .select("day")
      .eq("user_id", user.id)
      .gte("day", fourWeeksStart)
      .lte("day", today)
      .limit(rowLimit),
    supabase
      .from("diary_entries")
      .select("day")
      .eq("user_id", user.id)
      .gte("day", fourWeeksStart)
      .lte("day", today)
      .limit(rowLimit),
    supabase
      .from("selfcare_logs")
      .select("day")
      .eq("user_id", user.id)
      .gte("day", start30)
      .lte("day", today)
      .limit(rowLimit),
  ]);
  const results = [
    rewards,
    owned,
    pending,
    overdue,
    completedWeek,
    completed30,
    completedTotal,
    activeGoals,
    completedGoals,
    activeHabits,
    habit30,
    diaryMonth,
    diaryTotal,
    taskRows,
    habitRows,
    diaryRows,
    selfcareRows,
  ];
  if (results.some((result) => result.error)) throw queryError();

  const taskActivity = taskRows.data ?? [];
  const habitActivity = habitRows.data ?? [];
  const diaryActivity = diaryRows.data ?? [];
  const weeks = activityForLastFourWeeks(
    {
      tasks: taskActivity,
      habits: habitActivity,
      diary: diaryActivity,
    },
    now,
    timezone,
  );
  const uniqueSelfcareDays = new Set(
    (selfcareRows.data ?? []).map((row) => row.day),
  );
  const totalXp = rewards.data?.total_xp ?? 0;

  return {
    profile: { ...profile, timezone },
    email: user.email ?? "",
    rewards: {
      total_xp: totalXp,
      coins: rewards.data?.coins ?? 0,
      level: levelInfo(totalXp),
    },
    ownedItems: owned.count ?? 0,
    stats: {
      tasks: {
        pending: pending.count ?? 0,
        overdue: overdue.count ?? 0,
        completedWeek: completedWeek.count ?? 0,
        completed30: completed30.count ?? 0,
        completedTotal: completedTotal.count ?? 0,
      },
      goals: {
        active: activeGoals.count ?? 0,
        completed: completedGoals.count ?? 0,
      },
      habits: {
        active: activeHabits.count ?? 0,
        checkins30: habit30.count ?? 0,
      },
      selfcare: { days30: uniqueSelfcareDays.size },
      diary: { month: diaryMonth.count ?? 0, total: diaryTotal.count ?? 0 },
      weeks,
      hasRecentActivity: weeks.some(
        (week) => week.tasks + week.habits + week.diary > 0,
      ),
    },
  };
}

export async function getProfileBasics() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) throw queryError();
  if (!user) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("display_name, timezone")
    .eq("id", user.id)
    .maybeSingle();
  if (error || !data) throw queryError();
  let timezone = data.timezone || fallbackTimezone;
  try {
    new Intl.DateTimeFormat("pt-BR", { timeZone: timezone });
  } catch {
    timezone = fallbackTimezone;
  }
  return { ...data, timezone };
}

export type ProfileData = NonNullable<
  Awaited<ReturnType<typeof getProfileData>>
>;

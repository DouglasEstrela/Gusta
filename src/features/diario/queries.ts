import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { dateInTimezone } from "@/features/inicio/dates";
import { getAgendaRange } from "@/features/agenda/queries";
import { getHabitsForDay } from "@/features/habitos/queries";
import { getSelfcareData } from "@/features/autocuidado/queries";
import { dayRange } from "@/lib/time";
import { buildDaySummary } from "./summary";

export type DiaryEntry = Tables<"diary_entries">;
const pageSize = 20;

async function diaryContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) throw new Error("Não foi possível carregar o diário.");
  if (!user) return { supabase, user: null, timezone: "America/Sao_Paulo" };
  const { data, error: profileError } = await supabase
    .from("profiles")
    .select("timezone")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) throw new Error("Não foi possível carregar o diário.");
  let timezone = data?.timezone ?? "America/Sao_Paulo";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
  } catch {
    timezone = "America/Sao_Paulo";
  }
  return { supabase, user, timezone };
}

function monthRange(month: string) {
  const start = `${month}-01`;
  const [year, monthNumber] = month.split("-").map(Number);
  const next = new Date(Date.UTC(year, monthNumber, 1));
  const end = `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-01`;
  return { start, end };
}

export function isMonthKey(month: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return false;
  const [year, monthNumber] = month.split("-").map(Number);
  return year >= 1 && monthNumber >= 1 && monthNumber <= 12;
}

export function shiftMonth(month: string, amount: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  const value = new Date(Date.UTC(year, monthNumber - 1 + amount, 1));
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function getDiaryEntries(options: {
  month: string;
  query?: string;
  page?: number;
}) {
  const { supabase, user } = await diaryContext();
  if (!user)
    return {
      entries: [] as DiaryEntry[],
      total: 0,
      pageSize,
      hasEntries: false,
    };
  let query = supabase
    .from("diary_entries")
    .select("*", { count: "exact" })
    .eq("user_id", user.id)
    .order("day", { ascending: false });
  const search = options.query?.trim();
  if (search) {
    const escaped = search.replace(/[\\%_]/g, "\\$&");
    query = query.ilike("content", `%${escaped}%`);
  } else {
    const range = monthRange(options.month);
    query = query.gte("day", range.start).lt("day", range.end);
  }
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const [entriesResult, anyEntryResult] = await Promise.all([
    query.range((page - 1) * pageSize, page * pageSize - 1),
    supabase
      .from("diary_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
  ]);
  const { data, error, count } = entriesResult;
  if (error)
    throw new Error("Não foi possível carregar as entradas do diário.");
  const { count: anyCount, error: countError } = anyEntryResult;
  if (countError)
    throw new Error("Não foi possível carregar as entradas do diário.");
  return {
    entries: data ?? [],
    total: count ?? 0,
    pageSize,
    hasEntries: (anyCount ?? 0) > 0,
  };
}

export async function getDiaryEntry(day: string) {
  const { supabase, user } = await diaryContext();
  if (!user) return null;
  const { data, error } = await supabase
    .from("diary_entries")
    .select("*")
    .eq("user_id", user.id)
    .eq("day", day)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar esta entrada.");
  return data;
}

export async function getDiaryDayData(day: string) {
  const { supabase, user, timezone } = await diaryContext();
  const today = dateInTimezone(new Date(), timezone);
  if (day > today) return { today, timezone, tooFar: true as const };
  if (!user) {
    return {
      today,
      timezone,
      tooFar: false as const,
      entry: null,
      summary: buildDaySummary({
        completedTasks: [],
        pendingDueTasks: [],
        events: [],
        habits: [],
        selfcare: [],
        completedMilestones: [],
        completedGoals: [],
      }),
    };
  }
  const [rangeStart, rangeEnd] = dayRange(day, timezone);
  const [
    entryResult,
    completedTasks,
    pendingTasks,
    agenda,
    habits,
    selfcare,
    milestones,
    goals,
  ] = await Promise.all([
    supabase
      .from("diary_entries")
      .select("*")
      .eq("user_id", user.id)
      .eq("day", day)
      .maybeSingle(),
    supabase
      .from("tasks")
      .select("title")
      .eq("user_id", user.id)
      .eq("status", "done")
      .gte("completed_at", rangeStart)
      .lt("completed_at", rangeEnd),
    supabase
      .from("tasks")
      .select("title")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .eq("due_date", day),
    getAgendaRange(day, day, false),
    getHabitsForDay(day),
    getSelfcareData(day),
    supabase
      .from("goal_milestones")
      .select("title")
      .eq("user_id", user.id)
      .eq("done", true)
      .gte("completed_at", rangeStart)
      .lt("completed_at", rangeEnd),
    supabase
      .from("goals")
      .select("title")
      .eq("user_id", user.id)
      .eq("status", "done")
      .gte("completed_at", rangeStart)
      .lt("completed_at", rangeEnd),
  ]);
  if (
    entryResult.error ||
    completedTasks.error ||
    pendingTasks.error ||
    milestones.error ||
    goals.error
  ) {
    throw new Error("Não foi possível montar o resumo deste dia.");
  }
  const summary = buildDaySummary({
    completedTasks: completedTasks.data ?? [],
    pendingDueTasks: pendingTasks.data ?? [],
    events: agenda.items.filter((item) => item.kind === "evento"),
    habits: habits.active.map((habit) => ({
      title: habit.title,
      checked: habit.checked,
    })),
    selfcare: selfcare.logs.map((log) => ({
      kind: log.kind,
      amount: log.amount,
    })),
    completedMilestones: milestones.data ?? [],
    completedGoals: goals.data ?? [],
  });
  return {
    today,
    timezone,
    tooFar: false as const,
    entry: entryResult.data,
    summary,
  };
}

export async function getDiaryTodayEntry() {
  const { supabase, user, timezone } = await diaryContext();
  const today = dateInTimezone(new Date(), timezone);
  if (!user) return { today, entry: null };
  const { data, error } = await supabase
    .from("diary_entries")
    .select("id, day")
    .eq("user_id", user.id)
    .eq("day", today)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar o diário de hoje.");
  return { today, entry: data };
}

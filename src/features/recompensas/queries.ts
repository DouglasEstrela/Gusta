import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

export type UserRewards = Pick<Tables<"user_rewards">, "total_xp" | "coins">;
export type RewardRule = Tables<"reward_rules">;
export type RewardEvent = Tables<"reward_events">;

async function getUserContext(includeTimezone = false) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) throw new Error("Não foi possível carregar suas recompensas.");
  if (!user) return { supabase, userId: null, timezone: "America/Sao_Paulo" };

  let timezone = "America/Sao_Paulo";
  if (includeTimezone) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .maybeSingle();
    if (error) throw new Error("Não foi possível carregar suas recompensas.");
    timezone = profile?.timezone ?? "America/Sao_Paulo";
    try {
      new Intl.DateTimeFormat("pt-BR", { timeZone: timezone });
    } catch {
      timezone = "America/Sao_Paulo";
    }
  }
  return { supabase, userId: user.id, timezone };
}

export async function getRewards(): Promise<UserRewards> {
  const { supabase, userId } = await getUserContext();
  if (!userId) return { total_xp: 0, coins: 0 };
  const { data, error } = await supabase
    .from("user_rewards")
    .select("total_xp, coins")
    .eq("user_id", userId)
    .maybeSingle();
  if (error)
    throw new Error("Não foi possível carregar seu saldo de recompensas.");
  return data ?? { total_xp: 0, coins: 0 };
}

export async function getRules(): Promise<RewardRule[]> {
  const { supabase, userId } = await getUserContext();
  if (!userId) return [];
  const { data, error } = await supabase
    .from("reward_rules")
    .select("*")
    .order("cap_group", { ascending: true })
    .order("rule_key", { ascending: true });
  if (error)
    throw new Error("Não foi possível carregar as regras de recompensa.");
  return data ?? [];
}

export const REWARD_EVENTS_PAGE_SIZE = 20;

export async function getEvents(page: number) {
  const { supabase, userId, timezone } = await getUserContext(true);
  const currentPage = Number.isSafeInteger(page) ? Math.max(1, page) : 1;
  if (!userId) {
    return {
      events: [] as RewardEvent[],
      total: 0,
      page: currentPage,
      pageSize: REWARD_EVENTS_PAGE_SIZE,
      timezone,
    };
  }

  const start = (currentPage - 1) * REWARD_EVENTS_PAGE_SIZE;
  const { data, count, error } = await supabase
    .from("reward_events")
    .select("*", { count: "exact" })
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(start, start + REWARD_EVENTS_PAGE_SIZE - 1);
  if (error) throw new Error("Não foi possível carregar seu extrato.");
  return {
    events: data ?? [],
    total: count ?? 0,
    page: currentPage,
    pageSize: REWARD_EVENTS_PAGE_SIZE,
    timezone,
  };
}

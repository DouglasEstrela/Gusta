import { createClient } from "@/lib/supabase/server";

const fallbackTimezone = "America/Sao_Paulo";

export async function getReminderData(page = 1) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user)
    throw new Error("Não foi possível carregar os alarmes.");
  const [profile, reminders, events, unread, subscriptions] = await Promise.all(
    [
      supabase
        .from("profiles")
        .select("timezone")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("reminders")
        .select(
          "id,title,remind_at,timezone,repeat,active,next_fire_at,last_fired_at,created_at",
        )
        .eq("user_id", user.id)
        .order("next_fire_at", { ascending: true, nullsFirst: false }),
      supabase
        .from("reminder_events")
        .select("id,reminder_id,title,fired_at,read_at", { count: "exact" })
        .eq("user_id", user.id)
        .order("fired_at", { ascending: false })
        .range((Math.max(1, page) - 1) * 20, Math.max(1, page) * 20 - 1),
      supabase
        .from("reminder_events")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .is("read_at", null),
      supabase
        .from("push_subscriptions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
    ],
  );
  if (reminders.error || events.error || unread.error || subscriptions.error)
    throw new Error("Não foi possível carregar os alarmes.");
  let timezone = profile.data?.timezone ?? fallbackTimezone;
  try {
    new Intl.DateTimeFormat("pt-BR", { timeZone: timezone });
  } catch {
    timezone = fallbackTimezone;
  }
  return {
    timezone,
    reminders: reminders.data ?? [],
    events: events.data ?? [],
    eventCount: events.count ?? 0,
    unreadCount: unread.count ?? 0,
    pushEnabled: (subscriptions.count ?? 0) > 0,
  };
}

export async function getUpcomingReminders(limit = 3) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user)
    throw new Error("Não foi possível carregar os próximos alarmes.");
  const [profile, result] = await Promise.all([
    supabase
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("reminders")
      .select("id,title,next_fire_at,repeat")
      .eq("user_id", user.id)
      .eq("active", true)
      .not("next_fire_at", "is", null)
      .gte("next_fire_at", new Date().toISOString())
      .order("next_fire_at")
      .limit(limit),
  ]);
  if (result.error)
    throw new Error("Não foi possível carregar os próximos alarmes.");
  let timezone = profile.data?.timezone ?? fallbackTimezone;
  try {
    new Intl.DateTimeFormat("pt-BR", { timeZone: timezone });
  } catch {
    timezone = fallbackTimezone;
  }
  return { timezone, reminders: result.data ?? [] };
}

export async function getUnreadReminderCount() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return 0;
  const result = await supabase
    .from("reminder_events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .is("read_at", null);
  return result.error ? 0 : (result.count ?? 0);
}

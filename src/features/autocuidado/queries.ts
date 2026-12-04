import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { dateInTimezone } from "@/features/inicio/dates";
import { addDateDays, isDateKey } from "@/lib/date-keys";

export type SelfcareLog = Tables<"selfcare_logs">;

async function selfcareContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) throw new Error("Não foi possível carregar seus registros.");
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

export async function getSelfcareData(requestedDay?: string) {
  const { supabase, user, timezone } = await selfcareContext();
  const today = dateInTimezone(new Date(), timezone);
  const selectedDay =
    requestedDay && isDateKey(requestedDay) && requestedDay <= today
      ? requestedDay
      : today;
  const historyStart = addDateDays(selectedDay, -6);
  if (!user)
    return {
      logs: [] as SelfcareLog[],
      history: [] as SelfcareLog[],
      timezone,
      today,
      selectedDay,
      historyStart,
    };
  const { data, error } = await supabase
    .from("selfcare_logs")
    .select("*")
    .eq("user_id", user.id)
    .gte("day", historyStart)
    .lte("day", selectedDay)
    .order("day", { ascending: true });
  if (error)
    throw new Error("Não foi possível carregar seus registros de autocuidado.");
  const logs = data ?? [];
  return {
    logs: logs.filter((log) => log.day === selectedDay),
    history: logs,
    timezone,
    today,
    selectedDay,
    historyStart,
  };
}

export async function getSelfcareForHome() {
  const result = await getSelfcareData();
  return { logs: result.logs, today: result.today };
}

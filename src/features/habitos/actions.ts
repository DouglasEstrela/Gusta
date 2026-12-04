"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isNotFutureDate } from "@/lib/date-keys";
import { dateInTimezone } from "@/features/inicio/dates";
import { habitDaySchema, habitIdSchema, habitInputSchema } from "./schemas";

export type HabitActionState = {
  ok: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};
function value(data: FormData, key: string) {
  const item = data.get(key);
  return typeof item === "string" ? item : "";
}
function validationState(error: z.ZodError): HabitActionState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string")
      (fieldErrors[field] ??= []).push(issue.message);
  }
  return { ok: false, fieldErrors, formError: "Revise os campos indicados." };
}
async function authenticatedContext() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    const { data: profile } = await supabase
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .maybeSingle();
    let timezone = profile?.timezone ?? "America/Sao_Paulo";
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    } catch {
      timezone = "America/Sao_Paulo";
    }
    return { supabase, userId: user.id, timezone };
  } catch {
    return null;
  }
}
function revalidateHabits() {
  for (const path of ["/habitos", "/autocuidado", "/"]) revalidatePath(path);
}

export async function createHabit(
  _state: HabitActionState,
  data: FormData,
): Promise<HabitActionState> {
  void _state;
  const parsed = habitInputSchema.safeParse({
    title: value(data, "title"),
    weekdays: data.getAll("weekdays"),
  });
  if (!parsed.success) return validationState(parsed.error);
  const auth = await authenticatedContext();
  if (!auth)
    return { ok: false, formError: "Entre novamente para salvar o hábito." };
  const { error } = await auth.supabase.from("habits").insert({
    user_id: auth.userId,
    title: parsed.data.title,
    weekdays: [...new Set(parsed.data.weekdays)],
  });
  if (error)
    return {
      ok: false,
      formError: "Não foi possível salvar o hábito. Tente novamente.",
    };
  revalidateHabits();
  return { ok: true };
}

export async function updateHabit(
  _state: HabitActionState,
  data: FormData,
): Promise<HabitActionState> {
  void _state;
  const id = habitIdSchema.safeParse(value(data, "id"));
  const parsed = habitInputSchema.safeParse({
    title: value(data, "title"),
    weekdays: data.getAll("weekdays"),
  });
  if (!id.success) return { ok: false, formError: "Hábito inválido." };
  if (!parsed.success) return validationState(parsed.error);
  const auth = await authenticatedContext();
  if (!auth)
    return { ok: false, formError: "Entre novamente para salvar o hábito." };
  const { data: updated, error } = await auth.supabase
    .from("habits")
    .update({
      title: parsed.data.title,
      weekdays: [...new Set(parsed.data.weekdays)],
    })
    .eq("id", id.data)
    .eq("user_id", auth.userId)
    .select("id")
    .maybeSingle();
  if (error || !updated)
    return { ok: false, formError: "Não foi possível atualizar o hábito." };
  revalidateHabits();
  return { ok: true };
}

export async function setHabitStatus(
  _state: HabitActionState,
  data: FormData,
): Promise<HabitActionState> {
  void _state;
  const id = habitIdSchema.safeParse(value(data, "id"));
  const status = z
    .enum(["active", "archived"])
    .safeParse(value(data, "status"));
  if (!id.success || !status.success)
    return { ok: false, formError: "Ação inválida." };
  const auth = await authenticatedContext();
  if (!auth)
    return { ok: false, formError: "Entre novamente para atualizar o hábito." };
  const { data: updated, error } = await auth.supabase
    .from("habits")
    .update({ status: status.data })
    .eq("id", id.data)
    .eq("user_id", auth.userId)
    .select("id")
    .maybeSingle();
  if (error || !updated)
    return { ok: false, formError: "Não foi possível atualizar o hábito." };
  revalidateHabits();
  return { ok: true };
}

export async function deleteHabit(
  _state: HabitActionState,
  data: FormData,
): Promise<HabitActionState> {
  void _state;
  const id = habitIdSchema.safeParse(value(data, "id"));
  if (!id.success) return { ok: false, formError: "Hábito inválido." };
  const auth = await authenticatedContext();
  if (!auth)
    return { ok: false, formError: "Entre novamente para excluir o hábito." };
  const { data: habit, error: lookupError } = await auth.supabase
    .from("habits")
    .select("title")
    .eq("id", id.data)
    .eq("user_id", auth.userId)
    .maybeSingle();
  if (lookupError || !habit)
    return { ok: false, formError: "Não foi possível localizar o hábito." };
  if (value(data, "confirmation").trim() !== habit.title)
    return {
      ok: false,
      formError: "Digite o nome exato do hábito para confirmar.",
    };
  const { data: deleted, error } = await auth.supabase
    .from("habits")
    .delete()
    .eq("id", id.data)
    .eq("user_id", auth.userId)
    .select("id")
    .maybeSingle();
  if (error || !deleted)
    return { ok: false, formError: "Não foi possível excluir o hábito." };
  revalidateHabits();
  return { ok: true };
}

export async function setHabitCheckin(
  _state: HabitActionState,
  data: FormData,
): Promise<HabitActionState> {
  void _state;
  const id = habitIdSchema.safeParse(value(data, "habitId"));
  const day = habitDaySchema.safeParse(value(data, "day"));
  const done = z.enum(["true", "false"]).safeParse(value(data, "feito"));
  if (!id.success || !day.success || !done.success)
    return { ok: false, formError: "Não foi possível atualizar a marcação." };
  const auth = await authenticatedContext();
  if (!auth)
    return { ok: false, formError: "Entre novamente para atualizar o hábito." };
  const today = dateInTimezone(new Date(), auth.timezone);
  if (!isNotFutureDate(day.data, today))
    return { ok: false, formError: "Não é possível marcar um dia futuro." };
  if (done.data === "true") {
    const { error } = await auth.supabase
      .from("habit_checkins")
      .upsert(
        { user_id: auth.userId, habit_id: id.data, day: day.data },
        { onConflict: "habit_id,day", ignoreDuplicates: true },
      );
    if (error)
      return { ok: false, formError: "Não foi possível salvar a marcação." };
  } else {
    const { error } = await auth.supabase
      .from("habit_checkins")
      .delete()
      .eq("user_id", auth.userId)
      .eq("habit_id", id.data)
      .eq("day", day.data);
    if (error)
      return { ok: false, formError: "Não foi possível remover a marcação." };
  }
  revalidateHabits();
  return { ok: true };
}

"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { zonedDateTimeToIso } from "@/features/agenda/recurrence";
import {
  eventIdSchema,
  reminderIdSchema,
  reminderInputSchema,
  subscriptionSchema,
} from "./schemas";
import { isFutureReminder } from "./dates";

export type ReminderActionState = {
  ok: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};
const text = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
};
function validation(error: z.ZodError): ReminderActionState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string")
      (fieldErrors[field] ??= []).push(issue.message);
  }
  return { ok: false, fieldErrors, formError: "Revise os campos indicados." };
}
async function context() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    const result = await supabase
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .maybeSingle();
    let timezone = result.data?.timezone ?? "America/Sao_Paulo";
    try {
      new Intl.DateTimeFormat("pt-BR", { timeZone: timezone });
    } catch {
      timezone = "America/Sao_Paulo";
    }
    return { supabase, user, timezone };
  } catch {
    return null;
  }
}
function refresh() {
  revalidatePath("/alarmes");
  revalidatePath("/");
  revalidatePath("/", "layout");
}
function parse(form: FormData) {
  return reminderInputSchema.safeParse({
    title: text(form, "title"),
    date: text(form, "date"),
    time: text(form, "time"),
    repeat: text(form, "repeat"),
  });
}

export async function createReminder(
  _state: ReminderActionState,
  form: FormData,
): Promise<ReminderActionState> {
  void _state;
  const input = parse(form);
  if (!input.success) return validation(input.error);
  const auth = await context();
  if (!auth)
    return { ok: false, formError: "Entre novamente para salvar o lembrete." };
  const remindAt = zonedDateTimeToIso(
    input.data.date,
    input.data.time,
    auth.timezone,
  );
  if (!isFutureReminder(remindAt))
    return {
      ok: false,
      fieldErrors: { date: ["Escolha um horário futuro."] },
      formError: "O primeiro disparo precisa estar no futuro.",
    };
  const { error } = await auth.supabase.from("reminders").insert({
    title: input.data.title,
    remind_at: remindAt,
    timezone: auth.timezone,
    repeat: input.data.repeat,
    active: true,
  });
  if (error)
    return {
      ok: false,
      formError: "Não foi possível salvar o lembrete. Tente novamente.",
    };
  refresh();
  return { ok: true };
}

export async function updateReminder(
  _state: ReminderActionState,
  form: FormData,
): Promise<ReminderActionState> {
  void _state;
  const id = reminderIdSchema.safeParse(text(form, "id"));
  if (!id.success) return { ok: false, formError: "Lembrete inválido." };
  const input = parse(form);
  if (!input.success) return validation(input.error);
  const auth = await context();
  if (!auth)
    return {
      ok: false,
      formError: "Entre novamente para atualizar o lembrete.",
    };
  const remindAt = zonedDateTimeToIso(
    input.data.date,
    input.data.time,
    auth.timezone,
  );
  if (!isFutureReminder(remindAt))
    return {
      ok: false,
      fieldErrors: { date: ["Escolha um horário futuro."] },
      formError: "O primeiro disparo precisa estar no futuro.",
    };
  const { data, error } = await auth.supabase
    .from("reminders")
    .update({
      title: input.data.title,
      remind_at: remindAt,
      timezone: auth.timezone,
      repeat: input.data.repeat,
      active: true,
    })
    .eq("id", id.data)
    .eq("user_id", auth.user.id)
    .select("id")
    .maybeSingle();
  if (error || !data)
    return { ok: false, formError: "Não foi possível atualizar o lembrete." };
  refresh();
  return { ok: true };
}

export async function setReminderActive(
  _state: ReminderActionState,
  form: FormData,
): Promise<ReminderActionState> {
  void _state;
  const id = reminderIdSchema.safeParse(text(form, "id"));
  const active = z.enum(["true", "false"]).safeParse(text(form, "active"));
  if (!id.success || !active.success)
    return { ok: false, formError: "Ação inválida." };
  const auth = await context();
  if (!auth)
    return {
      ok: false,
      formError: "Entre novamente para atualizar o lembrete.",
    };
  if (active.data === "true") {
    const { data: existing, error: lookupError } = await auth.supabase
      .from("reminders")
      .select("remind_at,repeat")
      .eq("id", id.data)
      .eq("user_id", auth.user.id)
      .maybeSingle();
    if (lookupError || !existing)
      return { ok: false, formError: "Não foi possível localizar o lembrete." };
    if (existing.repeat === "none" && !isFutureReminder(existing.remind_at))
      return {
        ok: false,
        formError: "Edite o horário do lembrete concluído antes de reativá-lo.",
      };
  }
  const { data, error } = await auth.supabase
    .from("reminders")
    .update({ active: active.data === "true" })
    .eq("id", id.data)
    .eq("user_id", auth.user.id)
    .select("id")
    .maybeSingle();
  if (error || !data)
    return { ok: false, formError: "Não foi possível atualizar o lembrete." };
  refresh();
  return { ok: true };
}

export async function deleteReminder(
  _state: ReminderActionState,
  form: FormData,
): Promise<ReminderActionState> {
  void _state;
  const id = reminderIdSchema.safeParse(text(form, "id"));
  if (!id.success) return { ok: false, formError: "Lembrete inválido." };
  const auth = await context();
  if (!auth)
    return { ok: false, formError: "Entre novamente para excluir o lembrete." };
  const { data: item, error: lookupError } = await auth.supabase
    .from("reminders")
    .select("title")
    .eq("id", id.data)
    .eq("user_id", auth.user.id)
    .maybeSingle();
  if (lookupError || !item)
    return { ok: false, formError: "Não foi possível localizar o lembrete." };
  if (text(form, "confirmation").trim() !== item.title)
    return {
      ok: false,
      formError: "Digite o nome exato do lembrete para confirmar.",
    };
  const { data, error } = await auth.supabase
    .from("reminders")
    .delete()
    .eq("id", id.data)
    .eq("user_id", auth.user.id)
    .select("id")
    .maybeSingle();
  if (error || !data)
    return { ok: false, formError: "Não foi possível excluir o lembrete." };
  refresh();
  return { ok: true };
}

export async function markEventRead(
  _state: ReminderActionState,
  form: FormData,
): Promise<ReminderActionState> {
  void _state;
  const id = eventIdSchema.safeParse(text(form, "id"));
  if (!id.success) return { ok: false, formError: "Aviso inválido." };
  const auth = await context();
  if (!auth)
    return {
      ok: false,
      formError: "Entre novamente para atualizar os avisos.",
    };
  const { error } = await auth.supabase
    .from("reminder_events")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id.data)
    .eq("user_id", auth.user.id)
    .is("read_at", null);
  if (error)
    return {
      ok: false,
      formError: "Não foi possível marcar o aviso como lido.",
    };
  refresh();
  return { ok: true };
}

export async function markAllEventsRead(
  _state: ReminderActionState,
  _form: FormData,
): Promise<ReminderActionState> {
  void _state;
  void _form;
  const auth = await context();
  if (!auth)
    return {
      ok: false,
      formError: "Entre novamente para atualizar os avisos.",
    };
  const { error } = await auth.supabase
    .from("reminder_events")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", auth.user.id)
    .is("read_at", null);
  if (error)
    return { ok: false, formError: "Não foi possível atualizar os avisos." };
  refresh();
  return { ok: true };
}

export async function savePushSubscription(
  input: unknown,
): Promise<ReminderActionState> {
  const parsed = subscriptionSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, formError: "Assinatura de notificação inválida." };
  const auth = await context();
  if (!auth)
    return {
      ok: false,
      formError: "Entre novamente para ativar as notificações.",
    };
  const { data, error } = await auth.supabase.rpc("save_push_subscription", {
    p_endpoint: parsed.data.endpoint,
    p_p256dh: parsed.data.p256dh,
    p_auth: parsed.data.auth,
    p_user_agent: parsed.data.userAgent,
  });
  if (error || data !== "ok")
    return { ok: false, formError: "Não foi possível ativar as notificações." };
  refresh();
  return { ok: true };
}

export async function removePushSubscription(
  endpoint: unknown,
): Promise<ReminderActionState> {
  const parsed = subscriptionSchema.shape.endpoint.safeParse(endpoint);
  if (!parsed.success) return { ok: false, formError: "Assinatura inválida." };
  const auth = await context();
  if (!auth)
    return {
      ok: false,
      formError: "Entre novamente para remover a assinatura.",
    };
  const { error } = await auth.supabase
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", parsed.data)
    .eq("user_id", auth.user.id);
  if (error)
    return { ok: false, formError: "Não foi possível remover a assinatura." };
  refresh();
  return { ok: true };
}

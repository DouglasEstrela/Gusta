"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { eventIdSchema, eventInputSchema } from "@/features/agenda/schemas";
import { zonedDateTimeToIso } from "@/features/agenda/recurrence";

export type EventActionState = {
  ok: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

function formValue(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

function validationState(error: z.ZodError): EventActionState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string")
      (fieldErrors[field] ??= []).push(issue.message);
  }
  return { ok: false, fieldErrors, formError: "Revise os campos indicados." };
}

function readInput(data: FormData) {
  return eventInputSchema.safeParse({
    title: formValue(data, "title"),
    description: formValue(data, "description"),
    location: formValue(data, "location"),
    category: formValue(data, "category"),
    allDay: formValue(data, "allDay") === "true" ? "true" : "false",
    startDate: formValue(data, "startDate"),
    startTime: formValue(data, "startTime"),
    endDate: formValue(data, "endDate"),
    endTime: formValue(data, "endTime"),
    recurrence: formValue(data, "recurrence"),
    weekdays: data.getAll("weekdays"),
    recurrenceUntil: formValue(data, "recurrenceUntil"),
  });
}

async function authenticatedContext() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    const profile = await supabase
      .from("profiles")
      .select("timezone")
      .eq("id", data.user.id)
      .maybeSingle();
    let timezone = profile.data?.timezone ?? "America/Sao_Paulo";
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    } catch {
      timezone = "America/Sao_Paulo";
    }
    return { supabase, userId: data.user.id, timezone };
  } catch {
    return null;
  }
}

function eventValues(
  input: z.infer<typeof eventInputSchema>,
  timezone: string,
) {
  const allDay = input.allDay === "true";
  return {
    title: input.title,
    description: input.description || null,
    location: input.location || null,
    category: input.category,
    starts_at: zonedDateTimeToIso(
      input.startDate,
      allDay ? "00:00" : input.startTime,
      timezone,
    ),
    ends_at: zonedDateTimeToIso(
      input.endDate,
      allDay ? "23:59" : input.endTime,
      timezone,
    ),
    all_day: allDay,
    timezone,
    recurrence: input.recurrence,
    recurrence_weekdays:
      input.recurrence === "weekly" ? [...new Set(input.weekdays)] : null,
    recurrence_until: input.recurrenceUntil || null,
  };
}

export async function createEvent(
  _state: EventActionState,
  data: FormData,
): Promise<EventActionState> {
  void _state;
  const parsed = readInput(data);
  if (!parsed.success) return validationState(parsed.error);
  const context = await authenticatedContext();
  if (!context)
    return {
      ok: false,
      formError: "Entre novamente para salvar o compromisso.",
    };
  try {
    const { error } = await context.supabase.from("events").insert({
      ...eventValues(parsed.data, context.timezone),
      user_id: context.userId,
    });
    if (error) throw error;
  } catch {
    return {
      ok: false,
      formError: "Não foi possível salvar o compromisso. Tente novamente.",
    };
  }
  revalidatePath("/agenda");
  revalidatePath("/");
  return { ok: true };
}

export async function updateEvent(
  _state: EventActionState,
  data: FormData,
): Promise<EventActionState> {
  void _state;
  const id = eventIdSchema.safeParse(formValue(data, "id"));
  if (!id.success) return { ok: false, formError: "Compromisso inválido." };
  const parsed = readInput(data);
  if (!parsed.success) return validationState(parsed.error);
  const context = await authenticatedContext();
  if (!context)
    return {
      ok: false,
      formError: "Entre novamente para salvar o compromisso.",
    };
  try {
    const { data: updated, error } = await context.supabase
      .from("events")
      .update(eventValues(parsed.data, context.timezone))
      .eq("id", id.data)
      .eq("user_id", context.userId)
      .select("id")
      .maybeSingle();
    if (error || !updated) throw error;
  } catch {
    return {
      ok: false,
      formError: "Não foi possível atualizar o compromisso. Tente novamente.",
    };
  }
  revalidatePath("/agenda");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteEvent(
  _state: EventActionState,
  data: FormData,
): Promise<EventActionState> {
  void _state;
  const id = eventIdSchema.safeParse(formValue(data, "id"));
  if (!id.success) return { ok: false, formError: "Compromisso inválido." };
  const context = await authenticatedContext();
  if (!context)
    return {
      ok: false,
      formError: "Entre novamente para excluir o compromisso.",
    };
  try {
    const { data: existing, error: lookupError } = await context.supabase
      .from("events")
      .select("title")
      .eq("id", id.data)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (lookupError || !existing) throw lookupError;
    if (formValue(data, "confirmation").trim() !== existing.title)
      return {
        ok: false,
        formError: "Digite o nome exato do compromisso para confirmar.",
      };
    const { data: deleted, error } = await context.supabase
      .from("events")
      .delete()
      .eq("id", id.data)
      .eq("user_id", context.userId)
      .select("id")
      .maybeSingle();
    if (error || !deleted) throw error;
  } catch {
    return {
      ok: false,
      formError: "Não foi possível excluir o compromisso. Tente novamente.",
    };
  }
  revalidatePath("/agenda");
  revalidatePath("/");
  return { ok: true };
}

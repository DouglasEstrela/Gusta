"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dateInTimezone } from "@/features/inicio/dates";
import { diaryDeleteSchema, diaryEntrySchema } from "./schemas";

export type DiaryActionState = {
  ok: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

function value(data: FormData, key: string) {
  const item = data.get(key);
  return typeof item === "string" ? item : "";
}

function validationState(error: z.ZodError): DiaryActionState {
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
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError) return null;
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

function revalidateDiary(day: string) {
  for (const path of ["/diario", `/diario/${day}`, "/"]) revalidatePath(path);
}

export async function saveEntry(
  _state: DiaryActionState,
  data: FormData,
): Promise<DiaryActionState> {
  void _state;
  const auth = await authenticatedContext();
  if (!auth)
    return { ok: false, formError: "Entre novamente para salvar a entrada." };
  const today = dateInTimezone(new Date(), auth.timezone);
  const parsed = diaryEntrySchema(today).safeParse({
    day: value(data, "day"),
    content: value(data, "content"),
    mood: value(data, "mood"),
  });
  if (!parsed.success) return validationState(parsed.error);
  try {
    const { error } = await auth.supabase.from("diary_entries").upsert(
      {
        user_id: auth.userId,
        day: parsed.data.day,
        content: parsed.data.content,
        mood:
          parsed.data.mood === "" || parsed.data.mood === undefined
            ? null
            : parsed.data.mood,
      },
      { onConflict: "user_id,day" },
    );
    if (error)
      return {
        ok: false,
        formError: "Não foi possível salvar a entrada. Tente novamente.",
      };
  } catch {
    return {
      ok: false,
      formError: "Não foi possível salvar a entrada. Tente novamente.",
    };
  }
  revalidateDiary(parsed.data.day);
  return { ok: true };
}

export async function deleteEntry(
  _state: DiaryActionState,
  data: FormData,
): Promise<DiaryActionState> {
  void _state;
  const auth = await authenticatedContext();
  if (!auth)
    return { ok: false, formError: "Entre novamente para excluir a entrada." };
  const today = dateInTimezone(new Date(), auth.timezone);
  const parsed = diaryDeleteSchema.safeParse({
    day: value(data, "day"),
    confirmation: value(data, "confirmation"),
  });
  if (!parsed.success) return validationState(parsed.error);
  if (parsed.data.day > today)
    return {
      ok: false,
      formError: "Não é possível excluir uma entrada de data futura.",
    };
  if (parsed.data.confirmation !== parsed.data.day)
    return {
      ok: false,
      formError: "Digite a data exata para confirmar a exclusão.",
    };
  try {
    const { error } = await auth.supabase
      .from("diary_entries")
      .delete()
      .eq("user_id", auth.userId)
      .eq("day", parsed.data.day);
    if (error)
      return {
        ok: false,
        formError: "Não foi possível excluir a entrada. Tente novamente.",
      };
  } catch {
    return {
      ok: false,
      formError: "Não foi possível excluir a entrada. Tente novamente.",
    };
  }
  revalidateDiary(parsed.data.day);
  return { ok: true };
}

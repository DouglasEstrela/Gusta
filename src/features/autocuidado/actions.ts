"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dateInTimezone } from "@/features/inicio/dates";
import { isNotFutureDate } from "@/lib/date-keys";
import { selfcareClearSchema, selfcareInputSchema } from "./schemas";

export type SelfcareActionState = {
  ok: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};
function value(data: FormData, key: string) {
  const item = data.get(key);
  return typeof item === "string" ? item : "";
}
function validationState(error: z.ZodError): SelfcareActionState {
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
function revalidateSelfcare() {
  for (const path of ["/habitos", "/autocuidado", "/"]) revalidatePath(path);
}
function dateAllowed(day: string, timezone: string) {
  return isNotFutureDate(day, dateInTimezone(new Date(), timezone));
}

export async function saveSelfcare(
  _state: SelfcareActionState,
  data: FormData,
): Promise<SelfcareActionState> {
  void _state;
  const parsed = selfcareInputSchema.safeParse({
    day: value(data, "day"),
    kind: value(data, "kind"),
    amount: value(data, "amount"),
    quality: value(data, "quality"),
    notes: value(data, "notes"),
  });
  if (!parsed.success) return validationState(parsed.error);
  const auth = await authenticatedContext();
  if (!auth)
    return {
      ok: false,
      formError: "Entre novamente para salvar seu registro.",
    };
  if (!dateAllowed(parsed.data.day, auth.timezone))
    return { ok: false, formError: "Não é possível registrar um dia futuro." };
  const { error } = await auth.supabase.from("selfcare_logs").upsert(
    {
      user_id: auth.userId,
      day: parsed.data.day,
      kind: parsed.data.kind,
      amount: parsed.data.amount,
      quality: parsed.data.quality === "" ? null : parsed.data.quality,
      notes: parsed.data.notes || null,
    },
    { onConflict: "user_id,day,kind" },
  );
  if (error)
    return {
      ok: false,
      formError: "Não foi possível salvar o registro. Tente novamente.",
    };
  revalidateSelfcare();
  return { ok: true };
}

export async function clearSelfcare(
  _state: SelfcareActionState,
  data: FormData,
): Promise<SelfcareActionState> {
  void _state;
  const parsed = selfcareClearSchema.safeParse({
    day: value(data, "day"),
    kind: value(data, "kind"),
  });
  if (!parsed.success) return validationState(parsed.error);
  const auth = await authenticatedContext();
  if (!auth)
    return { ok: false, formError: "Entre novamente para limpar o registro." };
  if (!dateAllowed(parsed.data.day, auth.timezone))
    return { ok: false, formError: "Não é possível alterar um dia futuro." };
  const { error } = await auth.supabase
    .from("selfcare_logs")
    .delete()
    .eq("user_id", auth.userId)
    .eq("day", parsed.data.day)
    .eq("kind", parsed.data.kind);
  if (error)
    return { ok: false, formError: "Não foi possível limpar o registro." };
  revalidateSelfcare();
  return { ok: true };
}

"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  goalIdSchema,
  goalInputSchema,
  milestoneIdSchema,
  milestoneInputSchema,
} from "./schemas";

export type GoalActionState = {
  ok: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};
function value(data: FormData, key: string) {
  const item = data.get(key);
  return typeof item === "string" ? item : "";
}
function errors(error: z.ZodError): GoalActionState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string")
      (fieldErrors[field] ??= []).push(issue.message);
  }
  return { ok: false, fieldErrors, formError: "Revise os campos indicados." };
}
async function context(): Promise<{
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
} | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    return error || !user ? null : { supabase, userId: user.id };
  } catch {
    return null;
  }
}
function revalidate(id?: string) {
  revalidatePath("/metas");
  revalidatePath("/");
  if (id) revalidatePath(`/metas/${id}`);
}

export async function createGoal(
  _state: GoalActionState,
  data: FormData,
): Promise<GoalActionState> {
  void _state;
  const parsed = goalInputSchema.safeParse({
    title: value(data, "title"),
    description: value(data, "description"),
    horizon: value(data, "horizon"),
    targetDate: value(data, "targetDate"),
  });
  if (!parsed.success) return errors(parsed.error);
  const auth = await context();
  if (!auth)
    return { ok: false, formError: "Entre novamente para salvar a meta." };
  const { data: created, error } = await auth.supabase
    .from("goals")
    .insert({
      user_id: auth.userId,
      title: parsed.data.title,
      description: parsed.data.description || null,
      horizon: parsed.data.horizon,
      target_date: parsed.data.targetDate || null,
    })
    .select("id")
    .single();
  if (error)
    return {
      ok: false,
      formError: "Não foi possível salvar a meta. Tente novamente.",
    };
  revalidate(created.id);
  return { ok: true };
}

export async function updateGoal(
  _state: GoalActionState,
  data: FormData,
): Promise<GoalActionState> {
  void _state;
  const id = goalIdSchema.safeParse(value(data, "id"));
  if (!id.success) return { ok: false, formError: "Meta inválida." };
  const parsed = goalInputSchema.safeParse({
    title: value(data, "title"),
    description: value(data, "description"),
    horizon: value(data, "horizon"),
    targetDate: value(data, "targetDate"),
  });
  if (!parsed.success) return errors(parsed.error);
  const auth = await context();
  if (!auth)
    return { ok: false, formError: "Entre novamente para salvar a meta." };
  const { data: updated, error } = await auth.supabase
    .from("goals")
    .update({
      title: parsed.data.title,
      description: parsed.data.description || null,
      horizon: parsed.data.horizon,
      target_date: parsed.data.targetDate || null,
    })
    .eq("id", id.data)
    .eq("user_id", auth.userId)
    .select("id")
    .maybeSingle();
  if (error || !updated)
    return {
      ok: false,
      formError: "Não foi possível atualizar a meta. Tente novamente.",
    };
  revalidate(id.data);
  return { ok: true };
}

export async function setGoalStatus(
  _state: GoalActionState,
  data: FormData,
): Promise<GoalActionState> {
  void _state;
  const id = goalIdSchema.safeParse(value(data, "id"));
  const status = z
    .enum(["active", "done", "archived"])
    .safeParse(value(data, "status"));
  if (!id.success || !status.success)
    return { ok: false, formError: "Ação inválida." };
  const auth = await context();
  if (!auth)
    return { ok: false, formError: "Entre novamente para atualizar a meta." };
  const { data: updated, error } = await auth.supabase
    .from("goals")
    .update({
      status: status.data,
      completed_at: status.data === "done" ? new Date().toISOString() : null,
    })
    .eq("id", id.data)
    .eq("user_id", auth.userId)
    .select("id")
    .maybeSingle();
  if (error || !updated)
    return { ok: false, formError: "Não foi possível atualizar a meta." };
  revalidate(id.data);
  return { ok: true };
}

export async function deleteGoal(
  _state: GoalActionState,
  data: FormData,
): Promise<GoalActionState> {
  void _state;
  const id = goalIdSchema.safeParse(value(data, "id"));
  if (!id.success) return { ok: false, formError: "Meta inválida." };
  const auth = await context();
  if (!auth)
    return { ok: false, formError: "Entre novamente para excluir a meta." };
  const { data: goal, error: lookupError } = await auth.supabase
    .from("goals")
    .select("title")
    .eq("id", id.data)
    .eq("user_id", auth.userId)
    .maybeSingle();
  if (lookupError || !goal)
    return { ok: false, formError: "Não foi possível localizar a meta." };
  if (value(data, "confirmation").trim() !== goal.title)
    return {
      ok: false,
      formError: "Digite o nome exato da meta para confirmar.",
    };
  const { data: deleted, error } = await auth.supabase
    .from("goals")
    .delete()
    .eq("id", id.data)
    .eq("user_id", auth.userId)
    .select("id")
    .maybeSingle();
  if (error || !deleted)
    return {
      ok: false,
      formError: "Não foi possível excluir a meta. Tente novamente.",
    };
  revalidate(id.data);
  return { ok: true };
}

export async function addMilestone(
  _state: GoalActionState,
  data: FormData,
): Promise<GoalActionState> {
  void _state;
  const id = goalIdSchema.safeParse(value(data, "id"));
  const parsed = milestoneInputSchema.safeParse({
    title: value(data, "title"),
  });
  if (!id.success) return { ok: false, formError: "Meta inválida." };
  if (!parsed.success) return errors(parsed.error);
  const auth = await context();
  if (!auth)
    return { ok: false, formError: "Entre novamente para adicionar um marco." };
  const { error } = await auth.supabase.from("goal_milestones").insert({
    goal_id: id.data,
    user_id: auth.userId,
    title: parsed.data.title,
  });
  if (error)
    return { ok: false, formError: "Não foi possível adicionar o marco." };
  revalidate(id.data);
  return { ok: true };
}

export async function toggleMilestone(
  _state: GoalActionState,
  data: FormData,
): Promise<GoalActionState> {
  void _state;
  const goalId = goalIdSchema.safeParse(value(data, "goalId"));
  const id = milestoneIdSchema.safeParse(value(data, "id"));
  if (!goalId.success || !id.success)
    return { ok: false, formError: "Marco inválido." };
  const auth = await context();
  if (!auth)
    return { ok: false, formError: "Entre novamente para atualizar o marco." };
  const { data: milestone, error: lookupError } = await auth.supabase
    .from("goal_milestones")
    .select("done")
    .eq("id", id.data)
    .eq("goal_id", goalId.data)
    .eq("user_id", auth.userId)
    .maybeSingle();
  if (lookupError || !milestone)
    return { ok: false, formError: "Não foi possível localizar o marco." };
  const done = !milestone.done;
  const { error } = await auth.supabase
    .from("goal_milestones")
    .update({ done, completed_at: done ? new Date().toISOString() : null })
    .eq("id", id.data)
    .eq("goal_id", goalId.data)
    .eq("user_id", auth.userId);
  if (error)
    return { ok: false, formError: "Não foi possível atualizar o marco." };
  revalidate(goalId.data);
  return { ok: true };
}

export async function deleteMilestone(
  _state: GoalActionState,
  data: FormData,
): Promise<GoalActionState> {
  void _state;
  const goalId = goalIdSchema.safeParse(value(data, "goalId"));
  const id = milestoneIdSchema.safeParse(value(data, "id"));
  if (!goalId.success || !id.success)
    return { ok: false, formError: "Marco inválido." };
  const auth = await context();
  if (!auth)
    return { ok: false, formError: "Entre novamente para excluir o marco." };
  const { data: deleted, error } = await auth.supabase
    .from("goal_milestones")
    .delete()
    .eq("id", id.data)
    .eq("goal_id", goalId.data)
    .eq("user_id", auth.userId)
    .select("id")
    .maybeSingle();
  if (error || !deleted)
    return { ok: false, formError: "Não foi possível excluir o marco." };
  revalidate(goalId.data);
  return { ok: true };
}

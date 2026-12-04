"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  moveTaskSchema,
  taskIdSchema,
  taskInputSchema,
  quickTaskSchema,
} from "@/features/tarefas/schemas";
import type { Quadrant } from "@/features/tarefas/quadrants";

export type TaskActionState = {
  ok: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

function value(formData: FormData, key: string) {
  const item = formData.get(key);
  return typeof item === "string" ? item : "";
}

function validationState(error: z.ZodError): TaskActionState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string")
      (fieldErrors[field] ??= []).push(issue.message);
  }
  return { ok: false, fieldErrors, formError: "Revise os campos indicados." };
}

function databaseError(): TaskActionState {
  return {
    ok: false,
    formError: "Não foi possível salvar a tarefa. Tente novamente.",
  };
}

async function authenticatedClient() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    return { supabase, userId: user.id };
  } catch {
    return null;
  }
}

async function saveTask(mutation: () => Promise<{ error: unknown }>) {
  try {
    const result = await mutation();
    return !result.error;
  } catch {
    return false;
  }
}

function revalidateTasks() {
  for (const route of [
    "/",
    "/matriz",
    "/tarefas",
    "/caixa-de-entrada",
    "/agenda",
  ])
    revalidatePath(route);
}

export async function createTask(
  _state: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  const parsed = quickTaskSchema.safeParse({
    title: value(formData, "title"),
    dueDate: value(formData, "dueDate"),
    dueTime: value(formData, "dueTime"),
    quadrant: value(formData, "quadrant"),
  });
  if (!parsed.success) return validationState(parsed.error);
  const auth = await authenticatedClient();
  if (!auth)
    return { ok: false, formError: "Entre novamente para salvar sua tarefa." };

  const saved = await saveTask(
    async () =>
      await auth.supabase.from("tasks").insert({
        user_id: auth.userId,
        title: parsed.data.title,
        due_date: parsed.data.dueDate || null,
        due_time: parsed.data.dueTime || null,
        quadrant: (parsed.data.quadrant || null) as Quadrant | null,
      }),
  );
  if (!saved) return databaseError();
  revalidateTasks();
  return { ok: true };
}

export async function updateTask(
  _state: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  const id = taskIdSchema.safeParse(value(formData, "id"));
  if (!id.success) return { ok: false, formError: "Tarefa inválida." };
  const parsed = taskInputSchema.safeParse({
    title: value(formData, "title"),
    notes: value(formData, "notes"),
    quadrant: value(formData, "quadrant"),
    dueDate: value(formData, "dueDate"),
    dueTime: value(formData, "dueTime"),
  });
  if (!parsed.success) return validationState(parsed.error);
  const auth = await authenticatedClient();
  if (!auth)
    return { ok: false, formError: "Entre novamente para salvar sua tarefa." };

  const saved = await saveTask(
    async () =>
      await auth.supabase
        .from("tasks")
        .update({
          title: parsed.data.title,
          notes: parsed.data.notes || null,
          quadrant: (parsed.data.quadrant || null) as Quadrant | null,
          due_date: parsed.data.dueDate || null,
          due_time: parsed.data.dueTime || null,
        })
        .eq("id", id.data)
        .eq("user_id", auth.userId),
  );
  if (!saved) return databaseError();
  revalidateTasks();
  return { ok: true };
}

export async function moveTask(
  _state: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  const id = taskIdSchema.safeParse(value(formData, "id"));
  const quadrant = moveTaskSchema.safeParse(value(formData, "quadrant"));
  if (!id.success) return { ok: false, formError: "Tarefa inválida." };
  if (!quadrant.success) return validationState(quadrant.error);
  const auth = await authenticatedClient();
  if (!auth)
    return { ok: false, formError: "Entre novamente para mover sua tarefa." };

  const saved = await saveTask(
    async () =>
      await auth.supabase
        .from("tasks")
        .update({ quadrant: (quadrant.data || null) as Quadrant | null })
        .eq("id", id.data)
        .eq("user_id", auth.userId),
  );
  if (!saved) return databaseError();
  revalidateTasks();
  return { ok: true };
}

export async function setTaskDone(
  _state: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  const id = taskIdSchema.safeParse(value(formData, "id"));
  const status = z
    .enum(["pending", "done"])
    .safeParse(value(formData, "status"));
  if (!id.success) return { ok: false, formError: "Tarefa inválida." };
  if (!status.success)
    return { ok: false, formError: "Estado da tarefa inválido." };
  const auth = await authenticatedClient();
  if (!auth)
    return {
      ok: false,
      formError: "Entre novamente para atualizar sua tarefa.",
    };

  const saved = await saveTask(
    async () =>
      await auth.supabase
        .from("tasks")
        .update({
          status: status.data,
          completed_at:
            status.data === "done" ? new Date().toISOString() : null,
        })
        .eq("id", id.data)
        .eq("user_id", auth.userId),
  );
  if (!saved) return databaseError();
  revalidateTasks();
  return { ok: true };
}

export async function deleteTask(
  _state: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  const id = taskIdSchema.safeParse(value(formData, "id"));
  if (!id.success) return { ok: false, formError: "Tarefa inválida." };
  const auth = await authenticatedClient();
  if (!auth)
    return { ok: false, formError: "Entre novamente para excluir sua tarefa." };

  const saved = await saveTask(
    async () =>
      await auth.supabase
        .from("tasks")
        .delete()
        .eq("id", id.data)
        .eq("user_id", auth.userId),
  );
  if (!saved) return databaseError();
  revalidateTasks();
  return { ok: true };
}

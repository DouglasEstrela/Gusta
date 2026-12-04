import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { isOverdue } from "@/features/tarefas/dates";
import type { Quadrant } from "@/features/tarefas/quadrants";

export type Task = Tables<"tasks">;
export type TaskListOptions = {
  status?: "pending" | "done" | "all";
  quadrant?: Quadrant | "inbox";
  search?: string;
  due?: "today" | "overdue" | "week" | "none";
  order?: "deadline" | "created" | "title";
};

export async function getTaskContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, userId: null, timezone: "America/Sao_Paulo" };

  const { data } = await supabase
    .from("profiles")
    .select("timezone")
    .eq("id", user.id)
    .maybeSingle();

  let timezone = "America/Sao_Paulo";
  try {
    if (data?.timezone) {
      new Intl.DateTimeFormat("en-US", { timeZone: data.timezone });
      timezone = data.timezone;
    }
  } catch {
    // Usa o fuso padrão do perfil quando o valor salvo não for reconhecido.
  }
  return { supabase, userId: user.id, timezone };
}

function localDate(now: Date, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const value = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${value.year}-${value.month}-${value.day}`;
}

function dateOffset(date: string, offset: number) {
  const [year, month, day] = date.split("-").map(Number);
  const value = new Date(Date.UTC(year, month - 1, day + offset));
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, "0")}-${String(value.getUTCDate()).padStart(2, "0")}`;
}

export async function getTasks(options: TaskListOptions = {}) {
  const { supabase, userId, timezone } = await getTaskContext();
  if (!userId) return { tasks: [] as Task[], timezone };

  let query = supabase.from("tasks").select("*").eq("user_id", userId);
  if (options.status && options.status !== "all")
    query = query.eq("status", options.status);
  if (options.quadrant === "inbox") query = query.is("quadrant", null);
  else if (options.quadrant) query = query.eq("quadrant", options.quadrant);
  if (options.search)
    query = query.ilike(
      "title",
      `%${options.search.replace(/[\\%_]/g, "\\$&")}%`,
    );

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw new Error("Não foi possível carregar as tarefas.");
  let tasks = data ?? [];

  const today = localDate(new Date(), timezone);
  if (options.due === "today")
    tasks = tasks.filter((task) => task.due_date === today);
  if (options.due === "overdue")
    tasks = tasks.filter(
      (task) => task.status === "pending" && isOverdue(task, timezone),
    );
  if (options.due === "week") {
    const end = dateOffset(today, 6);
    tasks = tasks.filter(
      (task) =>
        task.due_date !== null &&
        task.due_date >= today &&
        task.due_date <= end,
    );
  }
  if (options.due === "none")
    tasks = tasks.filter((task) => task.due_date === null);

  if (options.order === "title") {
    tasks = [...tasks].sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
  } else if (options.order === "created") {
    tasks = [...tasks].sort((a, b) => b.created_at.localeCompare(a.created_at));
  } else {
    tasks = [...tasks].sort((a, b) => {
      const aOverdue = a.status === "pending" && isOverdue(a, timezone);
      const bOverdue = b.status === "pending" && isOverdue(b, timezone);
      if (aOverdue !== bOverdue) return aOverdue ? -1 : 1;
      if (!a.due_date || !b.due_date) {
        if (a.due_date !== b.due_date) return a.due_date ? -1 : 1;
        return b.created_at.localeCompare(a.created_at);
      }
      const dateOrder = a.due_date.localeCompare(b.due_date);
      if (dateOrder) return dateOrder;
      if (a.due_time !== b.due_time) {
        if (!a.due_time) return 1;
        if (!b.due_time) return -1;
        const timeOrder = a.due_time.localeCompare(b.due_time);
        if (timeOrder) return timeOrder;
      }
      return b.created_at.localeCompare(a.created_at);
    });
  }

  return { tasks, timezone };
}

export async function getTaskById(id: string) {
  const { supabase, userId, timezone } = await getTaskContext();
  if (!userId) return { task: null, timezone };
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar a tarefa.");
  return { task: data, timezone };
}

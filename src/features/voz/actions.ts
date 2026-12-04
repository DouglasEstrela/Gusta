"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { dateInTimezone } from "@/features/inicio/dates";
import { createTask, setTaskDone } from "@/features/tarefas/actions";
import { createReminder } from "@/features/alarmes/actions";
import { createEvent } from "@/features/agenda/actions";
import { setHabitCheckin } from "@/features/habitos/actions";
import { saveSelfcare } from "@/features/autocuidado/actions";
import { saveEntry } from "@/features/diario/actions";
import { rankMatches, type MatchCandidate } from "./match";
import { parseCommand } from "./parser";
import { summarizeCommand } from "./summary";
import {
  voiceExtrasSchema,
  voiceOptionSchema,
  voiceTextSchema,
} from "./schemas";

async function context() {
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
      new Intl.DateTimeFormat("pt-BR", { timeZone: timezone });
    } catch {
      timezone = "America/Sao_Paulo";
    }
    return { supabase, user, timezone };
  } catch {
    return null;
  }
}

async function candidatesFor(
  ctx: NonNullable<Awaited<ReturnType<typeof context>>>,
  intent: string,
): Promise<MatchCandidate[]> {
  if (intent === "complete") {
    const { data } = await ctx.supabase
      .from("tasks")
      .select("id,title")
      .eq("user_id", ctx.user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(200);
    return (data ?? []).map((row) => ({ id: row.id, label: row.title }));
  }
  if (intent === "habit") {
    const { data } = await ctx.supabase
      .from("habits")
      .select("id,title,weekdays")
      .eq("user_id", ctx.user.id)
      .eq("status", "active")
      .limit(200);
    const weekday = new Date(
      `${dateInTimezone(new Date(), ctx.timezone)}T00:00:00Z`,
    ).getUTCDay();
    return (data ?? [])
      .filter((row) => row.weekdays.includes(weekday))
      .map((row) => ({ id: row.id, label: row.title }));
  }
  return [];
}

async function prepare(text: string) {
  const parsed = voiceTextSchema.safeParse(text);
  if (!parsed.success)
    return { error: "Digite um comando entre 1 e 300 caracteres." } as const;
  const ctx = await context();
  if (!ctx) return { error: "Sessão expirada. Entre novamente." } as const;
  let first: ReturnType<typeof parseCommand>;
  let candidates: MatchCandidate[];
  let command: ReturnType<typeof parseCommand>;
  try {
    first = parseCommand(parsed.data, new Date(), ctx.timezone);
    candidates = await candidatesFor(ctx, first.intent);
    command = parseCommand(parsed.data, new Date(), ctx.timezone, candidates);
  } catch {
    return {
      error: "Não foi possível interpretar o comando. Tente novamente.",
    } as const;
  }
  if (command.intent === "complete" || command.intent === "habit") {
    const ranked = rankMatches(command.title ?? "", candidates);
    const top = ranked[0];
    const second = ranked[1];
    if (
      !top ||
      top.score < 0.5 ||
      (second && top.score - second.score < 0.08)
    ) {
      command.candidates = ranked;
      command.needs = "escolha";
    } else {
      command.candidates = [top];
      command.needs = null;
    }
  }
  return { ctx, command, candidates } as const;
}

export async function previewVoiceCommand(texto: string) {
  const ready = await prepare(texto);
  if ("error" in ready)
    return { kind: "error", summary: ready.error, options: [], needs: null };
  const { command } = ready;
  if (command.intent === "navigate" && command.navigateTo) {
    return {
      kind: command.intent,
      summary: summarizeCommand(command),
      options: [],
      needs: null,
      navigateTo: command.navigateTo,
    };
  }
  const options =
    command.needs === "escolha"
      ? (command.candidates ?? []).map((item) => ({
          id: item.id,
          label: item.label,
        }))
      : [];
  if (command.needs === "escolha" && options.length === 0)
    return {
      kind: "error",
      summary:
        command.intent === "complete"
          ? "Não encontrei tarefas pendentes correspondentes."
          : "Não encontrei hábitos ativos para hoje.",
      options: [],
      needs: null,
    };
  return {
    kind: command.intent,
    summary: summarizeCommand(command),
    options,
    needs: command.needs ?? null,
  };
}

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}
function success(message: string) {
  revalidatePath("/");
  revalidatePath("/", "layout");
  return { ok: true, message };
}
function failure(message: string) {
  return { ok: false, message };
}

export async function executeVoiceCommand(
  texto: string,
  opcaoId?: string,
  extras?: unknown,
) {
  const parsedText = voiceTextSchema.safeParse(texto);
  const option =
    opcaoId === undefined ? undefined : voiceOptionSchema.safeParse(opcaoId);
  const extra = voiceExtrasSchema.safeParse(extras);
  if (
    !parsedText.success ||
    (opcaoId !== undefined && !option?.success) ||
    !extra.success
  )
    return failure("Comando ou opção inválida.");
  const ready = await prepare(parsedText.data);
  if ("error" in ready)
    return failure(ready.error ?? "Não foi possível preparar o comando.");
  let command = ready.command;
  const { ctx, candidates } = ready;
  if (command.intent === "navigate" && command.navigateTo)
    return {
      ok: true,
      message: "Abrindo a área solicitada.",
      navigateTo: command.navigateTo,
    };
  if (command.needs === "hora") {
    if (!extra.data?.hora) return failure("Informe a hora para continuar.");
    command = parseCommand(
      `${parsedText.data} às ${extra.data.hora}`,
      new Date(),
      ctx.timezone,
      candidates,
    );
  }
  const chosenId = option?.success ? option.data : undefined;
  if (
    chosenId &&
    !command.candidates?.some((candidate) => candidate.id === chosenId)
  )
    return failure(
      "A opção escolhida não está mais disponível. Interprete o comando novamente.",
    );
  if (chosenId && command.intent !== "complete" && command.intent !== "habit")
    return failure("Esta opção não se aplica ao comando.");
  if (
    (command.intent === "complete" || command.intent === "habit") &&
    command.needs === "escolha"
  ) {
    const ranked = rankMatches(command.title ?? "", candidates);
    const valid = ranked.some((candidate) => candidate.id === chosenId);
    if (!chosenId || !valid)
      return failure("Escolha uma opção válida para continuar.");
  }
  const now = new Date();
  const today = dateInTimezone(now, ctx.timezone);
  const title = command.title ?? "";
  try {
    if (command.intent === "task" || command.intent === "capture") {
      const result = await createTask(
        { ok: false },
        form({
          title,
          dueDate: command.date ?? "",
          dueTime: command.time ?? "",
          quadrant:
            command.intent === "capture" ? "" : (command.quadrant ?? ""),
        }),
      );
      return result.ok
        ? success("Tarefa criada.")
        : failure(result.formError ?? "Não foi possível criar a tarefa.");
    }
    if (command.intent === "complete") {
      const id = chosenId ?? command.candidates?.[0]?.id;
      if (!id) return failure("Não encontrei uma tarefa correspondente.");
      const result = await setTaskDone(
        { ok: false },
        form({ id, status: "done" }),
      );
      return result.ok
        ? success("Tarefa concluída.")
        : failure(result.formError ?? "Não foi possível concluir a tarefa.");
    }
    if (command.intent === "reminder") {
      if (!command.date || !command.time)
        return failure("Informe a data e a hora do lembrete.");
      const result = await createReminder(
        { ok: false },
        form({
          title,
          date: command.date,
          time: command.time,
          repeat: command.repeat ?? "none",
        }),
      );
      return result.ok
        ? success("Lembrete criado.")
        : failure(result.formError ?? "Não foi possível criar o lembrete.");
    }
    if (command.intent === "event") {
      if (!command.date || !command.time)
        return failure("Informe a data e a hora do compromisso.");
      const [y, m, d] = command.date.split("-").map(Number);
      const end = new Date(Date.UTC(y, m - 1, d));
      end.setUTCHours(
        Number(command.time.slice(0, 2)) + 1,
        Number(command.time.slice(3)),
        0,
        0,
      );
      const endDate = `${end.getUTCFullYear()}-${String(end.getUTCMonth() + 1).padStart(2, "0")}-${String(end.getUTCDate()).padStart(2, "0")}`;
      const endTime = `${String(end.getUTCHours()).padStart(2, "0")}:${String(end.getUTCMinutes()).padStart(2, "0")}`;
      const result = await createEvent(
        { ok: false },
        form({
          title,
          description: "",
          location: "",
          category: command.category ?? "outro",
          allDay: "false",
          startDate: command.date,
          startTime: command.time,
          endDate,
          endTime,
          recurrence: "none",
          recurrenceUntil: "",
        }),
      );
      return result.ok
        ? success("Compromisso agendado.")
        : failure(
            result.formError ?? "Não foi possível agendar o compromisso.",
          );
    }
    if (command.intent === "habit") {
      const id = chosenId ?? command.candidates?.[0]?.id;
      if (!id) return failure("Não encontrei um hábito correspondente.");
      const result = await setHabitCheckin(
        { ok: false },
        form({ habitId: id, day: today, feito: "true" }),
      );
      return result.ok
        ? success("Hábito marcado como feito.")
        : failure(result.formError ?? "Não foi possível marcar o hábito.");
    }
    if (command.intent === "selfcare") {
      if (!command.kind || !Number.isFinite(command.amount))
        return failure("Não consegui interpretar a quantidade.");
      const result = await saveSelfcare(
        { ok: false },
        form({
          day: today,
          kind: command.kind,
          amount: String(command.amount),
          quality: "",
          notes: "",
        }),
      );
      return result.ok
        ? success("Registro de autocuidado salvo.")
        : failure(result.formError ?? "Não foi possível salvar o registro.");
    }
    if (command.intent === "diary") {
      const { data: current, error } = await ctx.supabase
        .from("diary_entries")
        .select("content,mood")
        .eq("user_id", ctx.user.id)
        .eq("day", today)
        .maybeSingle();
      if (error) return failure("Não foi possível ler a entrada do diário.");
      const content = current?.content ? `${current.content}\n${title}` : title;
      if (Array.from(content).length > 10000)
        return failure(
          "A entrada ultrapassaria o limite de 10.000 caracteres.",
        );
      const result = await saveEntry(
        { ok: false },
        form({
          day: today,
          content,
          mood: current?.mood == null ? "" : String(current.mood),
        }),
      );
      return result.ok
        ? success("Texto adicionado ao diário.")
        : failure(result.formError ?? "Não foi possível salvar o diário.");
    }
    return failure(
      "Não entendi o comando. Digite outro ou consulte os exemplos.",
    );
  } catch {
    return failure("Não foi possível executar o comando. Tente novamente.");
  }
}

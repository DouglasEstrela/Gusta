import { selfcareKind } from "../autocuidado/kinds";

export type DaySummaryData = {
  completedTasks: Array<{ title: string }>;
  pendingDueTasks: Array<{ title: string }>;
  events: Array<{ title: string }>;
  habits: Array<{ title: string; checked: boolean }>;
  selfcare: Array<{ kind: string; amount: number | null }>;
  completedMilestones: Array<{ title: string }>;
  completedGoals: Array<{ title: string }>;
};

export type DaySummarySection = {
  key: string;
  title: string;
  href: string;
  sentence: string;
  items: string[];
};

function quantity(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function formattedAmount(value: number) {
  return new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(
    value,
  );
}

export function buildDaySummary(data: DaySummaryData) {
  const sections: DaySummarySection[] = [];
  const completed = data.completedTasks.length;
  if (completed) {
    sections.push({
      key: "tarefas-concluidas",
      title: "Tarefas concluídas",
      href: "/tarefas?status=concluidas",
      sentence: `Você concluiu ${quantity(completed, "tarefa", "tarefas")}.`,
      items: data.completedTasks.map((task) => task.title),
    });
  }

  const pending = data.pendingDueTasks.length;
  if (pending) {
    sections.push({
      key: "tarefas-em-aberto",
      title: "Tarefas com prazo hoje em aberto",
      href: "/tarefas?prazo=hoje",
      sentence: `${pending === 1 ? "Ficou" : "Ficaram"} ${quantity(pending, "tarefa", "tarefas")} com prazo hoje em aberto.`,
      items: data.pendingDueTasks.map((task) => task.title),
    });
  }

  const events = data.events.length;
  if (events) {
    sections.push({
      key: "compromissos",
      title: "Compromissos",
      href: "/agenda",
      sentence: `Você teve ${quantity(events, "compromisso", "compromissos")}.`,
      items: data.events.map((event) => event.title),
    });
  }

  const doneHabits = data.habits.filter((habit) => habit.checked).length;
  if (data.habits.length) {
    sections.push({
      key: "habitos",
      title: "Hábitos aplicáveis",
      href: "/habitos",
      sentence: `Cumpriu ${doneHabits} de ${data.habits.length} ${data.habits.length === 1 ? "hábito" : "hábitos"}.`,
      items: data.habits.map(
        (habit) =>
          `${habit.title} — ${habit.checked ? "feito" : "sem marcação"}`,
      ),
    });
  }

  if (data.selfcare.length) {
    const items = data.selfcare.map((entry) => {
      const kind = selfcareKind(entry.kind);
      if (!kind) return entry.kind;
      if (entry.amount === null) return kind.name.toLocaleLowerCase("pt-BR");
      const unit =
        entry.kind === "sono"
          ? "h"
          : entry.kind === "alimentacao"
            ? "refeições"
            : "min";
      return `${kind.name.toLocaleLowerCase("pt-BR")} (${formattedAmount(entry.amount)} ${unit})`;
    });
    sections.push({
      key: "autocuidado",
      title: "Registros de autocuidado",
      href: "/autocuidado",
      sentence: `Registrou ${items.join(", ").replace(/, ([^,]*)$/, " e $1")}.`,
      items,
    });
  }

  const milestones = data.completedMilestones.length;
  if (milestones) {
    sections.push({
      key: "marcos",
      title: "Marcos de metas concluídos",
      href: "/metas",
      sentence: `Concluiu ${quantity(milestones, "marco", "marcos")} de meta.`,
      items: data.completedMilestones.map((milestone) => milestone.title),
    });
  }

  const goals = data.completedGoals.length;
  if (goals) {
    sections.push({
      key: "metas",
      title: "Metas concluídas",
      href: "/metas?status=concluidas",
      sentence: `Concluiu ${quantity(goals, "meta", "metas")}.`,
      items: data.completedGoals.map((goal) => goal.title),
    });
  }

  // Ponto de extensão: uma versão futura pode substituir este resumo por IA.
  return {
    sections,
    sentences: sections.length
      ? sections.map((section) => section.sentence)
      : ["Sem atividades registradas neste dia."],
  };
}

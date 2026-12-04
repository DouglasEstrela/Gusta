import { describe, expect, it } from "vitest";
import { buildDaySummary, type DaySummaryData } from "./summary";

function emptyData(): DaySummaryData {
  return {
    completedTasks: [],
    pendingDueTasks: [],
    events: [],
    habits: [],
    selfcare: [],
    completedMilestones: [],
    completedGoals: [],
  };
}

describe("resumo descritivo do dia", () => {
  it("usa plurais corretos e omite categorias zeradas", () => {
    const summary = buildDaySummary({
      ...emptyData(),
      completedTasks: [{ title: "Ler" }, { title: "Estudar" }],
      pendingDueTasks: [
        { title: "Enviar trabalho" },
        { title: "Revisar texto" },
      ],
      events: [{ title: "Aula" }, { title: "Consulta" }],
      habits: [
        { title: "Caminhar", checked: true },
        { title: "Ler", checked: false },
      ],
      completedMilestones: [{ title: "Capítulo" }],
    });
    expect(summary.sentences).toEqual([
      "Você concluiu 2 tarefas.",
      "Ficaram 2 tarefas com prazo hoje em aberto.",
      "Você teve 2 compromissos.",
      "Cumpriu 1 de 2 hábitos.",
      "Concluiu 1 marco de meta.",
    ]);
    expect(summary.sections.map((section) => section.key)).toEqual([
      "tarefas-concluidas",
      "tarefas-em-aberto",
      "compromissos",
      "habitos",
      "marcos",
    ]);
  });

  it("descreve os registros de autocuidado sem interpretá-los", () => {
    const summary = buildDaySummary({
      ...emptyData(),
      selfcare: [
        { kind: "sono", amount: 7.5 },
        { kind: "exercicio", amount: 40 },
      ],
    });
    expect(summary.sentences).toEqual([
      "Registrou sono (7,5 h) e exercício (40 min).",
    ]);
  });

  it("retorna a frase de dia vazio", () => {
    expect(buildDaySummary(emptyData())).toEqual({
      sections: [],
      sentences: ["Sem atividades registradas neste dia."],
    });
  });
});

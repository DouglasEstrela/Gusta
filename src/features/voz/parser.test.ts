import { describe, expect, it } from "vitest";
import { voiceCommands } from "./commands";
import { rankMatches } from "./match";
import { parseCommand } from "./parser";

describe("catálogo de comandos e ranking", () => {
  it.each(
    voiceCommands.flatMap((command) =>
      command.examples.map((example) => [command.id, example] as const),
    ),
  )("identifica %s: %s", (intent, phrase) => {
    expect(parseCommand(phrase).intent).toBe(intent);
  });
  it("prioriza comandos completos e deixa navegar separado", () => {
    expect(parseCommand("capturar lembrar de comprar caderno").intent).toBe(
      "capture",
    );
    expect(parseCommand("abrir tarefas atrasadas").navigateTo).toBe(
      "/tarefas?prazo=atrasadas",
    );
  });
  it("remove a data do título sem perder o assunto", () => {
    const command = parseCommand("nova tarefa comprar caderno para amanhã");
    expect(command.title).toContain("comprar caderno");
    expect(command.date).toBe("2026-12-05");
  });
  it("preserva acentos no título e entende quantidades decimais", () => {
    expect(
      parseCommand("nova tarefa revisar matemática amanhã").title,
    ).toContain("matemática");
    expect(parseCommand("registrar sono 7,5 horas").amount).toBe(7.5);
    expect(parseCommand("registrar alimentação três refeições").amount).toBe(3);
  });
  it("solicita data para compromisso sem data", () =>
    expect(parseCommand("marcar reunião às 9").intent).toBe("unknown"));
  it("classifica candidatos sem depender de acentos ou ordem", () => {
    expect(
      rankMatches("revisar prova", [
        { id: "1", label: "Prova de matemática revisar" },
      ])[0]?.score,
    ).toBeGreaterThan(0.4);
  });
  it("mantém empate para escolha explícita", () => {
    const ranked = rankMatches("ler", [
      { id: "1", label: "Ler livro" },
      { id: "2", label: "Ler matéria" },
    ]);
    expect(ranked[0]?.score).toBe(ranked[1]?.score);
  });
  it("mostra exemplos para comando desconhecido", () =>
    expect(parseCommand("tocar uma música").intent).toBe("unknown"));
});

import { quadrantName } from "../tarefas/quadrants";
import type { VoiceCommand } from "./parser";
import { voiceCommands } from "./commands";

function dateLabel(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const currentYear = new Date().getFullYear();
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}${year !== currentYear ? `/${year}` : ""}`;
}

export function summarizeCommand(command: VoiceCommand) {
  if (command.intent === "navigate")
    return `Abrir ${command.destination ?? command.navigateTo}?`;
  const title = command.title ? ` '${command.title}'` : "";
  if (command.intent === "task" || command.intent === "capture")
    return `Criar tarefa${title}${command.quadrant ? ` em ${quadrantName(command.quadrant as never)}` : " na Caixa de entrada"}${command.date ? `, com prazo ${dateLabel(command.date)}` : ""}${command.time ? ` às ${command.time}` : ""}?`;
  if (command.intent === "complete") return `Concluir tarefa${title}?`;
  if (command.intent === "reminder")
    return `Criar lembrete${title}${command.date ? ` em ${dateLabel(command.date)}` : ""}${command.time ? ` às ${command.time}` : ""}?`;
  if (command.intent === "event")
    return `Agendar${title}${command.date ? ` em ${dateLabel(command.date)}` : ""}${command.time ? ` às ${command.time}` : ""}?`;
  if (command.intent === "habit") return `Marcar hábito${title} como feito?`;
  if (command.intent === "selfcare")
    return `Registrar ${command.kind}: ${command.amount}?`;
  if (command.intent === "diary") return `Adicionar ao diário:${title}?`;
  if (command.message) return command.message;
  return `Não entendi o comando. Exemplos: ${voiceCommands
    .slice(0, 4)
    .map((item) => item.examples[0])
    .join("; ")}.`;
}

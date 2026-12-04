import { parseDateTime } from "./datetime";
import { voiceCommands, type VoiceIntent } from "./commands";
import { normalize } from "./normalize";
import { parseNumber } from "./numbers";
import { dateKeyFromInstant } from "../agenda/recurrence";
import type { MatchCandidate } from "./match";

export type VoiceCommand = {
  intent: VoiceIntent;
  title?: string;
  destination?: string;
  navigateTo?: string;
  date?: string;
  time?: string;
  repeat?: "none" | "daily" | "weekly";
  quadrant?: string;
  category?: string;
  amount?: number;
  kind?: string;
  candidates?: MatchCandidate[];
  needs?: "hora" | "escolha" | null;
  message?: string;
};
const destinations: Record<string, string> = {
  inicio: "/",
  home: "/",
  matriz: "/matriz",
  tarefas: "/tarefas",
  "caixa de entrada": "/caixa-de-entrada",
  agenda: "/agenda",
  calendario: "/agenda",
  metas: "/metas",
  habitos: "/habitos",
  autocuidado: "/autocuidado",
  diario: "/diario",
  carga: "/carga",
  "carga de atividades": "/carga",
  recompensas: "/recompensas",
  xp: "/recompensas",
  loja: "/loja",
  perfil: "/perfil",
  alarmes: "/alarmes",
  lembretes: "/alarmes",
  configuracoes: "/configuracoes",
};
function originalSuffix(text: string, normalizedPrefix: string) {
  const targetPrefix = normalizedPrefix.trim();
  for (let index = 0; index <= text.length; index += 1)
    if (normalize(text.slice(0, index)) === targetPrefix)
      return text.slice(index).trim();
  return text;
}
export function parseCommand(
  text: string,
  now = new Date(),
  timezone = "America/Sao_Paulo",
  candidates: MatchCandidate[] = [],
): VoiceCommand {
  const s = normalize(text);
  const navQuery = s.match(/^(?:abrir|ir para|mostrar|ver) (.+)$/)?.[1];
  if (navQuery) {
    if (navQuery === "tarefas atrasadas")
      return {
        intent: "navigate",
        destination: navQuery,
        navigateTo: "/tarefas?prazo=atrasadas",
      };
    const route = destinations[navQuery];
    if (route)
      return { intent: "navigate", destination: navQuery, navigateTo: route };
  }
  if (/^(?:o que tenho hoje|minhas tarefas de hoje)$/.test(s))
    return { intent: "navigate", navigateTo: "/tarefas?prazo=hoje" };
  if (/^tarefas atrasadas$/.test(s))
    return { intent: "navigate", navigateTo: "/tarefas?prazo=atrasadas" };
  if (s === "minha carga") return { intent: "navigate", navigateTo: "/carga" };
  const complete = s.match(/^(?:concluir|terminar|finalizar) tarefa (.+)$/);
  if (complete)
    return {
      intent: "complete",
      title: originalSuffix(text, s.slice(0, s.indexOf(complete[1]))),
      candidates,
    };
  const habit = s.match(
    /^(?:marcar habito|habito) (.+?) (?:feito|concluido|cumprido)$/,
  );
  if (habit) return { intent: "habit", title: habit[1], candidates };
  const selfcare = s.match(
    /^(?:registrar|anotar) (sono|descanso|alimentacao|exercicio) (.+)$/,
  );
  if (selfcare) {
    const kindMap: Record<string, string> = {
      sono: "sono",
      descanso: "descanso",
      alimentacao: "alimentacao",
      exercicio: "exercicio",
    };
    const prefix =
      s.match(
        /^(?:registrar|anotar) (?:sono|descanso|alimentacao|exercicio) /,
      )?.[0] ?? "";
    const raw = originalSuffix(text, prefix);
    const qty = raw
      .replace(
        /\s+(?:horas?|minutos?|refeiç(?:ão|ões)|refeic(?:ao|oes))$/iu,
        "",
      )
      .trim();
    const amount = /^uma hora$/i.test(raw)
      ? selfcare[1] === "sono"
        ? 1
        : 60
      : (parseNumber(qty) ?? Number(qty));
    return {
      intent: "selfcare",
      kind: kindMap[selfcare[1]],
      amount,
      title: selfcare[2],
    };
  }
  const diary = s.match(
    /^(?:adicionar ao diario|escrever no diario|anotar no diario) (.+)$/,
  );
  if (diary)
    return {
      intent: "diary",
      title: originalSuffix(text, s.slice(0, s.length - diary[1].length)),
    };
  const capture = s.match(
    /^(?:capturar|anotar|lembrar na caixa de entrada) (.+)$/,
  );
  if (capture) {
    const prefix = s.slice(0, s.length - capture[1].length);
    const body = originalSuffix(text, prefix);
    const dt = parseDateTime(body, now, timezone);
    return {
      intent: "capture",
      title: dt.textoRestante.replace(/\b(?:para|em|no|na|as)$/, ""),
      date:
        dt.data ?? (dt.hora ? dateKeyFromInstant(now, timezone) : undefined),
      time: dt.hora,
    };
  }
  const reminder = s.match(
    /^(?:lembrar|me lembre|criar lembrete|alarme)(?: de| para)? (.+)$/,
  );
  if (reminder) {
    const prefix = s.slice(0, s.length - reminder[1].length);
    const body = originalSuffix(text, prefix);
    const repeat = /\b(?:todo dia|todos os dias)\b/.test(reminder[1])
      ? "daily"
      : /\btoda semana\b/.test(reminder[1])
        ? "weekly"
        : "none";
    const dt = parseDateTime(body, now, timezone);
    const date = dt.data ?? dateKeyFromInstant(now, timezone);
    return {
      intent: "reminder",
      title: dt.textoRestante.replace(
        /\b(?:todo dia|todos os dias|toda semana|para|em|no|na|as)$/i,
        "",
      ),
      date,
      time: dt.hora,
      repeat,
      needs: !dt.hora ? "hora" : null,
    };
  }
  const event = s.match(/^(?:marcar|agendar|novo compromisso) (.+)$/);
  if (event) {
    const prefix = s.slice(0, s.length - event[1].length);
    const body = originalSuffix(text, prefix);
    const dt = parseDateTime(body, now, timezone);
    if (!dt.data)
      return {
        intent: "unknown",
        message: "Inclua uma data para agendar o compromisso.",
      };
    const title = dt.textoRestante.replace(/\b(?:para|em|no|na|as)$/i, "");
    const normalizedTitle = normalize(title);
    return {
      intent: "event",
      title,
      date: dt.data,
      time: dt.hora,
      category: /\baula\b/.test(normalizedTitle)
        ? "aula"
        : /\bprova\b/.test(normalizedTitle)
          ? "prova"
          : "outro",
      needs: !dt.hora ? "hora" : null,
    };
  }
  const task = s.match(/^(?:nova tarefa|adicionar tarefa|criar tarefa) (.+)$/);
  if (task) {
    const prefix = s.slice(0, s.length - task[1].length);
    let body = originalSuffix(text, prefix),
      quadrant: string | undefined;
    const q = normalize(body).match(
      /\b(?:em|no quadrante) (fazer agora|planejar|delegar|eliminar)\b/,
    );
    if (q) {
      quadrant = q[1].replace(" ", "_");
      body = body.replace(new RegExp(q[0], "i"), " ");
    }
    const dt = parseDateTime(body, now, timezone);
    return {
      intent: "task",
      title: dt.textoRestante.replace(/\b(?:para|em|no|na|as)$/, ""),
      date:
        dt.data ?? (dt.hora ? dateKeyFromInstant(now, timezone) : undefined),
      time: dt.hora,
      quadrant,
    };
  }
  return {
    intent: "unknown",
    message: voiceCommands
      .slice(0, 5)
      .map((c) => c.examples[0])
      .join(" · "),
  };
}

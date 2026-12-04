export const voiceCommands = [
  {
    id: "navigate",
    description: "Abrir uma área do GUSTA",
    examples: [
      "abrir início",
      "ir para tarefas",
      "mostrar matriz",
      "ver loja",
      "abrir perfil",
      "o que tenho hoje",
    ],
  },
  {
    id: "task",
    description: "Criar uma tarefa",
    examples: [
      "nova tarefa comprar caderno",
      "adicionar tarefa estudar em planejar",
      "criar tarefa pagar conta amanhã",
      "nova tarefa fazer resumo em fazer agora",
      "adicionar tarefa ligar para Ana",
      "criar tarefa revisar matéria em delegar",
    ],
  },
  {
    id: "capture",
    description: "Capturar na caixa de entrada",
    examples: [
      "capturar comprar caderno",
      "anotar ligar para Ana",
      "lembrar na caixa de entrada pagar conta",
      "capturar estudar amanhã",
      "anotar ideia do projeto",
      "lembrar na caixa de entrada enviar email",
    ],
  },
  {
    id: "complete",
    description: "Concluir uma tarefa",
    examples: [
      "concluir tarefa comprar caderno",
      "terminar tarefa estudar",
      "finalizar tarefa pagar conta",
      "concluir tarefa revisar matéria",
      "terminar tarefa ligar para Ana",
      "finalizar tarefa preparar aula",
    ],
  },
  {
    id: "reminder",
    description: "Criar um lembrete ou alarme",
    examples: [
      "me lembre de estudar amanhã às 8",
      "lembrar de pagar conta às 14h",
      "criar lembrete tomar remédio amanhã às 9",
      "alarme para reunião às 10",
      "me lembre de ligar para Ana daqui a 30 minutos",
      "lembrar de revisar toda semana às 8",
    ],
  },
  {
    id: "event",
    description: "Agendar um compromisso",
    examples: [
      "marcar aula amanhã às 8",
      "agendar prova dia 15 às 14h",
      "novo compromisso consulta sexta às 10",
      "marcar reunião 15/12 às 9",
      "agendar estudo depois de amanhã às 18",
      "novo compromisso aula de matemática na segunda às 7",
    ],
  },
  {
    id: "habit",
    description: "Marcar um hábito como feito",
    examples: [
      "marcar hábito leitura feito",
      "hábito meditar concluído",
      "marcar hábito exercício cumprido",
      "hábito beber água feito",
      "marcar hábito estudar concluído",
      "hábito caminhar cumprido",
    ],
  },
  {
    id: "selfcare",
    description: "Registrar autocuidado de hoje",
    examples: [
      "registrar sono 7 horas",
      "anotar descanso 30 minutos",
      "registrar alimentação 3 refeições",
      "anotar exercício uma hora",
      "registrar sono sete horas",
      "anotar exercício 45 minutos",
    ],
  },
  {
    id: "diary",
    description: "Adicionar texto ao diário de hoje",
    examples: [
      "adicionar ao diário hoje foi um dia bom",
      "escrever no diário estudei bastante",
      "anotar no diário fiquei feliz",
      "adicionar ao diário consegui terminar a tarefa",
      "escrever no diário tive uma aula interessante",
      "anotar no diário preciso descansar",
    ],
  },
] as const;

export type VoiceIntent = (typeof voiceCommands)[number]["id"] | "unknown";

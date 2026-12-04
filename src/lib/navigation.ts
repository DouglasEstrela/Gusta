export type NavigationItem = {
  label: string;
  href: `/${string}` | "/";
};

export type NavigationGroup = {
  label: string;
  items: NavigationItem[];
};

export const navigation: NavigationGroup[] = [
  { label: "Visão geral", items: [{ label: "Início", href: "/" }] },
  {
    label: "Organização",
    items: [
      { label: "Matriz", href: "/matriz" },
      { label: "Tarefas", href: "/tarefas" },
      { label: "Caixa de entrada", href: "/caixa-de-entrada" },
    ],
  },
  {
    label: "Planejamento",
    items: [
      { label: "Agenda", href: "/agenda" },
      { label: "Metas", href: "/metas" },
      { label: "Alarmes", href: "/alarmes" },
    ],
  },
  {
    label: "Rotina",
    items: [
      { label: "Hábitos", href: "/habitos" },
      { label: "Autocuidado", href: "/autocuidado" },
      { label: "Carga de atividades", href: "/carga" },
    ],
  },
  { label: "Reflexão", items: [{ label: "Diário", href: "/diario" }] },
  {
    label: "Evolução",
    items: [
      { label: "Recompensas", href: "/recompensas" },
      { label: "Loja", href: "/loja" },
      { label: "Perfil", href: "/perfil" },
    ],
  },
  {
    label: "Conta",
    items: [{ label: "Configurações", href: "/configuracoes" }],
  },
];

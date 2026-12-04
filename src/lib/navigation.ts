export type NavigationIcon =
  | "home"
  | "organization"
  | "planning"
  | "routine"
  | "reflection-evolution"
  | "account";

export type NavigationItem = {
  label: string;
  href: `/${string}` | "/";
};

export type NavigationGroup = {
  id: string;
  label: string;
  icon: NavigationIcon;
  items: NavigationItem[];
};

export const navigation: NavigationGroup[] = [
  {
    id: "overview",
    label: "Visão geral",
    icon: "home",
    items: [{ label: "Início", href: "/" }],
  },
  {
    id: "organization",
    label: "Organização",
    icon: "organization",
    items: [
      { label: "Matriz", href: "/matriz" },
      { label: "Tarefas", href: "/tarefas" },
      { label: "Caixa de entrada", href: "/caixa-de-entrada" },
    ],
  },
  {
    id: "planning",
    label: "Planejamento",
    icon: "planning",
    items: [
      { label: "Agenda", href: "/agenda" },
      { label: "Metas", href: "/metas" },
      { label: "Alarmes", href: "/alarmes" },
    ],
  },
  {
    id: "routine",
    label: "Rotina",
    icon: "routine",
    items: [
      { label: "Hábitos", href: "/habitos" },
      { label: "Autocuidado", href: "/autocuidado" },
      { label: "Carga de atividades", href: "/carga" },
    ],
  },
  {
    id: "reflection-evolution",
    label: "Reflexão e Evolução",
    icon: "reflection-evolution",
    items: [
      { label: "Diário", href: "/diario" },
      { label: "Recompensas", href: "/recompensas" },
      { label: "Loja", href: "/loja" },
    ],
  },
  {
    id: "account",
    label: "Conta",
    icon: "account",
    items: [
      { label: "Perfil", href: "/perfil" },
      { label: "Configurações", href: "/configuracoes" },
    ],
  },
];

export const homeNavigation = navigation[0].items[0];
export const bottomNavigation = navigation.slice(1, -1);
export const accountNavigation = navigation[navigation.length - 1].items;

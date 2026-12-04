export const eventCategories = [
  { key: "aula", name: "Aula" },
  { key: "prova", name: "Prova" },
  { key: "trabalho", name: "Trabalho" },
  { key: "pessoal", name: "Pessoal" },
  { key: "outro", name: "Outro" },
] as const;

export type EventCategory = (typeof eventCategories)[number]["key"];

export function eventCategoryName(category: string) {
  return eventCategories.find((item) => item.key === category)?.name ?? "Outro";
}

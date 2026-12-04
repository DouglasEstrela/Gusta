export const selfcareKinds = [
  {
    key: "sono",
    name: "Sono",
    unit: "horas",
    min: 0,
    max: 24,
    step: 0.5,
    fieldLabel: "Horas de sono",
  },
  {
    key: "descanso",
    name: "Descanso",
    unit: "minutos",
    min: 0,
    max: 720,
    step: 1,
    fieldLabel: "Minutos de descanso",
  },
  {
    key: "alimentacao",
    name: "Alimentação",
    unit: "refeições",
    min: 0,
    max: 10,
    step: 1,
    fieldLabel: "Refeições",
  },
  {
    key: "exercicio",
    name: "Exercício",
    unit: "minutos",
    min: 0,
    max: 600,
    step: 1,
    fieldLabel: "Minutos de exercício",
  },
] as const;

export type SelfcareKind = (typeof selfcareKinds)[number]["key"];
export type SelfcareKindOption = (typeof selfcareKinds)[number];
export const qualityLabels = [
  { value: 1, label: "Muito ruim" },
  { value: 2, label: "Ruim" },
  { value: 3, label: "Regular" },
  { value: 4, label: "Bom" },
  { value: 5, label: "Muito bom" },
] as const;

export function selfcareKind(key: string) {
  return selfcareKinds.find((kind) => kind.key === key);
}

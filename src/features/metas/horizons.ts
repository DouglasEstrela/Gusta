export const horizons = [
  { key: "curto", name: "Curto prazo", hint: "Até 3 meses" },
  { key: "medio", name: "Médio prazo", hint: "De 3 a 12 meses" },
  { key: "longo", name: "Longo prazo", hint: "Mais de 12 meses" },
] as const;

export type Horizon = (typeof horizons)[number]["key"];

export function horizonName(key: string) {
  return horizons.find((horizon) => horizon.key === key)?.name ?? "Horizonte";
}

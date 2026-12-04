export const quadrants = [
  {
    key: "fazer_agora",
    name: "Fazer agora",
    description: "Importante e urgente",
  },
  {
    key: "planejar",
    name: "Planejar",
    description: "Importante, não urgente",
  },
  {
    key: "delegar",
    name: "Delegar",
    description: "Urgente, não importante",
  },
  {
    key: "eliminar",
    name: "Eliminar",
    description: "Nem urgente nem importante",
  },
] as const;

export type Quadrant = (typeof quadrants)[number]["key"];

export function quadrantName(key: Quadrant | null) {
  return (
    quadrants.find((quadrant) => quadrant.key === key)?.name ??
    "Caixa de entrada"
  );
}

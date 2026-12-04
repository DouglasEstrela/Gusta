export const shopCategories = [
  { key: "avatar", singular: "Avatar", plural: "Avatares" },
  { key: "moldura", singular: "Moldura", plural: "Molduras" },
  { key: "titulo", singular: "Título", plural: "Títulos" },
] as const;

export type ShopCategory = (typeof shopCategories)[number]["key"];

export function categoryLabel(category: ShopCategory) {
  return (
    shopCategories.find((item) => item.key === category)?.singular ?? "Item"
  );
}

export function categoryPlural(category: ShopCategory) {
  return (
    shopCategories.find((item) => item.key === category)?.plural ?? "Itens"
  );
}

export function frameClass(asset: string | null | undefined) {
  switch (asset) {
    case "dupla":
    case "tracejada":
    case "destaque":
      return `shop-frame-${asset}`;
    case "simples":
    default:
      return "shop-frame-simples";
  }
}

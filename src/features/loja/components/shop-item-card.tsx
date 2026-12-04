import type { ShopCategory } from "../categories";
import { categoryLabel, frameClass } from "../categories";
import type { ShopCatalogItem } from "../queries";
import { ShopActionForm } from "./shop-action-form";

function formatPrice(price: number) {
  return `${new Intl.NumberFormat("pt-BR").format(price)} ${price === 1 ? "moeda" : "moedas"}`;
}

function Preview({ item }: { item: ShopCatalogItem }) {
  if (item.category === "avatar") {
    return (
      <span
        aria-label={`Prévia do avatar ${item.name}`}
        className="shop-avatar-preview"
      >
        {item.asset}
      </span>
    );
  }
  if (item.category === "moldura") {
    return (
      <span
        aria-label={`Prévia da moldura ${item.name}`}
        className={`shop-frame-preview ${frameClass(item.asset)}`}
        role="img"
      />
    );
  }
  return <span className="shop-title-preview">{item.asset}</span>;
}

function ItemActions({
  item,
  balance,
}: {
  item: ShopCatalogItem;
  balance: number;
}) {
  if (item.equipped) {
    return (
      <ShopActionForm
        category={item.category as ShopCategory}
        kind="unequip"
        label="Remover"
      />
    );
  }
  if (item.owned) {
    return <ShopActionForm itemId={item.id} kind="equip" label="Equipar" />;
  }
  const canAfford = balance >= item.price;
  return (
    <ShopActionForm
      disabled={!canAfford}
      itemId={item.id}
      kind="buy"
      label={
        canAfford
          ? `Comprar por ${formatPrice(item.price)}`
          : "Moedas insuficientes"
      }
    />
  );
}

export function ShopItemCard({
  item,
  balance,
}: {
  item: ShopCatalogItem;
  balance: number;
}) {
  const state = item.equipped ? "Equipado" : item.owned ? "Seu" : "Disponível";

  return (
    <li className="shop-item">
      <div className="shop-item-preview">
        <Preview item={item} />
      </div>
      <div className="shop-item-copy">
        <h3>{item.name}</h3>
        {item.description && <p>{item.description}</p>}
        <p>{categoryLabel(item.category as ShopCategory)}</p>
        <p>{formatPrice(item.price)}</p>
        <p className="shop-item-state">{state}</p>
      </div>
      <ItemActions balance={balance} item={item} />
    </li>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { getShopData, SHOP_HISTORY_PAGE_SIZE } from "@/features/loja/queries";
import { shopCategories, type ShopCategory } from "@/features/loja/categories";
import { shopCategorySchema } from "@/features/loja/schemas";
import { ShopItemCard } from "@/features/loja/components/shop-item-card";

export const metadata: Metadata = { title: "Loja" };

type SearchParams = Promise<{
  categoria?: string | string[];
  pagina?: string | string[];
}>;

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("pt-BR").format(value);
}

function formatPrice(price: number) {
  return `${formatNumber(price)} ${price === 1 ? "moeda" : "moedas"}`;
}

function formatPurchaseDate(date: string, timezone: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date(date));
}

function historyHref(page: number, category: ShopCategory | null) {
  const params = new URLSearchParams({ pagina: String(page) });
  if (category) params.set("categoria", category);
  return `/loja?${params.toString()}`;
}

export default async function LojaPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const categoryValue = shopCategorySchema.safeParse(first(params.categoria));
  const category: ShopCategory | null = categoryValue.success
    ? categoryValue.data
    : null;
  const requestedPage = Number.parseInt(first(params.pagina) ?? "1", 10);
  const page = Number.isSafeInteger(requestedPage)
    ? Math.max(1, requestedPage)
    : 1;
  const data = await getShopData(category, page);
  const visibleCategories = shopCategories.filter(
    (item) => !category || item.key === category,
  );
  const hasPrevious = data.page > 1;
  const hasNext = data.page * SHOP_HISTORY_PAGE_SIZE < data.historyTotal;

  return (
    <div className="shop-page">
      <header className="shop-heading">
        <h1>Loja</h1>
        <p>
          Saldo: {formatNumber(data.balance)}{" "}
          {data.balance === 1 ? "moeda" : "moedas"}
        </p>
      </header>

      <section className="shop-section" aria-labelledby="shop-catalog-title">
        <div className="shop-section-heading">
          <h2 id="shop-catalog-title">Catálogo</h2>
          <form action="/loja" className="shop-category-filter">
            <label htmlFor="shop-category">Categoria</label>
            <select
              defaultValue={category ?? ""}
              id="shop-category"
              name="categoria"
            >
              <option value="">Todas</option>
              {shopCategories.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.plural}
                </option>
              ))}
            </select>
            <button type="submit">Filtrar</button>
          </form>
        </div>
        {visibleCategories.map((group) => {
          const items = data.catalog.filter(
            (item) => item.category === group.key,
          );
          return (
            <section
              aria-labelledby={`shop-category-${group.key}`}
              className="shop-category"
              key={group.key}
            >
              <h3 id={`shop-category-${group.key}`}>{group.plural}</h3>
              {items.length > 0 ? (
                <ul className="shop-item-list">
                  {items.map((item) => (
                    <ShopItemCard
                      balance={data.balance}
                      item={item}
                      key={item.id}
                    />
                  ))}
                </ul>
              ) : (
                <p>Nenhum item disponível nesta categoria.</p>
              )}
            </section>
          );
        })}
      </section>

      <section className="shop-section" aria-labelledby="shop-inventory-title">
        <h2 id="shop-inventory-title">Meu inventário</h2>
        {data.inventory.length === 0 ? (
          <p>Você ainda não possui itens.</p>
        ) : (
          shopCategories.map((group) => {
            const items = data.inventory.filter(
              (item) => item.category === group.key,
            );
            if (items.length === 0) return null;
            return (
              <section
                aria-labelledby={`inventory-category-${group.key}`}
                className="shop-category"
                key={group.key}
              >
                <h3 id={`inventory-category-${group.key}`}>{group.plural}</h3>
                <ul className="shop-item-list">
                  {items.map((item) => (
                    <ShopItemCard
                      balance={data.balance}
                      item={item}
                      key={item.id}
                    />
                  ))}
                </ul>
              </section>
            );
          })
        )}
        <p>
          <Link href="/loja">Voltar ao catálogo</Link>
        </p>
      </section>

      <section className="shop-section" aria-labelledby="shop-history-title">
        <h2 id="shop-history-title">Histórico de compras</h2>
        {data.history.length === 0 ? (
          <p>Nenhuma compra ainda.</p>
        ) : (
          <>
            <ul className="shop-history-list">
              {data.history.map((purchase) => (
                <li className="shop-history-item" key={purchase.id}>
                  <time dateTime={purchase.purchased_at}>
                    {formatPurchaseDate(purchase.purchased_at, data.timezone)}
                  </time>
                  <span>{purchase.item?.name ?? "Item indisponível"}</span>
                  <span>{formatPrice(purchase.price_paid)}</span>
                </li>
              ))}
            </ul>
            <nav
              aria-label="Paginação do histórico"
              className="shop-pagination"
            >
              {hasPrevious ? (
                <Link href={historyHref(data.page - 1, category)}>
                  Anterior
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              <span>Página {formatNumber(data.page)}</span>
              {hasNext ? (
                <Link href={historyHref(data.page + 1, category)}>Próxima</Link>
              ) : (
                <span aria-hidden="true" />
              )}
            </nav>
          </>
        )}
      </section>
    </div>
  );
}

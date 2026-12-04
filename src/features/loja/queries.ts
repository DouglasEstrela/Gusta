import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import type { ShopCategory } from "./categories";
import { shopCategorySchema } from "./schemas";

export type ShopItem = Omit<Tables<"shop_items">, "category"> & {
  category: ShopCategory;
};
export type ShopCatalogItem = ShopItem & {
  owned: boolean;
  equipped: boolean;
};
export type ShopHistoryItem = Pick<
  Tables<"user_items">,
  "id" | "item_id" | "price_paid" | "purchased_at"
> & { item: ShopItem | null };
export type EquippedIdentity = {
  avatar: Pick<ShopItem, "name" | "category" | "asset"> | null;
  frame: Pick<ShopItem, "name" | "category" | "asset"> | null;
  title: Pick<ShopItem, "name" | "category" | "asset"> | null;
};

export const SHOP_HISTORY_PAGE_SIZE = 20;

function shopQueryError() {
  return new Error("Não foi possível carregar a loja.");
}

function pageNumber(page: number) {
  return Number.isSafeInteger(page) ? Math.min(100_000, Math.max(1, page)) : 1;
}

function validTimezone(timezone: string | null | undefined) {
  if (!timezone) return "America/Sao_Paulo";
  try {
    new Intl.DateTimeFormat("pt-BR", { timeZone: timezone });
    return timezone;
  } catch {
    return "America/Sao_Paulo";
  }
}

export async function getShopData(
  category: ShopCategory | null,
  requestedPage = 1,
) {
  const page = pageNumber(requestedPage);
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) throw shopQueryError();

  if (!user) {
    return {
      balance: 0,
      catalog: [] as ShopCatalogItem[],
      inventory: [] as ShopCatalogItem[],
      history: [] as ShopHistoryItem[],
      historyTotal: 0,
      page,
      pageSize: SHOP_HISTORY_PAGE_SIZE,
      timezone: "America/Sao_Paulo",
    };
  }

  const start = (page - 1) * SHOP_HISTORY_PAGE_SIZE;
  const [
    itemsResult,
    ownedResult,
    equippedResult,
    rewardsResult,
    historyResult,
    profileResult,
  ] = await Promise.all([
    supabase
      .from("shop_items")
      .select("*")
      .order("category")
      .order("sort_order")
      .order("name"),
    supabase.from("user_items").select("item_id").eq("user_id", user.id),
    supabase
      .from("user_equipped")
      .select("avatar_item_id, frame_item_id, title_item_id")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("user_rewards")
      .select("coins")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("user_items")
      .select("id, item_id, price_paid, purchased_at", { count: "exact" })
      .eq("user_id", user.id)
      .order("purchased_at", { ascending: false })
      .range(start, start + SHOP_HISTORY_PAGE_SIZE - 1),
    supabase
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  if (
    itemsResult.error ||
    ownedResult.error ||
    equippedResult.error ||
    rewardsResult.error ||
    historyResult.error ||
    profileResult.error
  ) {
    throw shopQueryError();
  }

  const items = (itemsResult.data ?? []).map((item) => ({
    ...item,
    category: shopCategorySchema.parse(item.category),
  }));
  const ownedIds = new Set(
    (ownedResult.data ?? []).map((entry) => entry.item_id),
  );
  const equippedIds = new Set(
    [
      equippedResult.data?.avatar_item_id,
      equippedResult.data?.frame_item_id,
      equippedResult.data?.title_item_id,
    ].filter((id): id is string => Boolean(id)),
  );
  const itemById = new Map(items.map((item) => [item.id, item]));
  const toCatalogItem = (item: ShopItem): ShopCatalogItem => ({
    ...item,
    owned: ownedIds.has(item.id),
    equipped: equippedIds.has(item.id),
  });

  return {
    balance: rewardsResult.data?.coins ?? 0,
    catalog: items
      .filter(
        (item) => item.is_active && (!category || item.category === category),
      )
      .map(toCatalogItem),
    inventory: items.filter((item) => ownedIds.has(item.id)).map(toCatalogItem),
    history: (historyResult.data ?? []).map((entry) => ({
      ...entry,
      item: itemById.get(entry.item_id) ?? null,
    })),
    historyTotal: historyResult.count ?? 0,
    page,
    pageSize: SHOP_HISTORY_PAGE_SIZE,
    timezone: validTimezone(profileResult.data?.timezone),
  };
}

export async function getEquippedIdentity(): Promise<EquippedIdentity> {
  const emptyIdentity: EquippedIdentity = {
    avatar: null,
    frame: null,
    title: null,
  };
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) throw shopQueryError();
  if (!user) return emptyIdentity;

  const { data: equipped, error: equippedError } = await supabase
    .from("user_equipped")
    .select("avatar_item_id, frame_item_id, title_item_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (equippedError) throw shopQueryError();
  if (!equipped) return emptyIdentity;

  const avatarId = equipped.avatar_item_id;
  const frameId = equipped.frame_item_id;
  const titleId = equipped.title_item_id;
  const itemIds = [avatarId, frameId, titleId].filter((id): id is string =>
    Boolean(id),
  );
  if (itemIds.length === 0) return emptyIdentity;

  const { data: items, error: itemsError } = await supabase
    .from("shop_items")
    .select("id, name, category, asset")
    .in("id", itemIds);
  if (itemsError) throw shopQueryError();
  const itemById = new Map(
    (items ?? []).map((item) => [
      item.id,
      { ...item, category: shopCategorySchema.parse(item.category) },
    ]),
  );

  return {
    avatar: avatarId ? (itemById.get(avatarId) ?? null) : null,
    frame: frameId ? (itemById.get(frameId) ?? null) : null,
    title: titleId ? (itemById.get(titleId) ?? null) : null,
  };
}

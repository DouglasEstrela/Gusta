"use server";

import { revalidatePath } from "next/cache";
import { shopCategorySchema, shopItemIdSchema } from "./schemas";
import { mapShopResponse, shopErrorMessage } from "./messages";
import type { ShopActionResult } from "./messages";
import { createClient } from "@/lib/supabase/server";

function revalidateShop() {
  revalidatePath("/loja");
  revalidatePath("/");
  revalidatePath("/(app)", "layout");
}

async function callRpc(
  action: "buy" | "equip" | "unequip",
  call: () => PromiseLike<{ data: string | null; error: unknown }>,
): Promise<ShopActionResult> {
  try {
    const { data, error } = await call();
    if (error) return { ok: false, message: shopErrorMessage() };
    const result = mapShopResponse(action, data);
    if (result.ok) revalidateShop();
    return result;
  } catch {
    return { ok: false, message: shopErrorMessage() };
  }
}

async function runAction(
  action: "buy" | "equip" | "unequip",
  call: (supabase: Awaited<ReturnType<typeof createClient>>) =>
    | Promise<{
        data: string | null;
        error: unknown;
      }>
    | PromiseLike<{ data: string | null; error: unknown }>,
) {
  try {
    const supabase = await createClient();
    return await callRpc(action, () => call(supabase));
  } catch {
    return { ok: false, message: shopErrorMessage() };
  }
}

export async function buyItem(itemId: string): Promise<ShopActionResult> {
  const parsed = shopItemIdSchema.safeParse(itemId);
  if (!parsed.success) return mapShopResponse("buy", "not_found");
  return runAction("buy", (supabase) =>
    supabase.rpc("purchase_item", { p_item_id: parsed.data }),
  );
}

export async function equipItem(itemId: string): Promise<ShopActionResult> {
  const parsed = shopItemIdSchema.safeParse(itemId);
  if (!parsed.success) return mapShopResponse("equip", "not_found");
  return runAction("equip", (supabase) =>
    supabase.rpc("equip_item", { p_item_id: parsed.data }),
  );
}

export async function unequipCategory(
  category: string,
): Promise<ShopActionResult> {
  const parsed = shopCategorySchema.safeParse(category);
  if (!parsed.success) return mapShopResponse("unequip", "invalid_category");
  return runAction("unequip", (supabase) =>
    supabase.rpc("unequip_category", { p_category: parsed.data }),
  );
}

export type ShopAction = "buy" | "equip" | "unequip";

export type ShopActionResult = {
  ok: boolean;
  message: string;
};

const successMessages: Record<ShopAction, string> = {
  buy: "Compra realizada.",
  equip: "Item equipado.",
  unequip: "Item removido.",
};

const responseMessages: Record<string, string> = {
  insufficient_funds: "Moedas insuficientes.",
  already_owned: "Você já tem este item.",
  not_found: "Item indisponível.",
  not_owned: "Você ainda não tem este item.",
  not_authenticated: "Sessão expirada. Entre novamente.",
};

export function mapShopResponse(
  action: ShopAction,
  response: string | null | undefined,
): ShopActionResult {
  if (response === "ok") {
    return { ok: true, message: successMessages[action] };
  }

  return {
    ok: false,
    message:
      (response && responseMessages[response]) ??
      "Não foi possível concluir a ação. Tente novamente.",
  };
}

export function shopErrorMessage() {
  return "Não foi possível concluir a ação. Tente novamente.";
}

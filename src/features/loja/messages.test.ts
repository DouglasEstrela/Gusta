import { describe, expect, it } from "vitest";
import { mapShopResponse } from "./messages";

describe("mapShopResponse", () => {
  it.each([
    ["buy", "Compra realizada."],
    ["equip", "Item equipado."],
    ["unequip", "Item removido."],
  ] as const)("maps success for %s", (action, message) => {
    expect(mapShopResponse(action, "ok")).toEqual({ ok: true, message });
  });

  it.each([
    ["insufficient_funds", "Moedas insuficientes."],
    ["already_owned", "Você já tem este item."],
    ["not_found", "Item indisponível."],
    ["not_owned", "Você ainda não tem este item."],
    ["not_authenticated", "Sessão expirada. Entre novamente."],
  ])("maps %s", (response, message) => {
    expect(mapShopResponse("buy", response)).toEqual({ ok: false, message });
  });

  it.each(["unexpected_error", "invalid_category", null, undefined])(
    "maps unknown response %s to a generic message",
    (response) => {
      expect(mapShopResponse("unequip", response)).toEqual({
        ok: false,
        message: "Não foi possível concluir a ação. Tente novamente.",
      });
    },
  );
});

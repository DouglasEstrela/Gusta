"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { buyItem, equipItem, unequipCategory } from "../actions";
import type { ShopActionResult } from "../messages";
import type { ShopCategory } from "../categories";

type ActionKind = "buy" | "equip" | "unequip";

const initialState: ShopActionResult = { ok: false, message: "" };

function SubmitButton({
  label,
  disabled = false,
}: {
  label: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button disabled={disabled || pending} type="submit">
      {pending ? "Enviando…" : label}
    </button>
  );
}

export function ShopActionForm({
  kind,
  label,
  itemId,
  category,
  disabled = false,
}: {
  kind: ActionKind;
  label: string;
  itemId?: string;
  category?: ShopCategory;
  disabled?: boolean;
}) {
  const [state, formAction] = useActionState(
    async (previous: ShopActionResult, formData: FormData) => {
      void previous;
      void formData;
      if (kind === "buy" && itemId) return buyItem(itemId);
      if (kind === "equip" && itemId) return equipItem(itemId);
      if (kind === "unequip" && category) return unequipCategory(category);
      return {
        ok: false,
        message: "Não foi possível concluir a ação. Tente novamente.",
      };
    },
    initialState,
  );

  return (
    <form action={formAction} className="shop-action-form">
      <SubmitButton disabled={disabled} label={label} />
      <p aria-atomic="true" aria-live="polite" className="shop-action-message">
        {state.message}
      </p>
    </form>
  );
}

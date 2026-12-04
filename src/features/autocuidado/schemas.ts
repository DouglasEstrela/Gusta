import * as z from "zod";
import { selfcareKinds } from "./kinds";

const quantitySchema = z.preprocess(
  (value) =>
    typeof value === "string" && value.trim() === ""
      ? Number.NaN
      : typeof value === "string"
        ? Number(value)
        : value,
  z
    .number({ error: "Informe uma quantidade válida." })
    .finite("Informe uma quantidade válida."),
);

export const selfcareInputSchema = z
  .object({
    day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe um dia válido."),
    kind: z.enum(
      selfcareKinds.map((item) => item.key),
      { error: "Escolha um tipo válido." },
    ),
    amount: quantitySchema,
    quality: z.union([z.literal(""), z.coerce.number().int().min(1).max(5)]),
    notes: z.string().trim().max(500, "Use até 500 caracteres."),
  })
  .superRefine((value, context) => {
    const kind = selfcareKinds.find((item) => item.key === value.kind);
    if (!kind) return;
    if (value.amount < kind.min || value.amount > kind.max) {
      context.addIssue({
        code: "custom",
        path: ["amount"],
        message: `Use um valor entre ${kind.min} e ${kind.max} ${kind.unit}.`,
      });
    } else if (
      Math.abs(
        value.amount / kind.step - Math.round(value.amount / kind.step),
      ) > 1e-8
    ) {
      context.addIssue({
        code: "custom",
        path: ["amount"],
        message: `Use incrementos de ${kind.step}.`,
      });
    }
    const [year, month, day] = value.day.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      context.addIssue({
        code: "custom",
        path: ["day"],
        message: "Informe um dia válido.",
      });
    }
  });

export const selfcareClearSchema = z.object({
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe um dia válido."),
  kind: z.enum(
    selfcareKinds.map((item) => item.key),
    { error: "Escolha um tipo válido." },
  ),
});

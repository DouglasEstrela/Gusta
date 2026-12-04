import * as z from "zod";
import { horizons } from "./horizons";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, "Informe uma data válida.");

export const goalInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(200, "Use até 200 caracteres."),
  description: z.string().trim().max(2000, "Use até 2000 caracteres."),
  horizon: z.enum(
    horizons.map((item) => item.key),
    { error: "Escolha um horizonte válido." },
  ),
  targetDate: z.union([z.literal(""), dateSchema]),
});

export const milestoneInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título do marco.")
    .max(200, "Use até 200 caracteres."),
});

export const goalIdSchema = z.string().uuid("Meta inválida.");
export const milestoneIdSchema = z.string().uuid("Marco inválido.");

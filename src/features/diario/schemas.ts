import * as z from "zod";
import { isDateKey } from "../../lib/date-keys";

const daySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.")
  .refine(isDateKey, "Informe uma data válida.");

export function diaryEntrySchema(today: string) {
  return z
    .object({
      day: daySchema,
      content: z
        .string()
        .trim()
        .min(1, "Escreva algo para salvar a entrada.")
        .refine(
          (content) => Array.from(content).length <= 10000,
          "Use até 10.000 caracteres.",
        ),
      mood: z
        .union([z.literal(""), z.coerce.number().int().min(1).max(5)])
        .optional(),
    })
    .superRefine((value, context) => {
      if (value.day > today) {
        context.addIssue({
          code: "custom",
          path: ["day"],
          message: "Não é possível escrever em uma data futura.",
        });
      }
    });
}

export const diaryDeleteSchema = z.object({
  day: daySchema,
  confirmation: z.string(),
});

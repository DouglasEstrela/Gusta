import * as z from "zod";

export const habitInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o nome do hábito.")
    .max(100, "Use até 100 caracteres."),
  weekdays: z
    .array(z.coerce.number().int().min(0).max(6))
    .min(1, "Escolha ao menos um dia da semana."),
});

export const habitIdSchema = z.string().uuid("Hábito inválido.");
export const habitDaySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe um dia válido.")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return (
      parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day
    );
  }, "Informe um dia válido.");

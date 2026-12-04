import * as z from "zod";
import { eventCategories } from "./categories";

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

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe um horário válido.");

export const eventInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Informe o título.")
      .max(200, "Use até 200 caracteres."),
    description: z.string().trim().max(2000, "Use até 2000 caracteres."),
    location: z.string().trim().max(200, "Use até 200 caracteres."),
    category: z.enum(
      eventCategories.map((item) => item.key),
      { error: "Escolha uma categoria válida." },
    ),
    allDay: z.enum(["true", "false"], {
      error: "Informe se o compromisso dura o dia inteiro.",
    }),
    startDate: dateSchema,
    startTime: timeSchema,
    endDate: dateSchema,
    endTime: timeSchema,
    recurrence: z.enum(["none", "weekly"], {
      error: "Escolha uma repetição válida.",
    }),
    weekdays: z.array(z.coerce.number().int().min(0).max(6)),
    recurrenceUntil: z.union([z.literal(""), dateSchema]),
  })
  .superRefine((value, context) => {
    const endsBeforeStart =
      value.allDay === "true"
        ? value.endDate < value.startDate
        : `${value.endDate}T${value.endTime}` <
          `${value.startDate}T${value.startTime}`;
    if (endsBeforeStart) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "O fim deve ser igual ou posterior ao início.",
      });
    }
    if (value.recurrence === "weekly" && value.weekdays.length === 0) {
      context.addIssue({
        code: "custom",
        path: ["weekdays"],
        message: "Escolha ao menos um dia da semana.",
      });
    }
    if (value.recurrenceUntil && value.recurrenceUntil < value.startDate) {
      context.addIssue({
        code: "custom",
        path: ["recurrenceUntil"],
        message: "A data final não pode ser anterior ao início.",
      });
    }
  });

export const eventIdSchema = z.string().uuid("Compromisso inválido.");
export type EventInput = z.infer<typeof eventInputSchema>;

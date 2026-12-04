import * as z from "zod";
import { quadrants } from "@/features/tarefas/quadrants";

const dateSchema = z
  .string()
  .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), {
    error: "Informe uma data válida.",
  })
  .refine(
    (value) => {
      if (!value) return true;
      const [year, month, day] = value.split("-").map(Number);
      const date = new Date(Date.UTC(year, month - 1, day));
      return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
      );
    },
    { error: "Informe uma data válida." },
  );

const timeSchema = z.string().regex(/^$|^([01]\d|2[0-3]):[0-5]\d$/, {
  error: "Informe um horário válido.",
});

export const taskInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Informe o título.")
      .max(200, "Use até 200 caracteres."),
    notes: z.string().trim().max(2000, "Use até 2000 caracteres."),
    quadrant: z.union([
      z.enum(quadrants.map((item) => item.key)),
      z.literal(""),
    ]),
    dueDate: dateSchema,
    dueTime: timeSchema,
  })
  .refine((value) => !value.dueTime || value.dueDate, {
    path: ["dueTime"],
    error: "Informe uma data para definir o horário.",
  });

export const quickTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Informe o título.")
      .max(200, "Use até 200 caracteres."),
    dueDate: dateSchema.optional().default(""),
    dueTime: timeSchema.optional().default(""),
    quadrant: z
      .union([z.enum(quadrants.map((item) => item.key)), z.literal("")])
      .optional()
      .default(""),
  })
  .refine((value) => !value.dueTime || value.dueDate, {
    path: ["dueTime"],
    error: "Informe uma data para definir o horário.",
  });

export const taskIdSchema = z.string().uuid("Tarefa inválida.");
export const moveTaskSchema = z.union([
  z.enum(quadrants.map((item) => item.key)),
  z.literal(""),
]);
export const taskStatusSchema = z.enum(["pending", "done"]);

export type TaskInput = z.infer<typeof taskInputSchema>;

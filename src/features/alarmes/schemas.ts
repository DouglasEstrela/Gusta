import * as z from "zod";

const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
      Number.isFinite(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, "Informe uma data válida.");
const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Informe um horário válido.");

export const reminderIdSchema = z.string().uuid("Lembrete inválido.");
export const reminderInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(200, "Use até 200 caracteres."),
  date: dateSchema,
  time: timeSchema,
  repeat: z.enum(["none", "daily", "weekly"], {
    error: "Escolha uma repetição válida.",
  }),
});
export const eventIdSchema = z.string().uuid("Aviso inválido.");
export const subscriptionSchema = z.object({
  endpoint: z
    .url({ protocol: /^https$/, message: "Assinatura inválida." })
    .max(2048),
  p256dh: z.string().min(1).max(256),
  auth: z.string().min(1).max(256),
  userAgent: z.string().max(300),
});

export type ReminderInput = z.infer<typeof reminderInputSchema>;

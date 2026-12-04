import * as z from "zod";
import { isValidTimezone } from "./timezones";

export const profileUpdateSchema = z.object({
  displayName: z
    .string({ error: "Informe seu nome." })
    .trim()
    .min(1, { error: "Informe seu nome." })
    .refine((value) => Array.from(value).length <= 80, {
      error: "O nome deve ter no máximo 80 caracteres.",
    }),
  timezone: z
    .string({ error: "Selecione um fuso horário." })
    .refine(isValidTimezone, { error: "Selecione um fuso horário válido." }),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

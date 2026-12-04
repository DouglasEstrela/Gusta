import * as z from "zod";

export const voiceTextSchema = z.string().trim().min(1).max(300);
export const voiceOptionSchema = z.string().uuid();
export const voiceExtrasSchema = z
  .object({
    hora: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .optional(),
  })
  .optional();

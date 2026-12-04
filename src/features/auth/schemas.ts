import * as z from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Informe um e-mail válido." }));

const passwordSchema = z
  .string({ error: "Informe sua senha." })
  .min(8, { error: "A senha deve ter pelo menos 8 caracteres." });

const nameSchema = z
  .string({ error: "Informe seu nome." })
  .trim()
  .min(1, { error: "Informe seu nome." })
  .refine((value) => Array.from(value).length <= 80, {
    error: "O nome deve ter no máximo 80 caracteres.",
  });

export const signUpSchema = z
  .object({
    displayName: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string({ error: "Confirme sua senha." }),
  })
  .refine((value) => value.password === value.confirmPassword, {
    error: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string({ error: "Informe sua senha." }).min(1, {
    error: "Informe sua senha.",
  }),
});

export const requestPasswordResetSchema = z.object({ email: emailSchema });

export const confirmEmailSchema = z.object({
  tokenHash: z.string().min(1),
  type: z.enum(["signup", "email"]),
  next: z.string(),
});

export const updatePasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string({ error: "Confirme sua senha." }),
  })
  .refine((value) => value.password === value.confirmPassword, {
    error: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

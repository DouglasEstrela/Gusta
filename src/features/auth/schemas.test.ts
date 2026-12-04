import { describe, expect, it } from "vitest";
import {
  requestPasswordResetSchema,
  signInSchema,
  signUpSchema,
  updatePasswordSchema,
} from "./schemas";

describe("schemas de autenticação", () => {
  it("normaliza e-mail no cadastro", () => {
    const result = signUpSchema.safeParse({
      displayName: " Ana ",
      email: "  ANA@EXAMPLE.COM ",
      password: "senha-forte",
      confirmPassword: "senha-forte",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("ana@example.com");
      expect(result.data.displayName).toBe("Ana");
    }
  });

  it("rejeita nome vazio e maior que 80 caracteres", () => {
    expect(
      signUpSchema.safeParse({
        displayName: "   ",
        email: "ana@example.com",
        password: "senha-forte",
        confirmPassword: "senha-forte",
      }).success,
    ).toBe(false);
    expect(
      signUpSchema.safeParse({
        displayName: "a".repeat(81),
        email: "ana@example.com",
        password: "senha-forte",
        confirmPassword: "senha-forte",
      }).success,
    ).toBe(false);
  });

  it("exige senha de pelo menos oito caracteres e confirmação igual", () => {
    const base = {
      displayName: "Ana",
      email: "ana@example.com",
      password: "curta",
      confirmPassword: "outra",
    };

    expect(signUpSchema.safeParse(base).success).toBe(false);
    expect(
      updatePasswordSchema.safeParse({
        password: "senha-forte",
        confirmPassword: "diferente",
      }).success,
    ).toBe(false);
  });

  it("valida login e recuperação com e-mail normalizado", () => {
    expect(
      signInSchema.safeParse({
        email: " USER@EXAMPLE.COM ",
        password: "x",
      }),
    ).toMatchObject({ success: true, data: { email: "user@example.com" } });
    expect(
      requestPasswordResetSchema.safeParse({ email: " INVALIDO " }).success,
    ).toBe(false);
  });
});

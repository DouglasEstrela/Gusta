"use server";

import { redirect } from "next/navigation";
import * as z from "zod";
import { safeRedirect } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/server";
import {
  confirmEmailSchema,
  requestPasswordResetSchema,
  signInSchema,
  signUpSchema,
  updatePasswordSchema,
} from "@/features/auth/schemas";
import type { AuthActionState } from "@/features/auth/types";

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function validationState(error: z.ZodError): AuthActionState {
  const fieldErrors: Record<string, string[]> = {};
  let formError: string | undefined;

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== "string") {
      formError ??= issue.message;
      continue;
    }

    fieldErrors[field] ??= [];
    fieldErrors[field].push(issue.message);
  }

  return { ok: false, fieldErrors, formError };
}

function mapAuthError(error: { code?: string; status?: number }) {
  switch (error.code) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos.";
    case "email_not_confirmed":
      return "Confirme seu e-mail antes de entrar.";
    case "weak_password":
      return "Escolha uma senha mais forte.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Muitas tentativas. Aguarde um pouco e tente novamente.";
    case "session_not_found":
      return "Sua sessão expirou. Solicite um novo link de redefinição.";
    default:
      return error.status && error.status >= 500
        ? "Serviço temporariamente indisponível. Tente novamente."
        : "Não foi possível concluir a solicitação. Verifique os dados e tente novamente.";
  }
}

function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export async function confirmEmail(formData: FormData) {
  const parsed = confirmEmailSchema.safeParse({
    tokenHash: readField(formData, "tokenHash"),
    type: readField(formData, "type"),
    next: readField(formData, "next"),
  });

  if (!parsed.success) {
    redirect("/entrar?erro=link-invalido");
  }

  let verified = false;

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      token_hash: parsed.data.tokenHash,
      type: parsed.data.type,
    });
    verified = !error;
  } catch {
    verified = false;
  }

  if (!verified) {
    redirect("/entrar?erro=link-invalido");
  }

  redirect(safeRedirect(parsed.data.next));
}

function confirmationUrl(next: string, path = "/auth/confirm") {
  const url = new URL(path, siteUrl());
  url.searchParams.set("next", next);
  return url.toString();
}

export async function signUp(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    displayName: readField(formData, "displayName"),
    email: readField(formData, "email"),
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return validationState(parsed.error);
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { display_name: parsed.data.displayName },
        emailRedirectTo: confirmationUrl("/"),
      },
    });

    if (error) {
      if (error.code === "user_already_exists") {
        return { ok: true };
      }

      return { ok: false, formError: mapAuthError(error) };
    }
  } catch {
    return {
      ok: false,
      formError: "Não foi possível concluir o cadastro agora. Tente novamente.",
    };
  }

  return { ok: true };
}

export async function signIn(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: readField(formData, "email"),
    password: readField(formData, "password"),
  });

  if (!parsed.success) {
    return validationState(parsed.error);
  }

  try {
    const supabase = await createClient({
      rememberMe: readField(formData, "rememberMe") === "on",
    });
    const { error } = await supabase.auth.signInWithPassword(parsed.data);

    if (error) {
      return { ok: false, formError: mapAuthError(error) };
    }
  } catch {
    return {
      ok: false,
      formError: "Não foi possível entrar agora. Tente novamente em instantes.",
    };
  }

  redirect(safeRedirect(readField(formData, "proximo")));
}

export async function signOut() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // O destino não expõe detalhes internos da autenticação.
  }
  redirect("/entrar");
}

export async function requestPasswordReset(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = requestPasswordResetSchema.safeParse({
    email: readField(formData, "email"),
  });

  if (!parsed.success) {
    return validationState(parsed.error);
  }

  try {
    const supabase = await createClient();
    await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: confirmationUrl("/redefinir-senha"),
    });
  } catch {
    // A resposta permanece igual para endereços cadastrados e não cadastrados.
  }

  return { ok: true };
}

export async function updatePassword(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = updatePasswordSchema.safeParse({
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return validationState(parsed.error);
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });

    if (error) {
      return { ok: false, formError: mapAuthError(error) };
    }
  } catch {
    return {
      ok: false,
      formError: "Não foi possível atualizar a senha agora. Tente novamente.",
    };
  }

  redirect("/");
}

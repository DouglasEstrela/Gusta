"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod";
import { updatePasswordSchema } from "@/features/auth/schemas";
import { createClient } from "@/lib/supabase/server";
import { profileUpdateSchema } from "./schemas";

export type ProfileActionState = {
  ok: boolean;
  fieldErrors?: Record<string, string[]>;
  formError?: string;
};

function validationErrors(error: z.ZodError): ProfileActionState {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    (fieldErrors[field] ??= []).push(issue.message);
  }
  return { ok: false, fieldErrors };
}

function revalidateProfile() {
  revalidatePath("/perfil");
  revalidatePath("/configuracoes");
  revalidatePath("/", "layout");
}

export async function updateProfile(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const parsed = profileUpdateSchema.safeParse({
    displayName: formData.get("displayName"),
    timezone: formData.get("timezone"),
  });
  if (!parsed.success) return validationErrors(parsed.error);

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user)
      return { ok: false, formError: "Sua sessão expirou. Entre novamente." };
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: parsed.data.displayName,
        timezone: parsed.data.timezone,
      })
      .eq("id", user.id);
    if (error)
      return {
        ok: false,
        formError: "Não foi possível salvar seus dados. Tente novamente.",
      };
    revalidateProfile();
    return { ok: true };
  } catch {
    return {
      ok: false,
      formError: "Não foi possível salvar seus dados agora. Tente novamente.",
    };
  }
}

export async function changePassword(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const parsed = updatePasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return validationErrors(parsed.error);

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user)
      return { ok: false, formError: "Sua sessão expirou. Entre novamente." };
    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });
    if (error) {
      if (
        error.code === "reauthentication_needed" ||
        error.code === "session_not_found"
      ) {
        return {
          ok: false,
          formError:
            "Por segurança, entre novamente antes de alterar sua senha.",
        };
      }
      if (error.code === "weak_password")
        return { ok: false, formError: "Escolha uma senha mais forte." };
      return {
        ok: false,
        formError:
          "Não foi possível alterar a senha. Confira a senha e tente novamente.",
      };
    }
    revalidateProfile();
    return { ok: true };
  } catch {
    return {
      ok: false,
      formError: "Não foi possível alterar a senha agora. Tente novamente.",
    };
  }
}

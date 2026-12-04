import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { safeRedirect } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/server";

const allowedTypes = new Set<EmailOtpType>(["signup", "email", "recovery"]);

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const rawType = request.nextUrl.searchParams.get("type");
  const destination = safeRedirect(
    request.nextUrl.searchParams.get("next") ??
      request.nextUrl.searchParams.get("proximo"),
  );

  if (!tokenHash || !rawType || !allowedTypes.has(rawType as EmailOtpType)) {
    return NextResponse.redirect(
      new URL("/entrar?erro=link-invalido", request.url),
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: rawType as EmailOtpType,
    });

    if (error) {
      return NextResponse.redirect(
        new URL("/entrar?erro=link-invalido", request.url),
      );
    }
  } catch {
    return NextResponse.redirect(
      new URL("/entrar?erro=link-invalido", request.url),
    );
  }

  return NextResponse.redirect(new URL(destination, request.url));
}

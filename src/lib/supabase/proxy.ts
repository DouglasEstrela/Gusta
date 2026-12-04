import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAuthenticatedRedirectRoute, isPublicRoute } from "@/lib/auth/routes";
import { safeRedirect } from "@/lib/auth/redirect";
import type { Database } from "@/lib/supabase/database.types";

function copyCookies(source: NextResponse, destination: NextResponse) {
  source.cookies.getAll().forEach((cookie) => destination.cookies.set(cookie));
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new Error("Missing Supabase environment variables.");
  }

  const supabase = createServerClient<Database>(supabaseUrl, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        const sessionOnly =
          request.cookies.get("gusta-session-only")?.value === "1";

        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          if (sessionOnly) {
            const sessionCookieOptions = { ...options };
            delete sessionCookieOptions.maxAge;
            delete sessionCookieOptions.expires;
            response.cookies.set(name, value, sessionCookieOptions);
            return;
          }

          response.cookies.set(name, value, options);
        });
      },
    },
  });

  let userId: string | null = null;

  try {
    const result = await supabase.auth.getClaims();
    userId = result.data?.claims?.sub ?? null;
  } catch {
    userId = null;
  }

  const pathname = request.nextUrl.pathname;
  const isAuthenticated = Boolean(userId);

  if (!isAuthenticated && !isPublicRoute(pathname)) {
    const destination = new URL("/entrar", request.url);
    destination.searchParams.set(
      "proximo",
      safeRedirect(`${pathname}${request.nextUrl.search}`),
    );
    const redirect = NextResponse.redirect(destination);
    copyCookies(response, redirect);
    return redirect;
  }

  if (isAuthenticated && isAuthenticatedRedirectRoute(pathname)) {
    const redirect = NextResponse.redirect(new URL("/", request.url));
    copyCookies(response, redirect);
    return redirect;
  }

  return response;
}

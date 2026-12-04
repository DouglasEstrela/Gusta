import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/supabase/database.types";

const SESSION_ONLY_COOKIE = "gusta-session-only";

type ClientOptions = {
  rememberMe?: boolean;
};

export async function createClient(clientOptions: ClientOptions = {}) {
  const cookieStore = await cookies();

  if (clientOptions.rememberMe === true) {
    cookieStore.delete(SESSION_ONLY_COOKIE);
  } else if (clientOptions.rememberMe === false) {
    cookieStore.set(SESSION_ONLY_COOKIE, "1", {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }

  const sessionOnly =
    clientOptions.rememberMe === false ||
    cookieStore.get(SESSION_ONLY_COOKIE)?.value === "1";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new Error("Missing Supabase environment variables.");
  }

  return createServerClient<Database>(supabaseUrl, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            if (sessionOnly) {
              const sessionCookieOptions = { ...options };
              delete sessionCookieOptions.maxAge;
              delete sessionCookieOptions.expires;
              cookieStore.set(name, value, sessionCookieOptions);
              return;
            }

            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot write cookies; route handlers and actions can.
        }
      },
    },
  });
}

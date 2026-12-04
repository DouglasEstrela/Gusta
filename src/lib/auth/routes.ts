export const PUBLIC_ROUTES = [
  "/entrar",
  "/cadastro",
  "/esqueci-senha",
  "/auth/confirm",
  "/auth/confirmar",
] as const;

export const AUTHENTICATED_REDIRECT_ROUTES = [
  "/entrar",
  "/cadastro",
  "/esqueci-senha",
] as const;

function matchesRoute(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export function isPublicRoute(pathname: string) {
  return PUBLIC_ROUTES.some((route) => matchesRoute(pathname, route));
}

export function isAuthenticatedRedirectRoute(pathname: string) {
  return AUTHENTICATED_REDIRECT_ROUTES.some((route) =>
    matchesRoute(pathname, route),
  );
}

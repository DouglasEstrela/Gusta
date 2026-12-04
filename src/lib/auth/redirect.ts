export function safeRedirect(destination: unknown): string {
  if (
    typeof destination !== "string" ||
    !destination.startsWith("/") ||
    destination.startsWith("//") ||
    destination.startsWith("/\\") ||
    /[a-z][a-z\d+.-]*:/i.test(destination) ||
    /[\r\n\\]/.test(destination)
  ) {
    return "/";
  }

  return destination;
}

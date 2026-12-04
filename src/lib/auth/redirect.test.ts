import { describe, expect, it } from "vitest";
import { safeRedirect } from "./redirect";

describe("safeRedirect", () => {
  it("aceita caminhos internos absolutos", () => {
    expect(safeRedirect("/tarefas?filtro=hoje")).toBe("/tarefas?filtro=hoje");
  });

  it.each([
    undefined,
    null,
    "",
    "inicio",
    "//evil.example",
    "/\\evil.example",
    "https://evil.example",
    "/caminho?next=https://evil.example",
    "/linha\nquebrada",
  ])("usa a página inicial para destinos inseguros: %s", (destination) => {
    expect(safeRedirect(destination)).toBe("/");
  });
});

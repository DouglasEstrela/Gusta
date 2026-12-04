import { describe, expect, it } from "vitest";
import { levelInfo, xpParaNivel } from "./levels";

describe("níveis e XP", () => {
  it.each([
    [0, 1, 0, 50, 0],
    [49, 1, 49, 50, 0.98],
    [50, 2, 0, 150, 0],
    [199, 2, 149, 150, 149 / 150],
    [200, 3, 0, 250, 0],
    [449, 3, 249, 250, 249 / 250],
    [450, 4, 0, 350, 0],
  ])(
    "calcula levelInfo(%i)",
    (xp, nivel, xpNoNivel, xpParaProximo, progresso) => {
      expect(levelInfo(xp)).toEqual({
        nivel,
        xpNoNivel,
        xpParaProximo,
        progresso,
      });
    },
  );

  it("calcula os limites absolutos e suporta valores grandes", () => {
    expect(xpParaNivel(1)).toBe(0);
    expect(xpParaNivel(4)).toBe(450);
    expect(levelInfo(50_000_000)).toMatchObject({ nivel: 1001, xpNoNivel: 0 });
  });

  it("mantém o progresso entre zero e um nos limites", () => {
    expect(levelInfo(-10).progresso).toBe(0);
    expect(levelInfo(49).progresso).toBeLessThan(1);
    expect(levelInfo(50).progresso).toBe(0);
    expect(levelInfo(Number.NaN).progresso).toBe(0);
  });
});

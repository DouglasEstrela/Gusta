import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { navigation } from "./navigation";

const routes = navigation.flatMap((group) =>
  group.items.map((item) => item.href),
);
const appDirectory = resolve(process.cwd(), "src/app/(app)");

describe("navigation", () => {
  it("contains unique routes that start with a slash", () => {
    expect(new Set(routes).size).toBe(routes.length);
    expect(routes.every((route) => route.startsWith("/"))).toBe(true);
  });

  it("has a page file for every route", () => {
    for (const route of routes) {
      const pagePath = resolve(
        appDirectory,
        route === "/" ? "page.tsx" : `${route.slice(1)}/page.tsx`,
      );

      expect(existsSync(pagePath), `Missing page for ${route}`).toBe(true);
    }
  });
});

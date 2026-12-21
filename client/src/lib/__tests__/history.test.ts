import { describe, expect, it } from "vitest";
import { CALCULATOR_PATHS, historyEntryPath, type HistoryEntry } from "../history";
import { tools } from "@/config/tools";
import { NAV_GROUPS } from "@/config/nav";

const entry = (calculator: HistoryEntry["calculator"], url?: string) => ({ calculator, url });

describe("historyEntryPath (Recently used links)", () => {
  it("strips origin and locale so the router base is not applied twice", () => {
    expect(historyEntryPath(entry("salary", "https://hellokalku.com/en/salary?m=6500&bonus=0"))).toBe(
      "/salary?m=6500&bonus=0",
    );
  });

  it("handles every locale and a preview origin", () => {
    expect(historyEntryPath(entry("tax", "https://x-git-y.vercel.app/ms/income-tax?income=78000"))).toBe(
      "/income-tax?income=78000",
    );
    expect(historyEntryPath(entry("epf", "http://localhost:5000/id/epf-retirement?sal=5000"))).toBe(
      "/epf-retirement?sal=5000",
    );
  });

  it("never yields an absolute URL or a doubled locale (the 404 bug)", () => {
    const p = historyEntryPath(entry("zakat", "https://hellokalku.com/en/zakat?gold=10"));
    expect(p.startsWith("/")).toBe(true);
    expect(p).not.toMatch(/https?:/);
    expect(p).not.toMatch(/^\/(en|ms|id)(\/|$)/);
  });

  it("does not strip a path segment that merely starts like a locale", () => {
    expect(historyEntryPath(entry("normal", "https://hellokalku.com/en/enigma"))).toBe("/enigma");
    expect(historyEntryPath(entry("normal", "https://hellokalku.com/identity"))).toBe("/identity");
  });

  it("keeps the hash and works for a bare locale root", () => {
    expect(historyEntryPath(entry("normal", "https://hellokalku.com/en"))).toBe("/");
    expect(historyEntryPath(entry("faraid", "https://hellokalku.com/en/faraid?a=1#r"))).toBe("/faraid?a=1#r");
  });

  it("falls back to the calculator page when there is no usable URL", () => {
    expect(historyEntryPath(entry("salary"))).toBe("/salary");
    expect(historyEntryPath(entry("fd"))).toBe("/fixed-deposit");
    expect(historyEntryPath(entry("carloan", "http://[bad"))).toBe("/car-loan");
  });

  it("has a fallback page for every calculator, matching the real routes", () => {
    const routes = new Set([...NAV_GROUPS.flatMap((g) => g.items.map((i) => i.href)), ...tools.map((t) => t.href)]);
    for (const [calc, path] of Object.entries(CALCULATOR_PATHS)) {
      expect(routes.has(path), `${calc} → ${path}`).toBe(true);
    }
  });
});

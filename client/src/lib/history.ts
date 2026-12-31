export interface HistoryEntry {
  id: string;
  calculator: "normal" | "scientific" | "faraid" | "salary" | "zakat" | "epf" | "housing" | "tax" | "bmi" | "carloan" | "fd" | "asb" | "yearend" | "savings" | "bonus" | "zakatincome" | "currency";
  expression: string;
  result: string;
  timestamp: number;
  /**
   * Optional shareable URL that recreates the calculation. When present, the
   * history row in HistoryPanel becomes clickable and navigates here.
   */
  url?: string;
}

const STORAGE_KEY = "calc_history";
const MAX_ENTRIES = 100;

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryEntry[];
  } catch {
    return [];
  }
}

export function addHistoryEntry(
  calculator: HistoryEntry["calculator"],
  expression: string,
  result: string
): HistoryEntry {
  const entry: HistoryEntry = {
    id: generateId(),
    calculator,
    expression,
    result,
    timestamp: Date.now(),
  };
  const history = getHistory();
  history.unshift(entry);
  if (history.length > MAX_ENTRIES) history.length = MAX_ENTRIES;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // storage full — silently fail
  }
  return entry;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}

export function deleteHistoryEntry(id: string): void {
  const history = getHistory().filter((e) => e.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // noop
  }
}

/** Router-relative page for each calculator, used when an entry has no saved URL. */
export const CALCULATOR_PATHS: Record<HistoryEntry["calculator"], string> = {
  salary: "/salary",
  tax: "/income-tax",
  epf: "/epf-retirement",
  housing: "/housing-loan",
  carloan: "/car-loan",
  fd: "/fixed-deposit",
  asb: "/asb-dividend",
  yearend: "/year-end-tax-relief",
  savings: "/savings-goal",
  bonus: "/bonus",
  zakatincome: "/zakat-pendapatan",
  faraid: "/faraid",
  zakat: "/zakat",
  normal: "/normal",
  scientific: "/scientific",
  bmi: "/bmi",
  currency: "/currency-converter",
};

const LOCALE_PREFIX = /^\/(en|ms|id)(?=\/|$)/;

/**
 * Turn a history entry into a path for the app's wouter <Link>.
 *
 * Entries store the *absolute* share URL (`https://host/en/salary?m=6500`),
 * but the router is mounted with `base="/<locale>"`, so a <Link> must be given
 * a path relative to that base. Passing the absolute URL through produces
 * `/en/https://host/en/salary…`, which falls through to the 404 page. This
 * strips the origin and locale prefix and keeps the query string, so the
 * calculator reopens with the saved inputs and in the user's current locale.
 */
export function historyEntryPath(entry: Pick<HistoryEntry, "calculator" | "url">): string {
  if (entry.url) {
    try {
      const u = new URL(entry.url, "http://placeholder.invalid");
      const path = u.pathname.replace(LOCALE_PREFIX, "") || "/";
      return `${path}${u.search}${u.hash}`;
    } catch {
      // fall through to the calculator's plain page
    }
  }
  return CALCULATOR_PATHS[entry.calculator] ?? "/";
}

/** Drops entries that open the same page as an earlier one, keeping the newest first. */
export function uniqueByPath<T extends Pick<HistoryEntry, "calculator" | "url">>(entries: T[]): T[] {
  const seen = new Set<string>();
  return entries.filter((entry) => {
    const path = historyEntryPath(entry);
    if (seen.has(path)) return false;
    seen.add(path);
    return true;
  });
}

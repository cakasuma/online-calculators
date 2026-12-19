import { describe, it, expect } from "vitest";
import { computeDistribution, type FormState } from "../faraid";

const empty: FormState = {
  totalEstate: "",
  debtsAndExpenses: "",
  wasiyyah: "",
  currency: "MYR",
  hasHusband: false,
  numberOfWives: 0,
  hasFather: false,
  hasPaternalGrandfather: false,
  hasPaternalGrandmother: false,
  hasMother: false,
  hasMaternalGrandmother: false,
  sons: 0,
  daughters: 0,
  grandsons: 0,
  granddaughters: 0,
  fullBrothers: 0,
  fullSisters: 0,
  paternalBrothers: 0,
  paternalSisters: 0,
  maternalBrothers: 0,
  maternalSisters: 0,
  hasConsanguineMale: false,
};

const NET = 120_000;

/** Total amount received by every heir with this name key. */
function amountFor(form: Partial<FormState>, nameKey: string): number {
  const result = computeDistribution({ ...empty, ...form }, NET);
  return result.heirs
    .filter((h) => h.nameKey === nameKey)
    .reduce((sum, h) => sum + h.amount, 0);
}

function run(form: Partial<FormState>) {
  return computeDistribution({ ...empty, ...form }, NET);
}

describe("spouse shares count a son's children as descendants", () => {
  it("husband gets 1/4, not 1/2, when there is a grandson", () => {
    expect(amountFor({ hasHusband: true, grandsons: 1 }, "faraid.husband")).toBeCloseTo(30_000);
    expect(amountFor({ hasHusband: true, grandsons: 1 }, "faraid.grandson")).toBeCloseTo(90_000);
  });

  it("husband still gets 1/4 with a son", () => {
    expect(amountFor({ hasHusband: true, sons: 1 }, "faraid.husband")).toBeCloseTo(30_000);
  });

  it("wife gets 1/8 when there is a granddaughter", () => {
    expect(amountFor({ numberOfWives: 1, granddaughters: 1 }, "faraid.wife")).toBeCloseTo(15_000);
  });

  it("husband gets 1/2 with no descendants", () => {
    expect(amountFor({ hasHusband: true, hasFather: true }, "faraid.husband")).toBeCloseTo(60_000);
  });
});

describe("mother's share", () => {
  it("drops to 1/6 with a granddaughter", () => {
    expect(amountFor({ hasMother: true, granddaughters: 1, hasFather: true }, "faraid.mother")).toBeCloseTo(20_000);
  });

  it("drops to 1/6 with two maternal siblings, even though the father blocks them", () => {
    const form = { hasMother: true, hasFather: true, maternalSisters: 2 };
    expect(amountFor(form, "faraid.mother")).toBeCloseTo(20_000);
    expect(amountFor(form, "faraid.father")).toBeCloseTo(100_000);
    expect(amountFor(form, "faraid.maternalSister")).toBe(0);
  });

  it("drops to 1/6 with two paternal brothers", () => {
    const form = { hasMother: true, paternalBrothers: 2 };
    expect(amountFor(form, "faraid.mother")).toBeCloseTo(20_000);
    expect(amountFor(form, "faraid.paternalBrother")).toBeCloseTo(100_000);
  });

  it("stays 1/3 with one sibling", () => {
    expect(amountFor({ hasMother: true, fullBrothers: 1 }, "faraid.mother")).toBeCloseTo(40_000);
  });

  it("takes 1/3 of the remainder in umariyyatain (husband, father, mother)", () => {
    const form = { hasHusband: true, hasFather: true, hasMother: true };
    expect(amountFor(form, "faraid.husband")).toBeCloseTo(60_000);
    expect(amountFor(form, "faraid.mother")).toBeCloseTo(20_000);
    expect(amountFor(form, "faraid.father")).toBeCloseTo(40_000);
    expect(run(form).hasUmariyyatain).toBe(true);
  });
});

describe("father and grandfather with only female descendants", () => {
  it("father takes 1/6 plus the residue alongside a granddaughter", () => {
    const form = { hasFather: true, granddaughters: 1 };
    expect(amountFor(form, "faraid.granddaughter")).toBeCloseTo(60_000);
    expect(amountFor(form, "faraid.father")).toBeCloseTo(60_000);
    expect(run(form).undistributed).toBe(0);
  });

  it("grandfather takes 1/6 plus the residue alongside a daughter", () => {
    const form = { hasPaternalGrandfather: true, daughters: 1 };
    expect(amountFor(form, "faraid.daughter")).toBeCloseTo(60_000);
    expect(amountFor(form, "faraid.grandfather")).toBeCloseTo(60_000);
    expect(run(form).undistributed).toBe(0);
  });

  it("father gets a fixed 1/6 only when there is a son", () => {
    expect(amountFor({ hasFather: true, sons: 1 }, "faraid.father")).toBeCloseTo(20_000);
  });
});

describe("sisters with a son's daughter", () => {
  it("full sister takes the residue, not a fixed 1/2", () => {
    const form = { fullSisters: 1, granddaughters: 1 };
    expect(amountFor(form, "faraid.granddaughter")).toBeCloseTo(60_000);
    expect(amountFor(form, "faraid.fullSister")).toBeCloseTo(60_000);
    expect(run(form).hasAwl).toBe(false);
  });
});

describe("awl", () => {
  it("husband and two full sisters share 3:4", () => {
    const form = { hasHusband: true, fullSisters: 2 };
    const result = run(form);
    expect(result.hasAwl).toBe(true);
    expect(amountFor(form, "faraid.husband")).toBeCloseTo((NET * 3) / 7);
    expect(amountFor(form, "faraid.fullSister")).toBeCloseTo((NET * 4) / 7);
  });
});

describe("blocker labels", () => {
  it("names grandsons, not sons, as the blocker of paternal siblings", () => {
    const result = run({ grandsons: 1, paternalBrothers: 1, maternalSisters: 1 });
    const keys = result.blockedHeirs.map((b) => b.blockedByKey);
    expect(keys).toContain("faraid.blocked.grandsons");
    expect(keys).not.toContain("faraid.blocked.sons");
  });

  it("names descendants as the blocker of maternal siblings when only a daughter exists", () => {
    const result = run({ daughters: 1, maternalBrothers: 1 });
    expect(result.blockedHeirs.map((b) => b.blockedByKey)).toContain("faraid.blocked.descendants");
  });
});

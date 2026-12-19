// Faraid (Islamic inheritance) distribution engine.
//
// Pure functions with no React, so the rules can be unit-tested.

// ─── Types ────────────────────────────────────────────────────────────────────
export interface FormState {
  totalEstate: string;
  debtsAndExpenses: string;
  wasiyyah: string;
  currency: string;
  hasHusband: boolean;
  numberOfWives: number;
  hasFather: boolean;
  hasPaternalGrandfather: boolean;
  hasPaternalGrandmother: boolean;
  hasMother: boolean;
  hasMaternalGrandmother: boolean;
  sons: number;
  daughters: number;
  grandsons: number;
  granddaughters: number;
  fullBrothers: number;
  fullSisters: number;
  paternalBrothers: number;
  paternalSisters: number;
  maternalBrothers: number;
  maternalSisters: number;
  hasConsanguineMale: boolean;
}

export interface ComputedHeir {
  key: string;
  nameKey: string;
  nameNum?: number;
  share: string;
  fraction: number;
  amount: number;
  percentage: number;
  type: "fixed" | "asabah" | "fixed+asabah";
}

export interface BlockedHeir {
  nameKey: string;
  blockedByKey: string;
}

export interface DistributionResult {
  heirs: ComputedHeir[];
  blockedHeirs: BlockedHeir[];
  netEstate: number;
  hasAwl: boolean;
  awlFactor: number;
  undistributed: number;
  hasUmariyyatain: boolean;
}


// ─── Calculation engine ───────────────────────────────────────────────────────
export function computeDistribution(form: FormState, net: number): DistributionResult {
  const heirs: ComputedHeir[] = [];
  const blockedHeirs: BlockedHeir[] = [];

  const hasChildren = form.sons > 0 || form.daughters > 0;
  const hasGrandchildren = form.grandsons > 0 || form.granddaughters > 0;
  // Heir-bearing descendants: the deceased's own children or a son's children.
  // Any of them reduces the spouse, father, grandfather and mother shares.
  const hasDescendants = hasChildren || hasGrandchildren;
  const hasSpouse = form.hasHusband || form.numberOfWives > 0;

  // Spouse fraction (for umariyyatain)
  const spouseFraction = form.hasHusband
    ? hasDescendants ? 1 / 4 : 1 / 2
    : form.numberOfWives > 0
    ? hasDescendants ? 1 / 8 : 1 / 4
    : 0;

  // Blocking rules
  const grandfatherBlocked = form.hasFather;
  const paternalGrandmotherBlocked = form.hasMother || form.hasFather || form.hasPaternalGrandfather;
  const maternalGrandmotherBlocked = form.hasMother;
  const grandsonsBlocked = form.sons > 0;
  const granddaughtersBlocked = form.sons > 0 || (form.daughters >= 2 && form.grandsons === 0);
  const fullSiblingsBlocked =
    form.hasFather || form.hasPaternalGrandfather || form.sons > 0 || form.grandsons > 0;
  // For backward compat, keep old name as alias
  const siblingsBlocked = fullSiblingsBlocked;
  const paternalSiblingsBlocked = fullSiblingsBlocked || form.fullBrothers > 0;
  const maternalSiblingsBlocked =
    hasDescendants || form.hasFather || form.hasPaternalGrandfather;
  const consanguineBlocked =
    paternalSiblingsBlocked || form.paternalBrothers > 0;

  // Track blocked heirs
  if (form.hasPaternalGrandfather && grandfatherBlocked) {
    blockedHeirs.push({ nameKey: "faraid.grandfather", blockedByKey: "faraid.blocked.father" });
  }
  if (form.hasPaternalGrandmother && paternalGrandmotherBlocked) {
    const pgmBlockerKey = form.hasMother
      ? "faraid.blocked.mother"
      : form.hasFather
      ? "faraid.blocked.father"
      : "faraid.blocked.grandfather";
    blockedHeirs.push({ nameKey: "faraid.paternalGrandmother", blockedByKey: pgmBlockerKey });
  }
  if (form.hasMaternalGrandmother && maternalGrandmotherBlocked) {
    blockedHeirs.push({ nameKey: "faraid.maternalGrandmother", blockedByKey: "faraid.blocked.mother" });
  }
  if (form.grandsons > 0 && grandsonsBlocked) {
    blockedHeirs.push({ nameKey: "faraid.grandsons", blockedByKey: "faraid.blocked.sons" });
  }
  if (form.granddaughters > 0 && granddaughtersBlocked) {
    const gdBlockerKey = form.sons > 0 ? "faraid.blocked.sons" : "faraid.blocked.daughters";
    blockedHeirs.push({ nameKey: "faraid.granddaughters", blockedByKey: gdBlockerKey });
  }
  if ((form.fullBrothers > 0 || form.fullSisters > 0) && siblingsBlocked) {
    const blockerKey = form.hasFather
      ? "faraid.blocked.father"
      : form.hasPaternalGrandfather
      ? "faraid.blocked.grandfather"
      : form.grandsons > 0
      ? "faraid.blocked.grandsons"
      : "faraid.blocked.sons";
    if (form.fullBrothers > 0)
      blockedHeirs.push({ nameKey: "faraid.fullBrothers", blockedByKey: blockerKey });
    if (form.fullSisters > 0)
      blockedHeirs.push({ nameKey: "faraid.fullSisters", blockedByKey: blockerKey });
  }
  if ((form.paternalBrothers > 0 || form.paternalSisters > 0) && paternalSiblingsBlocked) {
    const pbBlockerKey = form.hasFather
      ? "faraid.blocked.father"
      : form.hasPaternalGrandfather
      ? "faraid.blocked.grandfather"
      : form.sons > 0
      ? "faraid.blocked.sons"
      : form.grandsons > 0
      ? "faraid.blocked.grandsons"
      : "faraid.blocked.fullBrothers";
    if (form.paternalBrothers > 0)
      blockedHeirs.push({ nameKey: "faraid.paternalBrothers", blockedByKey: pbBlockerKey });
    if (form.paternalSisters > 0)
      blockedHeirs.push({ nameKey: "faraid.paternalSisters", blockedByKey: pbBlockerKey });
  }
  if ((form.maternalBrothers > 0 || form.maternalSisters > 0) && maternalSiblingsBlocked) {
    const mbBlockerKey = form.hasFather
      ? "faraid.blocked.father"
      : form.hasPaternalGrandfather
      ? "faraid.blocked.grandfather"
      : form.sons > 0
      ? "faraid.blocked.sons"
      : form.grandsons > 0
      ? "faraid.blocked.grandsons"
      : "faraid.blocked.descendants";
    if (form.maternalBrothers > 0)
      blockedHeirs.push({ nameKey: "faraid.maternalBrothers", blockedByKey: mbBlockerKey });
    if (form.maternalSisters > 0)
      blockedHeirs.push({ nameKey: "faraid.maternalSisters", blockedByKey: mbBlockerKey });
  }

  // ── Fixed-share heirs ──
  type FixedEntry = { key: string; nameKey: string; nameNum?: number; frac: number; share: string };
  const fixedEntries: FixedEntry[] = [];

  // Husband
  if (form.hasHusband) {
    const frac = hasDescendants ? 1 / 4 : 1 / 2;
    fixedEntries.push({ key: "husband", nameKey: "faraid.husband", frac, share: hasDescendants ? "1/4" : "1/2" });
  }

  // Wives
  if (form.numberOfWives > 0) {
    const totalFrac = hasDescendants ? 1 / 8 : 1 / 4;
    const baseShare = hasDescendants ? "1/8" : "1/4";
    if (form.numberOfWives === 1) {
      fixedEntries.push({ key: "wife_1", nameKey: "faraid.wife", frac: totalFrac, share: baseShare });
    } else {
      const perWife = totalFrac / form.numberOfWives;
      for (let i = 0; i < form.numberOfWives; i++) {
        fixedEntries.push({
          key: `wife_${i + 1}`,
          nameKey: "faraid.wife",
          nameNum: i + 1,
          frac: perWife,
          share: `${baseShare} ÷ ${form.numberOfWives}`,
        });
      }
    }
  }

  // Father
  let fatherIsAsabah = false;
  if (form.hasFather) {
    if (hasDescendants) {
      fixedEntries.push({ key: "father", nameKey: "faraid.father", frac: 1 / 6, share: "1/6" });
    } else {
      fatherIsAsabah = true;
    }
  }

  // Paternal Grandfather (not blocked)
  let grandfatherIsAsabah = false;
  if (form.hasPaternalGrandfather && !grandfatherBlocked) {
    if (hasDescendants) {
      fixedEntries.push({ key: "grandfather", nameKey: "faraid.grandfather", frac: 1 / 6, share: "1/6" });
    } else {
      grandfatherIsAsabah = true;
    }
  }

  // Mother
  let hasUmariyyatain = false;
  if (form.hasMother) {
    // Two or more siblings of any kind (full, paternal or maternal) reduce the
    // mother to 1/6, even when those siblings are themselves blocked.
    const totalSiblings =
      form.fullBrothers + form.fullSisters +
      form.paternalBrothers + form.paternalSisters +
      form.maternalBrothers + form.maternalSisters;
    let frac: number;
    let shareKey: string;
    if (hasDescendants || totalSiblings >= 2) {
      frac = 1 / 6;
      shareKey = "1/6";
    } else if (form.hasFather && hasSpouse) {
      frac = (1 - spouseFraction) / 3;
      shareKey = "REMAINDER_THIRD";
      hasUmariyyatain = true;
    } else {
      frac = 1 / 3;
      shareKey = "1/3";
    }
    fixedEntries.push({ key: "mother", nameKey: "faraid.mother", frac, share: shareKey });
  }

  // Daughters only (no sons) → fixed shares
  if (form.daughters > 0 && form.sons === 0) {
    const totalFrac = form.daughters === 1 ? 1 / 2 : 2 / 3;
    const perDaughter = totalFrac / form.daughters;
    const shareLabel =
      form.daughters === 1
        ? "1/2"
        : form.daughters === 2
        ? "1/3 each (2/3 total)"
        : `2/3 ÷ ${form.daughters}`;
    for (let i = 0; i < form.daughters; i++) {
      fixedEntries.push({
        key: `daughter_${i}`,
        nameKey: "faraid.daughter",
        nameNum: form.daughters === 1 ? undefined : i + 1,
        frac: perDaughter,
        share: shareLabel,
      });
    }
  }

  // Sisters only (no brothers, not blocked, no children)
  if (
    !siblingsBlocked &&
    form.fullSisters > 0 &&
    form.fullBrothers === 0 &&
    !hasDescendants
  ) {
    const totalFrac = form.fullSisters === 1 ? 1 / 2 : 2 / 3;
    const perSister = totalFrac / form.fullSisters;
    const shareLabel =
      form.fullSisters === 1
        ? "1/2"
        : form.fullSisters === 2
        ? "1/3 each (2/3 total)"
        : `2/3 ÷ ${form.fullSisters}`;
    for (let i = 0; i < form.fullSisters; i++) {
      fixedEntries.push({
        key: `sister_${i}`,
        nameKey: "faraid.fullSister",
        nameNum: form.fullSisters === 1 ? undefined : i + 1,
        frac: perSister,
        share: shareLabel,
      });
    }
  }

  // Grandmothers — share 1/6 between unblocked grandmothers
  const activePGM = form.hasPaternalGrandmother && !paternalGrandmotherBlocked;
  const activeMGM = form.hasMaternalGrandmother && !maternalGrandmotherBlocked;
  const activeGrandmothers = (activePGM ? 1 : 0) + (activeMGM ? 1 : 0);
  if (activeGrandmothers > 0) {
    const perGM = (1 / 6) / activeGrandmothers;
    const gmShare = activeGrandmothers === 2 ? "1/12" : "1/6";
    if (activePGM)
      fixedEntries.push({ key: "paternalGrandmother", nameKey: "faraid.paternalGrandmother", frac: perGM, share: gmShare });
    if (activeMGM)
      fixedEntries.push({ key: "maternalGrandmother", nameKey: "faraid.maternalGrandmother", frac: perGM, share: gmShare });
  }

  // Granddaughters (DS) — fixed share when no grandsons and not blocked
  if (form.granddaughters > 0 && !granddaughtersBlocked && form.grandsons === 0) {
    if (form.daughters === 1 && form.sons === 0) {
      // Complementary 1/6 to bring total daughters tier to 2/3
      const perGD = (1 / 6) / form.granddaughters;
      const gdShare = form.granddaughters === 1 ? "1/6" : `1/6 ÷ ${form.granddaughters}`;
      for (let i = 0; i < form.granddaughters; i++) {
        fixedEntries.push({
          key: `granddaughter_${i}`,
          nameKey: "faraid.granddaughter",
          nameNum: form.granddaughters === 1 ? undefined : i + 1,
          frac: perGD,
          share: gdShare,
        });
      }
    } else if (form.daughters === 0 && form.sons === 0) {
      // Standalone: 1 GD → 1/2; 2+ → 2/3
      const totalFrac = form.granddaughters === 1 ? 1 / 2 : 2 / 3;
      const perGD = totalFrac / form.granddaughters;
      const gdShare =
        form.granddaughters === 1
          ? "1/2"
          : form.granddaughters === 2
          ? "1/3 each (2/3 total)"
          : `2/3 ÷ ${form.granddaughters}`;
      for (let i = 0; i < form.granddaughters; i++) {
        fixedEntries.push({
          key: `granddaughter_${i}`,
          nameKey: "faraid.granddaughter",
          nameNum: form.granddaughters === 1 ? undefined : i + 1,
          frac: perGD,
          share: gdShare,
        });
      }
    }
  }

  // Paternal Sisters (PS) — fixed share when no paternal brothers, not blocked, no children
  if (!paternalSiblingsBlocked && form.paternalSisters > 0 && form.paternalBrothers === 0 && !hasChildren && !hasGrandchildren) {
    if (form.fullSisters === 1 && form.fullBrothers === 0) {
      // Complementary 1/6 alongside 1 full sister
      const perPS = (1 / 6) / form.paternalSisters;
      const psShare = form.paternalSisters === 1 ? "1/6" : `1/6 ÷ ${form.paternalSisters}`;
      for (let i = 0; i < form.paternalSisters; i++) {
        fixedEntries.push({
          key: `paternalSister_${i}`,
          nameKey: "faraid.paternalSister",
          nameNum: form.paternalSisters === 1 ? undefined : i + 1,
          frac: perPS,
          share: psShare,
        });
      }
    } else if (form.fullSisters === 0 && form.fullBrothers === 0) {
      // Standalone: 1 PS → 1/2; 2+ → 2/3
      const totalFrac = form.paternalSisters === 1 ? 1 / 2 : 2 / 3;
      const perPS = totalFrac / form.paternalSisters;
      const psShare =
        form.paternalSisters === 1
          ? "1/2"
          : form.paternalSisters === 2
          ? "1/3 each (2/3 total)"
          : `2/3 ÷ ${form.paternalSisters}`;
      for (let i = 0; i < form.paternalSisters; i++) {
        fixedEntries.push({
          key: `paternalSister_${i}`,
          nameKey: "faraid.paternalSister",
          nameNum: form.paternalSisters === 1 ? undefined : i + 1,
          frac: perPS,
          share: psShare,
        });
      }
    }
  }

  // Maternal siblings (MB + MS) — fixed 1/6 (one) or 1/3 (two+), split equally
  if (!maternalSiblingsBlocked) {
    const totalMaternalSiblings = form.maternalBrothers + form.maternalSisters;
    if (totalMaternalSiblings > 0) {
      const poolFrac = totalMaternalSiblings === 1 ? 1 / 6 : 1 / 3;
      const perSibling = poolFrac / totalMaternalSiblings;
      const mShare = totalMaternalSiblings === 1 ? (poolFrac === 1 / 6 ? "1/6" : "1/3") : `${totalMaternalSiblings === 2 ? "1/3" : "1/3"} ÷ ${totalMaternalSiblings}`;
      for (let i = 0; i < form.maternalBrothers; i++) {
        fixedEntries.push({
          key: `maternalBrother_${i}`,
          nameKey: "faraid.maternalBrother",
          nameNum: form.maternalBrothers === 1 ? undefined : i + 1,
          frac: perSibling,
          share: mShare,
        });
      }
      for (let i = 0; i < form.maternalSisters; i++) {
        fixedEntries.push({
          key: `maternalSister_${i}`,
          nameKey: "faraid.maternalSister",
          nameNum: form.maternalSisters === 1 ? undefined : i + 1,
          frac: perSibling,
          share: mShare,
        });
      }
    }
  }

  // ── Awl check ─────────────────────────────────────────────────────────────
  const fixedTotal = fixedEntries.reduce((s, e) => s + e.frac, 0);
  const hasAwl = fixedTotal > 1 + 1e-9;
  const awlFactor = hasAwl ? fixedTotal : 1;

  // Build fixed ComputedHeirs
  for (const e of fixedEntries) {
    const effectiveFrac = e.frac / awlFactor;
    const amount = net * effectiveFrac;
    heirs.push({
      key: e.key,
      nameKey: e.nameKey,
      nameNum: e.nameNum,
      share: e.share + (hasAwl ? ` (REDUCED)` : ""),
      fraction: effectiveFrac,
      amount,
      percentage: effectiveFrac * 100,
      type: "fixed",
    });
  }

  // ── Asabah (residual) ─────────────────────────────────────────────────────
  const fixedAmountTotal = heirs.reduce((s, h) => s + h.amount, 0);
  let remaining = net - fixedAmountTotal;

  if (form.sons > 0) {
    // Sons + daughters share remainder 2:1
    const totalParts = form.sons * 2 + form.daughters;
    for (let i = 0; i < form.sons; i++) {
      const amount = (remaining * 2) / totalParts;
      heirs.push({
        key: `son_${i}`,
        nameKey: "faraid.son",
        nameNum: form.sons === 1 ? undefined : i + 1,
        share: "asabah (2:1)",
        fraction: amount / net,
        amount,
        percentage: (amount / net) * 100,
        type: "asabah",
      });
    }
    for (let i = 0; i < form.daughters; i++) {
      const amount = remaining / totalParts;
      heirs.push({
        key: `daughter_asabah_${i}`,
        nameKey: "faraid.daughter",
        nameNum: form.daughters === 1 ? undefined : i + 1,
        share: "asabah (1:2)",
        fraction: amount / net,
        amount,
        percentage: (amount / net) * 100,
        type: "asabah",
      });
    }
    remaining = 0;
  } else if (form.grandsons > 0 && !grandsonsBlocked) {
    // Grandsons + granddaughters share remainder 2:1
    const gdAsabah = !granddaughtersBlocked ? form.granddaughters : 0;
    const totalParts = form.grandsons * 2 + gdAsabah;
    for (let i = 0; i < form.grandsons; i++) {
      const amount = (remaining * 2) / totalParts;
      heirs.push({
        key: `grandson_${i}`,
        nameKey: "faraid.grandson",
        nameNum: form.grandsons === 1 ? undefined : i + 1,
        share: "asabah (2:1)",
        fraction: amount / net,
        amount,
        percentage: (amount / net) * 100,
        type: "asabah",
      });
    }
    if (gdAsabah > 0) {
      for (let i = 0; i < gdAsabah; i++) {
        const amount = remaining / totalParts;
        heirs.push({
          key: `granddaughter_asabah_${i}`,
          nameKey: "faraid.granddaughter",
          nameNum: gdAsabah === 1 ? undefined : i + 1,
          share: "asabah (1:2)",
          fraction: amount / net,
          amount,
          percentage: (amount / net) * 100,
          type: "asabah",
        });
      }
    }
    remaining = 0;
  } else if (hasDescendants && (form.hasFather || (form.hasPaternalGrandfather && !grandfatherBlocked))) {
    // Only female descendants remain: father (or grandfather) takes 1/6 plus the residue.
    if (remaining > 0.001) {
      const ancestorKey = form.hasFather ? "father" : "grandfather";
      const idx = heirs.findIndex((h) => h.key === ancestorKey);
      if (idx >= 0) {
        heirs[idx].amount += remaining;
        heirs[idx].fraction = heirs[idx].amount / net;
        heirs[idx].percentage = heirs[idx].fraction * 100;
        heirs[idx].share = "SIXTH_PLUS_RESIDUAL";
        heirs[idx].type = "fixed+asabah";
        remaining = 0;
      }
    }
  } else if (fatherIsAsabah) {
    heirs.push({
      key: "father_asabah",
      nameKey: "faraid.father",
      share: "asabah",
      fraction: remaining / net,
      amount: remaining,
      percentage: (remaining / net) * 100,
      type: "asabah",
    });
    remaining = 0;
  } else if (grandfatherIsAsabah) {
    heirs.push({
      key: "grandfather_asabah",
      nameKey: "faraid.grandfather",
      share: "asabah",
      fraction: remaining / net,
      amount: remaining,
      percentage: (remaining / net) * 100,
      type: "asabah",
    });
    remaining = 0;
  } else if (!siblingsBlocked && form.fullBrothers > 0) {
    // Brothers + sisters as asabah (2:1)
    const totalParts = form.fullBrothers * 2 + form.fullSisters;
    for (let i = 0; i < form.fullBrothers; i++) {
      const amount = (remaining * 2) / totalParts;
      heirs.push({
        key: `brother_${i}`,
        nameKey: "faraid.fullBrother",
        nameNum: form.fullBrothers === 1 ? undefined : i + 1,
        share: "asabah (2:1)",
        fraction: amount / net,
        amount,
        percentage: (amount / net) * 100,
        type: "asabah",
      });
    }
    for (let i = 0; i < form.fullSisters; i++) {
      const amount = remaining / totalParts;
      heirs.push({
        key: `sister_asabah_${i}`,
        nameKey: "faraid.fullSister",
        nameNum: form.fullSisters === 1 ? undefined : i + 1,
        share: "asabah (1:2)",
        fraction: amount / net,
        amount,
        percentage: (amount / net) * 100,
        type: "asabah",
      });
    }
    remaining = 0;
  } else if (!siblingsBlocked && form.fullSisters > 0 && form.fullBrothers === 0 && (form.daughters > 0 || form.granddaughters > 0)) {
    // Sisters take the residue alongside daughters or a son's daughters (asabah ma'al ghair)
    for (let i = 0; i < form.fullSisters; i++) {
      const amount = remaining / form.fullSisters;
      heirs.push({
        key: `sister_asabah_${i}`,
        nameKey: "faraid.fullSister",
        nameNum: form.fullSisters === 1 ? undefined : i + 1,
        share: "asabah bil-ghair",
        fraction: amount / net,
        amount,
        percentage: (amount / net) * 100,
        type: "asabah",
      });
    }
    remaining = 0;
  } else if (!paternalSiblingsBlocked && form.paternalBrothers > 0) {
    // Paternal brothers + paternal sisters as asabah (2:1)
    const totalParts = form.paternalBrothers * 2 + form.paternalSisters;
    for (let i = 0; i < form.paternalBrothers; i++) {
      const amount = (remaining * 2) / totalParts;
      heirs.push({
        key: `paternalBrother_${i}`,
        nameKey: "faraid.paternalBrother",
        nameNum: form.paternalBrothers === 1 ? undefined : i + 1,
        share: "asabah (2:1)",
        fraction: amount / net,
        amount,
        percentage: (amount / net) * 100,
        type: "asabah",
      });
    }
    for (let i = 0; i < form.paternalSisters; i++) {
      const amount = remaining / totalParts;
      heirs.push({
        key: `paternalSister_asabah_${i}`,
        nameKey: "faraid.paternalSister",
        nameNum: form.paternalSisters === 1 ? undefined : i + 1,
        share: "asabah (1:2)",
        fraction: amount / net,
        amount,
        percentage: (amount / net) * 100,
        type: "asabah",
      });
    }
    remaining = 0;
  } else if (!paternalSiblingsBlocked && form.paternalSisters > 0 && form.paternalBrothers === 0 && (form.daughters > 0 || form.granddaughters > 0)) {
    // Paternal sisters become asabah bil-ghair when daughters/granddaughters exist
    for (let i = 0; i < form.paternalSisters; i++) {
      const amount = remaining / form.paternalSisters;
      heirs.push({
        key: `paternalSister_asabah_${i}`,
        nameKey: "faraid.paternalSister",
        nameNum: form.paternalSisters === 1 ? undefined : i + 1,
        share: "asabah bil-ghair",
        fraction: amount / net,
        amount,
        percentage: (amount / net) * 100,
        type: "asabah",
      });
    }
    remaining = 0;
  } else if (!consanguineBlocked && form.hasConsanguineMale) {
    heirs.push({
      key: "consanguineMale",
      nameKey: "faraid.consanguineMale",
      share: "asabah",
      fraction: remaining / net,
      amount: remaining,
      percentage: (remaining / net) * 100,
      type: "asabah",
    });
    remaining = 0;
  }

  const undistributed = remaining > 0.001 ? remaining : 0;

  return { heirs, blockedHeirs, netEstate: net, hasAwl, awlFactor, undistributed, hasUmariyyatain };
}

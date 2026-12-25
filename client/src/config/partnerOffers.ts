// Partner (affiliate) offers shown beside a calculator's result.
//
// PLACEHOLDER: every slot is empty on purpose. Nothing renders until an offer
// is added here, so the live site shows no empty boxes or dead links.
//
// To switch a slot on:
//   1. Join the network (Involve Asia for UOB, Versa and RinggitPlus offers)
//      and get the campaign approved. That sign-up is the site owner's to do.
//   2. Paste the tracking link from the network dashboard into `href`.
//   3. Keep the wording factual: no "guaranteed return" claims (a Versa rule).
// Links render with rel="sponsored nofollow noopener" and a visible disclosure.

import type { Locale } from "@/lib/i18n";

export type PartnerSlot = "fd" | "asb" | "taxrelief" | "savings" | "bonus";

export interface PartnerOffer {
  id: string;
  /** Network the link comes from, for bookkeeping. */
  network: "involve-asia" | "indoleads" | "direct";
  title: Record<Locale, string>;
  body: Record<Locale, string>;
  cta: Record<Locale, string>;
  /** Tracking link from the network dashboard. */
  href: string;
}

export const PARTNER_OFFERS: Record<PartnerSlot, PartnerOffer[]> = {
  // Planned: UOB savings account (RM35 per new account) and Versa on Involve Asia.
  fd: [],
  // Planned: a "park the dividend" savings or money-market offer.
  asb: [],
  // Planned: a PRS provider or an insurer's medical check-up offer, if one is approved.
  taxrelief: [],
  // Planned: the same savings account offer as the FD slot (UOB, RM35 per new account).
  savings: [],
  // Planned: the same savings account offer, for "where to park the bonus".
  bonus: [],
};

export function offersFor(slot: PartnerSlot): PartnerOffer[] {
  return PARTNER_OFFERS[slot].filter((offer) => offer.href.startsWith("https://"));
}

export const PARTNER_DISCLOSURE: Record<Locale, string> = {
  en: "Partner link: HelloKalku may earn a fee if you open an account. It doesn't change the numbers above.",
  ms: "Pautan rakan kongsi: HelloKalku mungkin menerima bayaran jika anda membuka akaun. Ia tidak mengubah angka di atas.",
  id: "Tautan mitra: HelloKalku mungkin menerima komisi jika Anda membuka akun. Ini tidak mengubah angka di atas.",
};

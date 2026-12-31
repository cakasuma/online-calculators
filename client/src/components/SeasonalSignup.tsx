import { Mail } from "lucide-react";
import { LeadCaptureCard } from "@/components/LeadCaptureCard";
import { useLocale } from "@/hooks/use-locale";
import type { TranslationKey } from "@/lib/i18n";

/** The money pages that carry a sign-up beside their (partner) offer slot. */
export type SeasonalPage = "yearend" | "fd" | "asb" | "bonus" | "savings" | "zakatincome";

const INTENT: Record<SeasonalPage, "reminder" | "newsletter"> = {
  yearend: "reminder",
  fd: "newsletter",
  asb: "reminder",
  bonus: "newsletter",
  savings: "reminder",
  zakatincome: "reminder",
};

/**
 * Email sign-up shown under a money page's result. Copy lives in i18n under
 * `seasonal.lead.<page>.*`; sign-ups go to /api/leads like every other form.
 */
export function SeasonalSignup({
  page,
  getContext,
}: {
  page: SeasonalPage;
  getContext?: () => Record<string, unknown>;
}) {
  const { t } = useLocale();
  const key = (part: string) => `seasonal.lead.${page}.${part}` as TranslationKey;
  return (
    <LeadCaptureCard
      calculator={page}
      intent={INTENT[page]}
      source={`seasonal-${page}`}
      icon={<Mail className="w-4 h-4 text-primary" />}
      title={t(key("title"))}
      description={t(key("desc"))}
      ctaLabel={t(key("cta"))}
      disclaimer={t("lead.privacy")}
      getContext={getContext}
    />
  );
}

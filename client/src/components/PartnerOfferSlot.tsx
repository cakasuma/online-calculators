import { ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/hooks/use-locale";
import { track } from "@/lib/analytics";
import { offersFor, PARTNER_DISCLOSURE, type PartnerSlot } from "@/config/partnerOffers";

/** Renders the partner offers for a slot, or nothing while the slot is empty. */
export function PartnerOfferSlot({ slot }: { slot: PartnerSlot }) {
  const { locale } = useLocale();
  const offers = offersFor(slot);
  if (offers.length === 0) return null;

  return (
    <Card className="rounded-xl shadow-sm min-w-0" data-partner-slot={slot}>
      <CardContent className="space-y-3 p-4 sm:p-6">
        {offers.map((offer) => (
          <a
            key={offer.id}
            href={offer.href}
            target="_blank"
            rel="sponsored nofollow noopener"
            onClick={() => track("partner_offer_click", { slot, offer: offer.id })}
            className="block rounded-xl bg-muted/50 px-4 py-3 hover:bg-muted"
          >
            <span className="flex items-center justify-between gap-3">
              <span className="font-semibold">{offer.title[locale]}</span>
              <ExternalLink className="h-4 w-4 flex-shrink-0 text-muted-foreground" aria-hidden="true" />
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">{offer.body[locale]}</span>
            <span className="mt-2 inline-block text-sm font-medium text-primary">{offer.cta[locale]}</span>
          </a>
        ))}
        <p className="text-xs text-muted-foreground">{PARTNER_DISCLOSURE[locale]}</p>
      </CardContent>
    </Card>
  );
}

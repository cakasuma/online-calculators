import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/hooks/use-locale";
import { track } from "@/lib/analytics";
import {
  BOARD_RATES_CHECKED_ON,
  FD_BOARD_RATES,
  FD_TENURES,
  bestBoardRate,
  boardRateInterest,
  formatRateDate,
  type FdTenure,
} from "@/lib/fdBoardRates";

const COPY = {
  title: {
    en: "Fixed deposit board rates this month",
    ms: "Kadar papan simpanan tetap bulan ini",
    id: "Suku bunga papan deposito bulan ini",
  },
  subtitle: {
    en: "Conventional FD rates from each bank's own rate page, without promotions.",
    ms: "Kadar FD konvensional daripada halaman kadar setiap bank, tanpa promosi.",
    id: "Suku bunga deposito konvensional dari halaman resmi setiap bank, tanpa promo.",
  },
  tenure: { en: "Tenure", ms: "Tempoh", id: "Tenor" },
  months: { en: "mo", ms: "bln", id: "bln" },
  bank: { en: "Bank", ms: "Bank", id: "Bank" },
  rate: { en: "Rate p.a.", ms: "Kadar setahun", id: "Bunga per tahun" },
  interest: { en: "Interest on", ms: "Faedah atas", id: "Bunga atas" },
  effective: { en: "Effective", ms: "Berkuat kuasa", id: "Berlaku" },
  use: { en: "Use rate", ms: "Guna kadar", id: "Pakai" },
  best: { en: "Highest", ms: "Tertinggi", id: "Tertinggi" },
  checked: {
    en: "Checked against each bank's page on",
    ms: "Disemak dengan halaman setiap bank pada",
    id: "Dicek dengan halaman setiap bank pada",
  },
  note: {
    en: "Banks change rates without notice and often run promotions above these board rates. Confirm with the bank before you place money.",
    ms: "Bank boleh menukar kadar tanpa notis dan kerap menawarkan promosi melebihi kadar papan ini. Sahkan dengan bank sebelum membuat simpanan.",
    id: "Bank dapat mengubah suku bunga tanpa pemberitahuan dan sering memberi promo di atas suku bunga ini. Pastikan ke bank sebelum menyimpan dana.",
  },
} as const;

const money2 = (value: number) =>
  new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR", maximumFractionDigits: 2 }).format(value);

interface Props {
  /** Principal from the calculator, used for the interest column. */
  principal: number;
  /** Fills the calculator with a bank's rate and the chosen tenure. */
  onUseRate?: (rate: number, tenureMonths: FdTenure) => void;
}

export function FdRatesTable({ principal, onUseRate }: Props) {
  const { locale } = useLocale();
  const [tenure, setTenure] = useState<FdTenure>(12);
  const best = bestBoardRate(tenure);
  const rows = [...FD_BOARD_RATES].sort((a, b) => b.rates[tenure] - a.rates[tenure]);
  const amount = principal > 0 ? principal : 10000;

  return (
    <Card className="rounded-xl shadow-sm min-w-0" data-testid="fd-board-rates">
      <CardContent className="space-y-4 p-4 sm:p-6 min-w-0">
        <div>
          <h2 className="text-xl font-semibold">{COPY.title[locale]}</h2>
          <p className="text-sm text-muted-foreground">{COPY.subtitle[locale]}</p>
        </div>

        <div role="group" aria-label={COPY.tenure[locale]} className="flex flex-wrap gap-2">
          {FD_TENURES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setTenure(m)}
              aria-pressed={m === tenure}
              className={`min-h-10 rounded-lg border px-3 text-sm font-medium transition-colors ${
                m === tenure ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
              }`}
            >
              {m} {COPY.months[locale]}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-2 pr-3 font-medium">{COPY.bank[locale]}</th>
                <th className="py-2 pr-3 font-medium text-right">{COPY.rate[locale]}</th>
                <th className="py-2 pr-3 font-medium text-right">
                  {COPY.interest[locale]} {money2(amount)}
                </th>
                <th className="py-2 pr-3 font-medium">{COPY.effective[locale]}</th>
                <th className="py-2" aria-hidden="true" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const rate = row.rates[tenure];
                const isBest = best !== null && rate === best.rate;
                return (
                  <tr key={row.bank} className="border-b last:border-0">
                    <td className="py-2.5 pr-3">
                      <a href={row.sourceUrl} target="_blank" rel="noopener" className="font-medium hover:underline">
                        {row.bank}
                      </a>
                      {isBest && (
                        <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                          {COPY.best[locale]}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">{rate.toFixed(2)}%</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{money2(boardRateInterest(amount, rate, tenure))}</td>
                    <td className="py-2.5 pr-3 text-muted-foreground">{formatRateDate(row.effectiveFrom, locale)}</td>
                    <td className="py-2.5 text-right">
                      {onUseRate && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-lg"
                          onClick={() => {
                            track("fd_board_rate_use", { bank: row.bank, tenure, rate });
                            onUseRate(rate, tenure);
                          }}
                        >
                          {COPY.use[locale]}
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-muted-foreground">
          {COPY.checked[locale]} {formatRateDate(BOARD_RATES_CHECKED_ON, locale)}. {COPY.note[locale]}
        </p>
      </CardContent>
    </Card>
  );
}

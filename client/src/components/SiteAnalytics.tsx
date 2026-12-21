import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/react";
import { CF_ANALYTICS_TOKEN, HOSTING } from "@/config/hosting";

const CF_BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";

/** Cookie-free page-view analytics for whichever host served this build. */
export function SiteAnalytics() {
  useEffect(() => {
    if (HOSTING !== "cloudflare" || !CF_ANALYTICS_TOKEN || !import.meta.env.PROD) return;
    if (document.querySelector(`script[src="${CF_BEACON_SRC}"]`)) return;
    const s = document.createElement("script");
    s.defer = true;
    s.src = CF_BEACON_SRC;
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_ANALYTICS_TOKEN, spa: true }));
    document.head.appendChild(s);
  }, []);

  return HOSTING === "vercel" ? <Analytics /> : null;
}

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Vercel Analytics only works on Vercel. On Cloudflare, use Cloudflare Web
// Analytics (enabled in the Cloudflare dashboard, no code needed).
export function SiteAnalytics() {
  if (!process.env.VERCEL) return null;
  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}

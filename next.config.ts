import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

import removedHistorySlugs from "./scripts/history/data/removed-slugs.json";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // yourday.jewishoriginal.com is this same site, opening on the shop.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "yourday.jewishoriginal.com" }],
          destination: "/your-day",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // The Sanity editor is hosted by Sanity, not by this site.
      {
        source: "/admin/:path*",
        destination:
          "https://www.sanity.io/@o5gjjlw30/studio/wr4ppcim8un1ijkepqpuiasi/default/admin",
        permanent: false,
      },
      // Pages retired in December 2026, and addresses people guess.
      ...Object.entries({
        "/explore": "/history",
        "/news": "/history",
        "/events": "/history",
        "/podcasts/the-two-tall-jews-show": "/podcasts",
        "/originals": "/about",
        "/originals/:slug": "/about",
        "/topics": "/history#browse",
        "/regions": "/history#browse",
        "/eras/:slug": "/history",
        "/people/:slug": "/history",
        "/places/:slug": "/history",
        "/organizations/:slug": "/history",
        "/podcast": "/podcasts",
        "/on-this-day": "/history",
        "/contact": "/about",
        "/donate": "/support",
      }).map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
      // Jewish Today is its own site, at a temporary address for now.
      {
        source: "/today",
        destination: "https://today.jewishoriginal.com",
        permanent: false,
      },
      {
        source: "/day",
        destination: "https://yourday.jewishoriginal.com",
        permanent: false,
      },
      // The Timeline is its own site.
      {
        source: "/timeline",
        destination: "https://timeline.jewishoriginal.com",
        permanent: false,
      },
      // History entries removed when the archive was rebuilt from the
      // founder CSV (written by scripts/history/import-founder-csv.ts).
      ...(removedHistorySlugs as string[]).map((slug) => ({
        source: `/history/${slug}`,
        destination: "/history",
        permanent: true,
      })),
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "d3t3ozftmdmh3i.cloudfront.net",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
    ],
  },
};

export default nextConfig;

initOpenNextCloudflareForDev();

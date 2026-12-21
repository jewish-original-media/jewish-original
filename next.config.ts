import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

import removedHistorySlugs from "./scripts/history/data/removed-slugs.json";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    // The Sanity Studio is hosted by Sanity, not by this site.
    return [
      {
        source: "/admin/:path*",
        destination: "https://jewishoriginal.sanity.studio/:path*",
        permanent: false,
      },
      // "Living archive" and "Current" were retired: search lives on History.
      {
        source: "/explore",
        has: [{ type: "query", key: "view", value: "current" }],
        destination: "/today",
        permanent: true,
      },
      { source: "/explore", destination: "/history", permanent: true },
      // AI-written sample essays from the first build, retired December 2026.
      ...["our-path-forward", "what-drives-us"].map((slug) => ({
        source: `/originals/${slug}`,
        destination: "/about",
        permanent: false,
      })),
      // The News page was retired December 2026. Today still shows headlines.
      { source: "/news", destination: "/today", permanent: false },
      { source: "/originals", destination: "/about", permanent: false },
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

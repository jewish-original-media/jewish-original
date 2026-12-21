import type { Metadata, Viewport } from "next";
import { Frank_Ruhl_Libre, Jost, Libre_Baskerville } from "next/font/google";

import { buildPageMetadata } from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";

import "./globals.css";
import "./jom.css";

const sans = Jost({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-jost",
  display: "swap",
});

const serif = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-libre-baskerville",
  display: "swap",
});

const hebrew = Frank_Ruhl_Libre({
  subsets: ["hebrew"],
  weight: "500",
  variable: "--font-hebrew",
  display: "swap",
  preload: false,
});

const home = buildPageMetadata({
  title: siteConfig.name,
  description: siteConfig.description,
  path: "/",
});

export const metadata: Metadata = {
  ...home,
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.shortName}`,
  },
  applicationName: siteConfig.name,
  // Proves to Google Search Console that the site is ours. Keep it.
  verification: { google: "9m-3JSp73TJkgm3AKH-giUWYhEQr2k1tauyOwzgV2fY" },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#fffdf9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${hebrew.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>{children}</body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Frank_Ruhl_Libre, Jost, Libre_Baskerville } from "next/font/google";

import { SiteAnalytics } from "@/components/analytics/providers";
import { isPreviewDeployment } from "@/lib/seo/site";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  category: "Jewish history and culture",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
  robots: isPreviewDeployment()
    ? { index: false, follow: false }
    : { index: true, follow: true },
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
      <body>
        {children}
        <SiteAnalytics />
      </body>
    </html>
  );
}

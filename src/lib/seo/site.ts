import type { Metadata } from "next";

import { siteConfig } from "@/lib/site";

/** 1200x630 cards in public/og, drawn by scripts/art/share_images.py. */
export const SHARE_IMAGES = {
  home: { url: "/og/home.jpg", alt: "Jewish Original Media" },
  history: { url: "/og/history.jpg", alt: "On This Day in Jewish History" },
  podcasts: { url: "/og/podcasts.jpg", alt: "The Two Tall Jews Show" },
} as const;

type ShareImage = { url: string; alt: string };

const ORGANIZATION_ID = `${siteConfig.url}/#organization`;

export function isPreviewDeployment() {
  return process.env.DEPLOY_ENV === "preview";
}

/** Points other structured data at the organization described on every page. */
export const publisherJsonLd = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: siteConfig.name,
  url: siteConfig.url,
};

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    ...publisherJsonLd,
    alternateName: siteConfig.shortName,
    legalName: siteConfig.legalName,
    logo: `${siteConfig.url}/brand/icon-512.png`,
    email: siteConfig.email,
    description: siteConfig.description,
    founder: ["Meyer Grunberg", "Isaac Simon"].map((name) => ({
      "@type": "Person",
      name,
    })),
    sameAs: siteConfig.social.map((profile) => profile.href),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    url: siteConfig.url,
    description: siteConfig.description,
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function breadcrumbJsonLd(
  items: readonly { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path === "/" ? "" : item.path}`,
    })),
  };
}

export type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  /** Use the title as written, without "| Jewish Original" after it. */
  absolute?: boolean;
  image?: ShareImage;
  type?: "website" | "article";
};

/** Every page's title, description, address and share card come from here. */
export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const { title, description, path } = input;
  const image = input.image ?? SHARE_IMAGES.home;
  return {
    title: input.absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    robots: {
      index: input.index !== false && !isPreviewDeployment(),
      follow: true,
    },
    openGraph: {
      type: input.type ?? "website",
      locale: "en_US",
      siteName: siteConfig.name,
      title,
      description,
      url: path,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

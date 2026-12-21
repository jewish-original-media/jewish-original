import type { MetadataRoute } from "next";

import { isPreviewDeployment } from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (isPreviewDeployment()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}

import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms",
  description:
    "The plain-language terms for reading, sharing and supporting Jewish Original Media.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="j">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms", path: "/terms" },
        ])}
      />
      <header className="j-story-head j-sand">
        <h1 className="j-h1">Terms</h1>
        <p className="j-italic j-lead">In plain words.</p>
      </header>
      <div className="j-pad">
        <div className="j-plain">
          <h2>Who we are</h2>
          <p>
            This site is run by {siteConfig.legalName}, a for-profit company.
          </p>
          <h2>Our stories</h2>
          <p>
            Read them, link to them, share them with your family and your class.
            The writing, artwork and recordings belong to {siteConfig.legalName}{" "}
            or to the people who made them, so please ask before you republish
            them.
          </p>
          <h2>Supporting us</h2>
          <p>
            When you support us you are helping a business make its work. It is
            not a charitable donation and it is not tax deductible. Payments are
            taken by Stripe. To change or stop a monthly gift, or if something
            went wrong with a payment, write to us.
          </p>
          <h2>Sponsors</h2>
          <p>
            Sponsorship does not decide what we write. Dedications are always
            labeled.
          </p>
          <h2>Mistakes</h2>
          <p>
            We work hard to get history right, and sometimes we will get
            something wrong. Tell us and we will fix it.
          </p>
          <h2>Write to us</h2>
          <p>
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>. How
            we handle your information is on the{" "}
            <Link href="/privacy">privacy page</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

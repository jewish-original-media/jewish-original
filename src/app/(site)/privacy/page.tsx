import type { Metadata } from "next";

import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy",
  description:
    "What Jewish Original Media collects and what it does not: email signup, payments, and simple visit counts.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="j">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy", path: "/privacy" },
        ])}
      />
      <header className="j-story-head j-sand">
        <h1 className="j-h1">Privacy</h1>
        <p className="j-italic j-lead">
          We keep as little about you as we can.
        </p>
      </header>
      <div className="j-pad">
        <div className="j-plain">
          <h2>No ads, no accounts</h2>
          <p>
            This site has no advertising, no marketing cookies, and nothing to
            log in to.
          </p>
          <h2>Our emails</h2>
          <p>
            Our signup form is run by beehiiv. If you sign up, beehiiv stores
            your email address for us so we can write to you. Every email has a
            link to leave the list.
          </p>
          <h2>Payments</h2>
          <p>
            Payments are taken on Stripe’s own pages, so we never see your card
            number. Stripe and beehiiv each handle your information under their
            own privacy policy.
          </p>
          <h2>Counting visits</h2>
          <p>
            We use Cloudflare Web Analytics to see how many people visit and how
            fast the pages load. It does not use cookies.
          </p>
          <h2>Our welcome</h2>
          <p>
            Your browser keeps a small note that you have seen our welcome, so
            we don’t show it to you twice. The note stays with you.
          </p>
          <h2>Videos</h2>
          <p>
            Podcast videos come from YouTube. The player loads only when you
            press play.
          </p>
          <h2>Ask us anything</h2>
          <p>
            Write to{" "}
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>. This
            site is run by {siteConfig.legalName}.
          </p>
        </div>
      </div>
    </div>
  );
}

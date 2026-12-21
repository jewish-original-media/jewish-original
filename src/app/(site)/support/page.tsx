import type { Metadata } from "next";
import Image from "next/image";

import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/site/button";
import { GiftPicker } from "@/components/support/gift-picker";
import { FOUNDER_PHOTOS } from "@/content/media/public-assets";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";
import {
  supportInquiryMailto,
  type SupportInquiryOffer,
} from "@/lib/support/inquiry";

export const metadata: Metadata = buildPageMetadata({
  title: "Support Jewish Original",
  description:
    "Help Jewish Original tell the story of our people: the daily history, the Timeline, the podcast and the games.",
  path: "/support",
});

const SPONSOR: ReadonlyArray<{
  offer: SupportInquiryOffer;
  price: string;
  title: string;
  copy: string;
}> = [
  {
    offer: "day-in-jewish-history",
    price: "$360",
    title: "A day in Jewish history",
    copy: "Dedicate a date on the calendar in honor or in memory of someone you love.",
  },
  {
    offer: "podcast-episode",
    price: "$180",
    title: "A podcast episode",
    copy: "Your name or dedication on an episode of The Two Tall Jews Show.",
  },
  {
    offer: "social-post",
    price: "$36",
    title: "A social post",
    copy: "A dedication on one post, on a date we choose together.",
  },
];

export default function SupportPage() {
  return (
    <div className="j">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Support", path: "/support" },
        ])}
      />
      <section className="j-pad j-navy">
        <div className="j-split" style={{ alignItems: "flex-start" }}>
          <div className="j-stack">
            <h1 className="j-h1">Help us tell the story</h1>
            <p className="j-italic j-lead">
              Every story takes research, writing and care, and every one is
              free to read. If our work means something to you, you can help it
              grow.
            </p>
          </div>
          <GiftPicker />
        </div>
      </section>

      <section className="j-pad" id="sponsor">
        <div className="j-row">
          <h2 className="j-h2">Dedicate something</h2>
          <p className="j-copy" style={{ maxWidth: "36ch" }}>
            In memory, in honor, or in celebration. Write to us and we’ll agree
            on the date and the words before you pay.
          </p>
        </div>
        <div className="j-cards">
          {SPONSOR.map((item) => (
            <a
              className="j-card"
              href={supportInquiryMailto(item.offer)}
              key={item.offer}
            >
              <span className="j-stack" style={{ gap: 12 }}>
                <span className="j-h2">{item.price}</span>
                <span className="j-card__title">{item.title}</span>
                <span>{item.copy}</span>
              </span>
              <span className="j-italic">Write to us</span>
            </a>
          ))}
        </div>
      </section>

      <section style={{ padding: "0 var(--j-pad) var(--j-block)" }}>
        <div className="j-split">
          <div className="j-photo">
            <Image
              alt={FOUNDER_PHOTOS.tefillin.alt}
              fill
              sizes="(max-width: 820px) 100vw, 50vw"
              src={FOUNDER_PHOTOS.tefillin.src}
            />
          </div>
          <div className="j-stack">
            <h2 className="j-h2">Build something with us</h2>
            <p className="j-copy">
              Schools, communities, businesses and families: if you have a
              bigger idea, let’s talk about it.
            </p>
            <Button href={supportInquiryMailto("custom")}>
              Start a conversation
            </Button>
            <p className="j-small">
              Or write any time to{" "}
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>.
            </p>
          </div>
        </div>
        <p className="j-small j-fineprint">
          {siteConfig.legalName} is a for-profit business. Payments are not
          charitable contributions and are not tax deductible. Dedications are
          always labeled and never change the history we publish.
        </p>
      </section>
    </div>
  );
}

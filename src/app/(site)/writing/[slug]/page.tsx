import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/json-ld";
import { PieceCard } from "@/components/site/piece-card";
import {
  formatPublished,
  getWritingPiece,
  WRITING_AUTHOR,
  WRITING_PIECES,
} from "@/content/writing/pieces";
import { describe } from "@/lib/seo/describe";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  publisherJsonLd,
} from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";

type WritingPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return WRITING_PIECES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: WritingPageProps): Promise<Metadata> {
  const piece = getWritingPiece((await params).slug);
  if (!piece) return {};
  return buildPageMetadata({
    title: piece.title,
    description: describe(piece.body.slice(0, 2).join(" ")),
    path: `/writing/${piece.slug}`,
    type: "article",
  });
}

export default async function WritingPage({ params }: WritingPageProps) {
  const piece = getWritingPiece((await params).slug);
  if (!piece) notFound();
  const closing = piece.body.at(-1);

  return (
    <div className="j">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: piece.title,
          description: describe(piece.body.slice(0, 2).join(" ")),
          url: `${siteConfig.url}/writing/${piece.slug}`,
          datePublished: piece.published,
          author: { "@type": "Person", name: WRITING_AUTHOR },
          publisher: publisherJsonLd,
          image: `${siteConfig.url}${piece.image ?? "/og/home.jpg"}`,
        }}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Jewish Original", path: "/" },
          { name: piece.title, path: `/writing/${piece.slug}` },
        ])}
      />
      <article>
        <header className="j-pad j-sand">
          <div className="j-split">
            <div className="j-stack">
              <p className="j-date">{piece.occasion}</p>
              <h1 className="j-h1">{piece.title}</h1>
              <p>
                <strong style={{ fontWeight: 500 }}>{WRITING_AUTHOR}</strong>
                <br />
                {formatPublished(piece.published)}
              </p>
            </div>
            {piece.image ? (
              <Image
                alt="Poster illustration of a lit chanukiah in an arched stone window at night"
                className="j-window"
                height={1240}
                priority
                sizes="(max-width: 820px) 100vw, 500px"
                src={piece.image}
                width={1100}
              />
            ) : null}
          </div>
        </header>
        <div className="j-pad">
          <div className="j-reading">
            {piece.body.slice(0, -1).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className="j-last">{closing}</p>
          </div>
        </div>
      </article>
      <section style={{ padding: "0 var(--j-pad) var(--j-block)" }}>
        <h2 className="j-h3" style={{ paddingBottom: 24 }}>
          More from Meyer
        </h2>
        <div className="j-cards">
          {WRITING_PIECES.filter((item) => item.slug !== piece.slug).map(
            (item) => (
              <PieceCard key={item.slug} piece={item} />
            ),
          )}
        </div>
      </section>
    </div>
  );
}

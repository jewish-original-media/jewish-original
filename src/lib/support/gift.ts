import { siteConfig } from "@/lib/site";

export const GIFT_PROJECTS = [
  { id: "general", label: "Wherever it’s needed most" },
  { id: "on-this-day", label: "On This Day" },
  { id: "timeline", label: "The Timeline" },
  { id: "podcast", label: "Two Tall Jews" },
  { id: "kesher", label: "Kesher" },
  { id: "jewish-today", label: "Jewish Today" },
  { id: "your-jewish-day", label: "Your Jewish Day" },
] as const;

export const GIFT_AMOUNTS = [18, 36, 72, 180] as const;

export type GiftProject = (typeof GIFT_PROJECTS)[number]["id"];
export type GiftAmount = (typeof GIFT_AMOUNTS)[number] | "other";
export type GiftFrequency = "once" | "monthly";
export type Gift = {
  project: GiftProject;
  amount: GiftAmount;
  frequency: GiftFrequency;
};

/**
 * Live Stripe Payment Links, created December 21, 2026 for the product
 * "Support Jewish Original Media". There is no monthly "other" link, because
 * Stripe only offers choose-your-amount for one-time payments. That choice
 * opens an email instead.
 */
export const GIFT_CHECKOUT_LINKS: Partial<Record<string, string>> = {
  "once-18": "https://buy.stripe.com/3cI9AS44N0Cj1wK03ufw400",
  "once-36": "https://buy.stripe.com/6oU5kC1WFet9dfscQgfw401",
  "once-72": "https://buy.stripe.com/cNibJ01WF5WDa3g4jKfw402",
  "once-180": "https://buy.stripe.com/9B65kC6cV5WD4IW8A0fw403",
  "once-other": "https://buy.stripe.com/9B614mcBjfxdcbo5nOfw408",
  "monthly-18": "https://buy.stripe.com/4gMcN47gZ5WDgrEcQgfw404",
  "monthly-36": "https://buy.stripe.com/bJe3cu58R2Kr1wKeYofw405",
  "monthly-72": "https://buy.stripe.com/3cI9ASeJr84L0sG6rSfw406",
  "monthly-180": "https://buy.stripe.com/6oU8wOeJr2Kr1wK9E4fw407",
};

export function giftSummary({ project, amount, frequency }: Gift) {
  const label = GIFT_PROJECTS.find((item) => item.id === project)?.label ?? "";
  const money = amount === "other" ? "Another amount" : `$${amount}`;
  return `${money}, ${frequency === "monthly" ? "every month" : "once"}. For: ${label}`;
}

export function giftHref(
  gift: Gift,
  links: Partial<Record<string, string>> = GIFT_CHECKOUT_LINKS,
) {
  const checkout = links[`${gift.frequency}-${gift.amount}`];
  if (checkout) {
    // Stripe stores this reference on the payment, so each gift can be counted
    // toward the project the supporter picked.
    const url = new URL(checkout);
    url.searchParams.set("client_reference_id", gift.project);
    return url.toString();
  }
  const subject = "I’d like to support Jewish Original";
  const body = [
    "Hi Meyer and Isaac,",
    "",
    "I’d like to support your work.",
    giftSummary(gift),
    "",
    "Name:",
  ].join("\n");
  return `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

import { siteConfig } from "@/lib/site";

export const GIFT_PROJECTS = [
  { id: "general", label: "Wherever it’s needed most" },
  { id: "on-this-day", label: "On This Day" },
  { id: "timeline", label: "The Timeline" },
  { id: "podcast", label: "Two Tall Jews" },
  { id: "kesher", label: "Kesher" },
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
 * Stripe Payment Links, keyed "once-36", "monthly-18", "once-other".
 * Empty until the founders approve them. While a key is missing, that choice
 * opens an email instead of a checkout.
 */
export const GIFT_CHECKOUT_LINKS: Partial<Record<string, string>> = {};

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

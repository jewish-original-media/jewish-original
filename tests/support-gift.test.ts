import assert from "node:assert/strict";
import test from "node:test";

import {
  GIFT_AMOUNTS,
  GIFT_CHECKOUT_LINKS,
  giftHref,
} from "../src/lib/support/gift";

const gift = { project: "kesher", amount: 36, frequency: "monthly" } as const;

test("opens an email with the chosen project until a checkout link exists", () => {
  const url = new URL(giftHref(gift, {}));
  assert.equal(url.protocol, "mailto:");
  assert.match(
    url.searchParams.get("body") ?? "",
    /\$36, every month\. For: Kesher/,
  );
});

test("sends the chosen project to Stripe once a checkout link exists", () => {
  const url = new URL(
    giftHref(gift, { "monthly-36": "https://buy.stripe.com/example" }),
  );
  assert.equal(url.hostname, "buy.stripe.com");
  assert.equal(url.searchParams.get("client_reference_id"), "kesher");
});

test("every gift amount has its own live checkout link", () => {
  const links = Object.values(GIFT_CHECKOUT_LINKS);
  assert.equal(links.length, 9);
  assert.equal(new Set(links).size, 9);
  for (const amount of GIFT_AMOUNTS) {
    for (const frequency of ["once", "monthly"]) {
      assert.match(
        GIFT_CHECKOUT_LINKS[`${frequency}-${amount}`] ?? "",
        /^https:\/\/buy\.stripe\.com\/\w+$/,
      );
    }
  }
});

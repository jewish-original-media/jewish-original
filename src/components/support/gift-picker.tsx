"use client";

import { useState } from "react";

import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { Arrow } from "@/components/site/button";
import {
  GIFT_AMOUNTS,
  GIFT_PROJECTS,
  giftHref,
  type Gift,
} from "@/lib/support/gift";

const FREQUENCIES = [
  { id: "once", label: "One time" },
  { id: "monthly", label: "Every month" },
] as const;

function Choices<T extends string | number>({
  legend,
  name,
  onPick,
  options,
  value,
}: {
  legend: string;
  name: string;
  onPick: (value: T) => void;
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T;
}) {
  return (
    <fieldset className="j-choices">
      <legend>{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option.id}>
            <input
              checked={option.id === value}
              name={name}
              onChange={() => onPick(option.id)}
              type="radio"
              value={option.id}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function GiftPicker() {
  const [gift, setGift] = useState<Gift>({
    project: "general",
    amount: 36,
    frequency: "once",
  });
  const href = giftHref(gift);
  const label = href.startsWith("mailto:")
    ? "Write to us"
    : [
        "Give",
        gift.amount === "other" ? "your amount" : `$${gift.amount}`,
        gift.frequency === "monthly" ? "a month" : "",
      ]
        .filter(Boolean)
        .join(" ");

  return (
    <div className="j-gift">
      <Choices
        legend="What would you like to support?"
        name="project"
        onPick={(project) => setGift({ ...gift, project })}
        options={GIFT_PROJECTS}
        value={gift.project}
      />
      <Choices
        legend="How often?"
        name="frequency"
        onPick={(frequency) => setGift({ ...gift, frequency })}
        options={FREQUENCIES}
        value={gift.frequency}
      />
      <Choices
        legend="How much?"
        name="amount"
        onPick={(amount) => setGift({ ...gift, amount })}
        options={[
          ...GIFT_AMOUNTS.map((id) => ({ id, label: `$${id}` })),
          { id: "other" as const, label: "Other" },
        ]}
        value={gift.amount}
      />
      <div className="j-stack" style={{ gap: 12 }}>
        <TrackedAnchor
          className="j-btn j-btn--gold"
          event="support_inquiry_compose"
          href={href}
        >
          {label} <Arrow />
        </TrackedAnchor>
        {href.startsWith("mailto:") ? (
          <p className="j-small">
            This opens an email to us, and we’ll set up the amount you’d like.
          </p>
        ) : (
          <p className="j-small">
            Secure checkout by Stripe.
            {gift.frequency === "monthly"
              ? " To change or stop, just email us."
              : ""}
          </p>
        )}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Arrow } from "@/components/site/button";
import { SignupForm } from "@/components/site/signup-form";
import { siteConfig } from "@/lib/site";

export function Tablets({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      aria-labelledby="welcome-title"
      className="j j-welcome"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onClose={onClose}
      ref={dialog}
    >
      <div className="j-welcome__pair">
        <picture className="j-welcome__hebrew">
          <source media="(max-width: 820px)" srcSet="/art/tablets/wide.webp" />
          <img
            alt="A stone tablet carved with the Hebrew words shalom, bruchim haba’im and Am Yisrael chai, with pomegranates"
            src="/art/tablets/hebrew.webp"
          />
        </picture>

        <div className="j-welcome__words">
          <h2 className="j-h3" id="welcome-title" tabIndex={-1}>
            Bruchim haba’im
          </h2>
          <p>
            Thank you for stopping by. The last few years have been heavy ones
            for our people, and through all of it we have stayed strong and
            stood with one another. We will continue to do so, as those before
            us did, and as our children will after us. Am Yisrael chai.
          </p>
          <p>
            Join our mailing list, or{" "}
            <a href={`mailto:${siteConfig.email}`}>write and say shalom</a>.
            We’d love to hear from you, and about your family too. Don’t be a
            stranger.
          </p>
          <p className="j-italic">Meyer and Isaac</p>
          {joining ? (
            <SignupForm from="welcome" />
          ) : (
            <div className="j-actions">
              <button
                className="j-btn"
                onClick={() => setJoining(true)}
                type="button"
              >
                Subscribe <Arrow />
              </button>
              <Link
                className="j-btn j-btn--gold"
                href="/support"
                onClick={onClose}
              >
                Support <Arrow />
              </Link>
            </div>
          )}
        </div>

        <button
          aria-label="Close"
          className="j-welcome__close"
          onClick={onClose}
          type="button"
        >
          <svg
            aria-hidden="true"
            fill="none"
            height="22"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2.2"
            viewBox="0 0 24 24"
            width="22"
          >
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}

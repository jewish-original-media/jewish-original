"use client";

import { useEffect, useRef, useState } from "react";

const BEEHIIV = "https://subscribe-forms.beehiiv.com";
// The form "jewishoriginal.com signup" in beehiiv. Its colors live there.
const FORM_ID = "95940aa4-55ac-4ad0-a151-1d25e1c83349";
const MIN_HEIGHT = 46;
const MAX_HEIGHT = 480;

/**
 * beehiiv's signup form in a frame. We skip beehiiv's loader script because it
 * sets tracking cookies on our pages, and answer the frame's messages here:
 * its size, a robot check if one appears, and a successful signup.
 */
export function SignupForm({ from }: { from: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(MIN_HEIGHT);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const send = (type: string) =>
      frame.current?.contentWindow?.postMessage(
        { type, payload: { handlesRedirect: true } },
        BEEHIIV,
      );
    function onMessage(event: MessageEvent) {
      if (event.origin !== BEEHIIV) return;
      if (event.source !== frame.current?.contentWindow) return;
      const message = event.data as {
        type?: string;
        payload?: { height?: string | number };
      } | null;
      switch (message?.type) {
        case "beehiiv:child-loaded":
          send("beehiiv:parent-loaded");
          break;
        case "beehiiv:styles":
        case "beehiiv:challenge": {
          const next = Number.parseFloat(String(message.payload?.height));
          if (next > 0) {
            setHeight(Math.min(Math.max(next, MIN_HEIGHT), MAX_HEIGHT));
          }
          break;
        }
        case "beehiiv:challenge-resolved":
          setHeight(MIN_HEIGHT);
          send("beehiiv:resize");
          break;
        case "beehiiv:submitted":
        case "beehiiv:success-toast":
          setDone(true);
          break;
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const source = new URLSearchParams({
    utm_source: "jewishoriginal.com",
    utm_medium: "website",
    utm_campaign: from,
  });

  return (
    <div className="j-signup" role="status">
      {done ? (
        <p className="j-signup__done">Thank you! Keep an eye on your inbox.</p>
      ) : (
        <iframe
          ref={frame}
          src={`${BEEHIIV}/${FORM_ID}?${source}`}
          style={{ height }}
          title="Email signup"
        />
      )}
    </div>
  );
}

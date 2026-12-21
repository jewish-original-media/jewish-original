import type { Metadata } from "next";

import NotFound from "./(site)/not-found";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function RootNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}

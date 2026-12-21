import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Welcome } from "@/components/welcome/welcome";
import { JsonLd } from "@/components/seo/json-ld";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/site";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div className="page-shell">
        <Header />
        <main id="main-content">{children}</main>
        <Footer />
      </div>
      <Welcome />
    </>
  );
}

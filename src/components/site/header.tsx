import Image from "next/image";
import Link from "next/link";

import { SiteNav } from "./nav";

export function Header() {
  return (
    <header className="j-header" data-site-header>
      <Link className="j-header__logo" href="/">
        <Image
          alt="Jewish Original Media"
          height={773}
          loading="eager"
          sizes="110px"
          src="/brand/jom-logo.png"
          width={1004}
        />
      </Link>
      <SiteNav />
    </header>
  );
}

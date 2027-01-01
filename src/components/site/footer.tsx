import Image from "next/image";
import Link from "next/link";

import { products, siteConfig, siteSocial } from "@/lib/site";

const RIBBONS = [
  [22, "#8fa6c9"],
  [46, "#fffaf0"],
  [56, "#dda25c"],
  [82, "#fffaf0"],
  [92, "#2e3460"],
] as const;

/** Beadwork along the middle of the blue and gold bands. */
const BEADS = [
  [34, "#fffaf0", 8],
  [69, "#2e3460", 8],
] as const;

export function Footer() {
  return (
    <footer className="j-footer">
      <svg
        aria-hidden="true"
        className="j-ribbon"
        preserveAspectRatio="none"
        viewBox="0 0 1440 150"
      >
        {RIBBONS.map(([y, color]) => (
          <path
            d={`M0,${y + 44} C260,${y - 22} 480,${y + 58} 760,${y + 22} C1000,${y - 14} 1180,${y + 40} 1440,${y} V151 H0Z`}
            fill={color}
            key={y}
          />
        ))}
        {BEADS.map(([y, color, size]) => (
          <path
            className="j-ribbon__beads"
            d={`M0,${y + 44} C260,${y - 22} 480,${y + 58} 760,${y + 22} C1000,${y - 14} 1180,${y + 40} 1440,${y}`}
            key={y}
            stroke={color}
            strokeWidth={size}
          />
        ))}
      </svg>
      <div className="j-footer__body">
        <Image
          alt="Jewish Original Media"
          height={743}
          sizes="160px"
          src="/brand/jom-logo-reversed.png"
          width={966}
        />
        <ul className="j-footer__make">
          {products.map(({ href, id, name }) => (
            <li key={id}>
              <a href={href}>{name}</a>
            </li>
          ))}
        </ul>
        <div className="j-footer__pages">
          <ul>
            <li>
              <Link href="/about">About</Link>
            </li>
            <li>
              <Link href="/support">Support</Link>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
            <li>
              <Link href="/terms">Terms</Link>
            </li>
          </ul>
          <ul>
            <li>
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            </li>
            <li>
              <a href={siteSocial[0].href} rel="noreferrer" target="_blank">
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="j-footer__legal" style={{ margin: 0 }}>
        © {new Date().getFullYear()} {siteConfig.legalName}
      </p>
    </footer>
  );
}

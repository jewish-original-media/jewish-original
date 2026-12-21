import Link from "next/link";

const ARROW_RIGHT = "M5 12h13M12.5 6.5 18 12l-5.5 5.5";
const ARROW_LEFT = "M19 12H6M11.5 6.5 6 12l5.5 5.5";

export function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="20"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width="20"
    >
      <path d={back ? ARROW_LEFT : ARROW_RIGHT} />
    </svg>
  );
}

export function Button({
  children,
  gold = false,
  href,
}: {
  children: React.ReactNode;
  gold?: boolean;
  href: string;
}) {
  const className = gold ? "j-btn j-btn--gold" : "j-btn";
  if (/^(https?:|mailto:|#)/.test(href)) {
    return (
      <a className={className} href={href}>
        {children} <Arrow />
      </a>
    );
  }
  return (
    <Link className={className} href={href}>
      {children} <Arrow />
    </Link>
  );
}

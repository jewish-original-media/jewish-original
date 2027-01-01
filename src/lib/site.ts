export const siteSocial = [
  {
    label: "Instagram",
    account: "On This Day in Jewish History",
    href: "https://www.instagram.com/onthisdayinjewishistory/",
  },
] as const;

/** Jewish Today's temporary home. Every link on this site reads it from here. */
export const jewishTodayUrl = "https://today.jewishoriginal.com";

/** Your Jewish Day's own address. */
export const yourDayUrl = "https://yourday.jewishoriginal.com";

/** Everything we make, in the order the menu and the doors show it. */
export const products = [
  {
    id: "jewish-today",
    name: "Jewish Today",
    short: "Jewish Today",
    line: "Being Jewish today, on one page",
    href: jewishTodayUrl,
    isNew: false,
  },
  {
    id: "your-day",
    name: "Your Jewish Day",
    short: "Your Day",
    line: "Their day, made into art",
    href: yourDayUrl,
    isNew: true,
  },
  {
    id: "on-this-day",
    name: "On This Day",
    short: "On This Day",
    line: "A daily dose of Jewish history",
    href: "/history",
    isNew: false,
  },
  {
    id: "timeline",
    name: "The Timeline",
    short: "Timeline",
    line: "Our story on a living map",
    href: "https://timeline.jewishoriginal.com",
    isNew: false,
  },
  {
    id: "kesher",
    name: "Kesher",
    short: "Kesher",
    line: "Sixteen tiles, four hidden groups",
    href: "https://kesher.jewishoriginal.com",
    isNew: false,
  },
  {
    id: "podcast",
    name: "Two Tall Jews",
    short: "Podcast",
    line: "Meyer and Isaac go deeper",
    href: "/podcasts",
    isNew: false,
  },
] as const;

export const siteConfig = {
  name: "Jewish Original Media",
  shortName: "Jewish Original",
  legalName: "Jewish Original Media LLC",
  email: "hello@jewishoriginal.com",
  description:
    "The story of the Jewish people, one day at a time: On This Day in Jewish History, Jewish Today, Your Jewish Day, The Two Tall Jews Show and Kesher. From Jerusalem and New York.",
  // The bare domain redirects to www, so www is the one address we publish.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.jewishoriginal.com",
  social: siteSocial,
};

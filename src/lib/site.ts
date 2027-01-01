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

export const siteConfig = {
  name: "Jewish Original Media",
  shortName: "Jewish Original",
  legalName: "Jewish Original Media LLC",
  email: "hello@jewishoriginal.com",
  description:
    "The story of the Jewish people, one day at a time: On This Day in Jewish History, Jewish Today, The Two Tall Jews Show and Kesher. From Jerusalem and New York.",
  // The bare domain redirects to www, so www is the one address we publish.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.jewishoriginal.com",
  social: siteSocial,
};

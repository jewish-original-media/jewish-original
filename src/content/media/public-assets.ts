export type PublicRightsClass = "A" | "B";

export type FounderPhotoCrop =
  "archive" | "gathering" | "overlook" | "steps" | "street" | "tefillin";

export type PublicFounderPhoto = {
  id: string;
  src: `/media/founder/${string}`;
  width: number;
  height: number;
  alt: string;
  kind: "Photograph";
  title: string;
  placeDate: string;
  credit: string;
  crop: FounderPhotoCrop;
  rightsClass: PublicRightsClass;
  owner: string;
  notes: string;
};

export const FOUNDER_PHOTOS = {
  street: {
    id: "meyer-isaac-street",
    src: "/media/founder/meyer-isaac-street.webp",
    width: 1024,
    height: 1024,
    alt: "Meyer Grunberg and Isaac Simon standing at a weathered Jerusalem street corner",
    kind: "Photograph",
    title: "Meyer Grunberg and Isaac Simon",
    placeDate: "Jerusalem",
    credit: "Jewish Original Media",
    crop: "street",
    rightsClass: "A",
    owner: "Jewish Original Media",
    notes:
      "Founder-uploaded pair photograph. Used on the homepage Podcast field and the show listening room.",
  },
  tefillin: {
    id: "morning-tefillin",
    src: "/media/founder/morning-tefillin.webp",
    width: 1024,
    height: 1024,
    alt: "A man wearing tefillin reads from a Hebrew book",
    kind: "Photograph",
    title: "Morning prayer",
    placeDate: "Jerusalem",
    credit: "Jewish Original Media",
    crop: "tefillin",
    rightsClass: "A",
    owner: "Jewish Original Media",
    notes:
      "Founder-uploaded photograph of daily Jewish life. Used on the homepage masthead and Support. The subject is not named in public caption.",
  },
} as const satisfies Record<string, PublicFounderPhoto>;

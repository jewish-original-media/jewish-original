// Meyer Grunberg's Torah and holiday pieces, word for word from
// @onthisdayinjewishistory captions (hashtags and swipe prompts removed).
// TEMPORARY: move these into Sanity so there is one place to edit.
export type WritingPiece = {
  slug: string;
  title: string;
  occasion: string;
  published: string;
  quote: string;
  image?: string;
  body: readonly string[];
};

export const WRITING_AUTHOR = "Meyer Grunberg";

export const WRITING_PIECES: readonly WritingPiece[] = [
  {
    slug: "flames-in-the-window",
    title: "Flames in the window",
    occasion: "7th day of Chanukah",
    published: "2026-12-11",
    quote:
      "Every empire that set out to end this story is studied in universities now, and the people it meant to end are still putting flames in the window.",
    image: "/art/window.jpg",
    body: [
      "Today is the seventh day of Chanukah and the second day of Rosh Chodesh Tevet, and tonight the eighth light goes up as Shabbat comes in, and that overlap is no accident.",
      "When Antiochus moved against Jewish life in 167 BCE, he banned Shabbat and the festivals, shut the Temple service, and ordered sons left uncircumcised with death the penalty for refusing. Our Sages record the decrees as three: Shabbat, Chodesh and Milah.",
      "The choice was deliberate. Shabbat holds time sacred, Rosh Chodesh is the authority to set the calendar at all, and Brit Milah is the covenant written into the body. Between them they cover the week, the year and the person, and a nation that loses all three has nothing left to pass down.",
      "The revolt began in Modi’in when Mattityahu refused the unholy sacrifice and struck down the man who did, and his sons carried it on against massive armies. Three years after the altar was defiled, the Maccabees took the Temple back and rededicated it on the 25th of Kislev, and the fighting went on for years after, against war elephants at Beth Zechariah where Mattityahu’s son Eleazar was crushed beneath one. The Hashmonean kingdom would be one of the last Jewish states in the Holy Land until 1948.",
      "Chanukah runs eight days, so it will always contain a Shabbat, and it always crosses Kislev into Tevet, so it will always contain Rosh Chodesh. This year, a Shabbat sits at each end. The third, a Brit Milah, depends on a child born eight days earlier, so it may or may not fall. Two of the three are built into Chanukah, and the third is left open to the future.",
      "So every year the three things Antiochus set out to erase turn out to be the three things the festival is made of, and the same eight nights have been kept in the mellahs of Morocco and the villages of Yemen, in the shtetls of Poland and Lithuania, in Kiel in 1931 with a Nazi flag hanging across the street, in displaced persons camps in 1945, behind drawn curtains in Soviet apartments, and in Jerusalem tonight.",
      "Every empire that set out to end this story is studied in universities now, and the people it meant to end are still putting flames in the window.",
    ],
  },
  {
    slug: "the-fast-of-the-10th-of-tevet",
    title: "The Fast of the 10th of Tevet",
    occasion: "Asarah B’Tevet",
    published: "2026-12-20",
    quote:
      "To Repair the world, we must first learn how that Repairing is to take place.",
    body: [
      "Today we observe a public fast called Asarah B’Tevet: The Fast of the 10th of Tevet.",
      "The main reason for the fast is to commemorate the day that Nebuchadnezzar, king of Babylon, laid siege to Jerusalem - culminating with the destruction of the First Temple in 586 BC.",
      "Other tragic events associated with this day that happened in the first week of Tevet: Jews receiving news that the First Temple was destroyed, commencing the Babylonian exile (Tevet 5), seventy Jewish Scholars forced to translate the Torah into Greek (Tevet 8), the death of Ezra the Scribe of blessed and righteous memory (Tevet 9)",
      "In modern times, today’s fast has served to commemorate those who perished in the Holocaust and we have no specific knowledge of the day they perished.",
      "We wish all of those fasting an easy and meaningful one - even for those not fasting, ‘minor’ fasts like today serve to remind us of the continued healing we must take on to continue our mission of repair in the name Righteousness, Love, and Justice.",
      "In these difficult times the Jewish people find ourselves in, a fast like today hits even deeper in reminding us that while we have gained so much as a nation - there is still significant work to do.",
      "That to be a Light into the Nations, we must first learn how to be a Light. To Repair the world, we must first learn how that Repairing is to take place.",
      "May this be our last fast commemorating our destruction and may the next 10th of Tevet bring Joy, Redemption and Completenesses.",
    ],
  },
  {
    slug: "tisha-bav",
    title: "The 9th of Av",
    occasion: "Tisha B’Av",
    published: "2026-07-22",
    quote:
      "...to mourn these calamities and pray for a renewed tomorrow like the days of old.",
    body: [
      "Today is a commemoration of the destruction of the two Temples located in Jerusalem. This same date has witnessed a bevy of other calamities throughout Jewish history. Tonight, Jews commenced a 25 hour fast to mourn these calamities and pray for a renewed tomorrow like the days of old.",
      "This year, as we continue to face imminent threats from enemies in and around our borders, amidst some of the more difficult few years we’ve had in a long time, we feel a sense of urgency that something must change",
      "Both Temples were destroyed on the exact same day, the first by the Babylonians and the second by the Romans. Both times, the conquering empire laid siege to Jerusalem for many months before breaking through the walls to the city. This resulted in the expulsion of the Jewish People from Jerusalem and Judea as a whole. In the case of the destruction of the 2nd Temple, a shift to Rabbinic guidance for Judaism’s survival became a central focus.",
      "The Second Temple was destroyed due to baseless hatred and corruption in our Nation. We were exiled then and continue to live in said exile. There is an opinion that one of the ways to flip the decree we continue to suffer from is to act in baseless love with true justice within our Nation.",
      "The fast lasts 25 hours from sundown to sundown. It is also customary to refrain from wearing leather or perfumes and to sit on a low chair or the floor until midday tomorrow. Megillat Aicha (Lamentations) and kinnot (elegies) are read in synagogues beginning at night and continuing throughout the next day.",
      "May we be blessed to celebrate next year in Jerusalem with the rebuilding of the Temple and the coming of Mashiach.",
      "Wishing everyone partaking an easy and meaningful fast.",
    ],
  },
];

export function getWritingPiece(slug: string) {
  return WRITING_PIECES.find((piece) => piece.slug === slug);
}

export function formatPublished(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

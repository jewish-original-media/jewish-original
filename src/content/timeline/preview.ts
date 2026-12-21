// Stories shown on the homepage Timeline preview. Titles match the archive;
// text is the opening of each story, word for word. Coordinates are percentages
// of public/art/map.svg. Move places into Sanity when the full Timeline is built.
export type TimelineStory = {
  title: string;
  year: number;
  date: string;
  place: string;
  text: string;
  x: number;
  y: number;
};

export const TIMELINE_STORIES: readonly TimelineStory[] = [
  {
    title: "Disputation of Barcelona Begins",
    year: 1263,
    date: "July 20, 1263",
    place: "Barcelona",
    text: "On July 20th, 1263 the Disputation of Barcelona began on this day. This was a four-session debate between Dominican Friar Pablo Christiani and Rabbi Moses ben Nahman (more commonly known as the Ramban/Nachmanides).",
    x: 65.4,
    y: 41.88,
  },
  {
    title: "Alhambra Decree Takes Effect",
    year: 1492,
    date: "July 31, 1492",
    place: "Spain",
    text: "On July 31st, 1492, the Alhambra Decree took effect, marking the last day Jews could leave Spain before facing execution.",
    x: 61.39,
    y: 49.5,
  },
  {
    title: "Jews in New Amsterdam Request Permission to Build a Cemetery",
    year: 1655,
    date: "July 27, 1655",
    place: "New Amsterdam (New York)",
    text: "On July 27, 1655, the Jews of New Amsterdam requested permission to build a cemetery. Although they were denied, this proved that the Jews planned on permanently settling in New Amsterdam.",
    x: 12.5,
    y: 43.14,
  },
  {
    title: "Ezekiel Hart is Sworn in to the Canadian Parliament",
    year: 1808,
    date: "January 29, 1808",
    place: "Lower Canada (Quebec)",
    text: "On January 29th, 1808, Ezekiel Hart was sworn in as a member of the Legislative Assembly of Lower Canada, which was then under British-colonial rule.",
    x: 14.44,
    y: 31.3,
  },
  {
    title: "Theodor Herzl is Born",
    year: 1860,
    date: "May 2, 1860",
    place: "Budapest",
    text: "On May 2, 1860, Theodor Herzl, the father of political Zionism, was born in the Jewish quarter in the eastern part of Budapest, Hungary.",
    x: 77.11,
    y: 29.88,
  },
  {
    title: "The First Female Ordained Rabbi, Regina Jonas, is Born",
    year: 1902,
    date: "August 3, 1902",
    place: "Berlin",
    text: "On this day, Regina Jonas was born in Berlin.",
    x: 73.19,
    y: 18.93,
  },
  {
    title: "First Cuban Synagogue is Founded",
    year: 1906,
    date: "August 5, 1906",
    place: "Havana",
    text: 'On August 5, 1906, the First Synagogue in Havana was opened by 11 American Jews, marking the beginning of Cuban Jewry, or “Jewbanos” and "Jewbanas.”',
    x: 6.68,
    y: 72.37,
  },
  {
    title: "Tel Aviv is Founded",
    year: 1909,
    date: "April 11, 1909",
    place: "Tel Aviv",
    text: "On April 11, 1909, the city of Tel Aviv was founded. That year saw Jewish families from Europe pouring into Ottoman Palestine as part of a mass movement known as the Second Aliyah.",
    x: 88.04,
    y: 58.18,
  },
  {
    title: "The Warsaw Ghetto Uprising Begins",
    year: 1943,
    date: "April 19, 1943",
    place: "Warsaw",
    text: "On this day in 1943, the Warsaw Ghetto Uprising began. The ghetto, established in November of 1940, was the largest ghetto constructed and controlled by the Nazis during World War II.",
    x: 78.48,
    y: 19.59,
  },
  {
    title: "IDF Completes Operation Moses",
    year: 1985,
    date: "January 5, 1985",
    place: "Ethiopia to Israel",
    text: "On January 5,  1985, Operation Moses was completed. This operation was the culmination of seven weeks’ worth of undercover missions that brought about 8,000 Ethiopian Jews, known as Beta Israel, to Israel.",
    x: 89.9,
    y: 87.86,
  },
];

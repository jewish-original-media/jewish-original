import type { TorahPortionBrief } from "@/content/torah/types";

type SefariaCalendarItem = {
  title?: { en?: string };
  url?: string;
  description?: { en?: string };
};

type SefariaCalendarResponse = {
  calendar_items?: SefariaCalendarItem[];
};

/**
 * Fetches Sefaria's short English summary of the weekly Torah portion for the
 * given Shabbat date (YYYY-MM-DD). Returns null when unavailable.
 */
export async function fetchSefariaPortionBrief(lookup: {
  canonicalTitle: string;
  observedOn: string;
  hebcalSourceHref?: string;
}): Promise<TorahPortionBrief | null> {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(lookup.observedOn);
  if (!match) return null;
  const [, year, month, day] = match;

  const response = await fetch(
    `https://www.sefaria.org/api/calendars?diaspora=1&year=${year}&month=${Number(month)}&day=${Number(day)}`,
    { next: { revalidate: 60 * 60 * 24 }, signal: AbortSignal.timeout(4000) },
  );
  if (!response.ok) return null;

  const data = (await response.json()) as SefariaCalendarResponse;
  const item = data.calendar_items?.find(
    (entry) => entry.title?.en === "Parashat Hashavua",
  );
  const synopsis = item?.description?.en?.trim();
  if (!item || !synopsis || !item.url) return null;

  return {
    canonicalTitle: lookup.canonicalTitle,
    observedOn: lookup.observedOn,
    hebcalSourceHref: lookup.hebcalSourceHref ?? "",
    synopsis,
    synopsisCitations: [
      {
        title: "Sefaria",
        kind: "Weekly Torah portion summary",
        url: `https://www.sefaria.org/${item.url}`,
      },
    ],
  };
}

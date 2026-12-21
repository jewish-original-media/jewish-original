import type { Metadata } from "next";

import { JsonLd } from "@/components/seo/json-ld";
import { JewishTodayPage } from "@/components/today/jewish-today-page";
import { getPreviousCalendarHistory } from "@/content/history/fetch";
import { getHomepageNews } from "@/content/news/fetch";
import { getJewishToday } from "@/features/jewish-today";
import { isIsoDate } from "@/features/jewish-today/timezone";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/site";

export const revalidate = 3600;

type TodaySearchParams = {
  date?: string;
  preview?: string;
};

type TodayPageProps = {
  searchParams: Promise<TodaySearchParams>;
};

function resolveTodayRequest(params: TodaySearchParams) {
  const requestedDate =
    params.date && isIsoDate(params.date) ? params.date : undefined;
  const forceCalendarUnavailable =
    process.env.JEWISH_TODAY_ALLOW_PREVIEWS === "1" &&
    params.preview === "calendar-unavailable";

  return { requestedDate, forceCalendarUnavailable };
}

export async function generateMetadata({
  searchParams,
}: TodayPageProps): Promise<Metadata> {
  const { requestedDate, forceCalendarUnavailable } = resolveTodayRequest(
    await searchParams,
  );
  const day = await getJewishToday({
    date: requestedDate,
    forceCalendarUnavailable,
  });

  return buildPageMetadata({
    title: "Jewish Today: Hebrew Date, Torah Portion and History",
    absolute: true,
    description: `${day.gregorianLabel}${
      day.hebrewDate ? `, ${day.hebrewDate}` : ""
    }. Today’s Hebrew date, this week’s Torah portion, the holidays, and what happened today in Jewish history.`,
    path: "/today",
    index: !requestedDate && !forceCalendarUnavailable,
  });
}

export default async function TodayPage({ searchParams }: TodayPageProps) {
  const { requestedDate, forceCalendarUnavailable } = resolveTodayRequest(
    await searchParams,
  );
  const day = await getJewishToday({
    date: requestedDate,
    forceCalendarUnavailable,
  });
  const [, month = 1, dayOfMonth = 1] = day.gregorianDate
    .split("-")
    .map(Number);
  const [previousHistory, news] = await Promise.all([
    day.onThisDay.length
      ? Promise.resolve([])
      : getPreviousCalendarHistory(month, dayOfMonth).catch(() => []),
    getHomepageNews().catch(() => []),
  ]);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Jewish Today", path: "/today" },
        ])}
      />
      <JewishTodayPage
        day={day}
        news={news}
        previousHistory={previousHistory}
      />
    </>
  );
}

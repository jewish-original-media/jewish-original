export function formatDuration(seconds?: number) {
  if (seconds === undefined || seconds < 0) return undefined;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;
  if (hours) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
  }
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export function formatPublishedDate(value?: string) {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatEpisodeNumber(options: {
  season?: number;
  episodeNumber?: number;
}) {
  if (options.season && options.episodeNumber) {
    return `Season ${options.season} · Episode ${options.episodeNumber}`;
  }
  if (options.episodeNumber) {
    return `Episode ${options.episodeNumber}`;
  }
  if (options.season) {
    return `Season ${options.season}`;
  }
  return undefined;
}

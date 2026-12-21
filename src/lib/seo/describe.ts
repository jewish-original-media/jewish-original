const MAX = 160;
const MIN = 70;

/**
 * A search description from the page's own words: whole sentences while they
 * fit, otherwise a clean cut at a word.
 */
export function describe(...candidates: (string | undefined)[]) {
  const texts = candidates
    .map((text) => text?.replace(/\s+/g, " ").trim() ?? "")
    .filter(Boolean);
  const ready = texts.find((text) => text.length >= MIN && text.length <= MAX);
  if (ready) return ready;

  const text = texts.reduce((a, b) => (b.length > a.length ? b : a), "");
  if (text.length <= MAX) return text;
  const slice = text.slice(0, MAX + 1);
  const sentence = [...slice.matchAll(/[.!?]["”’)]?(?=\s)/g)]
    .map((match) => match.index + match[0].length)
    // "U.S." and "Dr." are not the end of a sentence.
    .filter(
      (end) =>
        !/(?:\b[A-Z]|\b(?:Dr|Mr|Mrs|St|vs))\.$/.test(slice.slice(0, end)),
    )
    .at(-1);
  if (sentence && sentence >= MIN) return slice.slice(0, sentence);
  const cut = text.slice(0, MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.–—-]+$/, "")}…`;
}

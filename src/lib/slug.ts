/** A URL slug from a title: "Startup Journey 2027: Week 1" → "startup-journey-2027-week-1". */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD") // ä → a + ¨, so the mark can be dropped below
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/g, "");
}

/** Lowercase letters and numbers joined by hyphens. Old Webflow posts can have several hyphens in a row. */
export const SLUG_PATTERN = /^[a-z0-9]+(-+[a-z0-9]+)*$/;

export type LinkPreview = {
  url: string;
  title: string;
  description: string;
  image: string | null;
  favicon: string | null;
  scrapedAt: string;
};

export type LinkPreviewMap = Record<string, LinkPreview>;

export const LINK_PREVIEW_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function normalizePreviewUrl(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return url;
  }
}

export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function isPreviewableUrl(href: string): boolean {
  try {
    return (
      /^https?:/i.test(href) &&
      Boolean(new URL(href).hostname) &&
      new URL(href).hostname !== "localhost"
    );
  } catch {
    return false;
  }
}

export function isPreviewStale(
  preview: LinkPreview | undefined,
  url?: string,
  now = Date.now(),
): boolean {
  if (!preview?.scrapedAt) return true;
  const scraped = Date.parse(preview.scrapedAt);
  if (Number.isNaN(scraped)) return true;
  const hostTitle =
    !!url &&
    preview.title.replace(/^www\./, "").toLowerCase() ===
      hostnameOf(url).toLowerCase();
  const ttl =
    !preview.description || hostTitle
      ? 24 * 60 * 60 * 1000
      : LINK_PREVIEW_TTL_MS;
  return now - scraped > ttl;
}

export function lookupPreview(
  map: LinkPreviewMap,
  href: string,
): LinkPreview | null {
  const key = normalizePreviewUrl(href);
  return map[key] ?? map[href] ?? null;
}

export function cleanPreviewTitle(title: string, url: string): string {
  return (
    title.trim().replace(/\s+[|\u2013\u2014\-]\s+Wikipedia\s*$/i, "").trim() ||
    hostnameOf(url)
  );
}

/**
 * Shared Open Graph helpers for the planet and writing-link scrapers:
 * fetch page head, read meta tags, fall back to URL slugs / Wikipedia summary.
 */

export const MAX_DESC_LENGTH = 140;
export const FETCH_TIMEOUT_MS = 10000;
export const PREVIEW_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function truncate(str, max = MAX_DESC_LENGTH) {
  if (!str || str.length <= max) return str || "";
  return `${str.slice(0, max - 1)}…`;
}

export function decodeHtmlEntities(str) {
  if (!str) return "";
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) =>
      String.fromCharCode(parseInt(n, 16)),
    );
}

export function normalizeUrl(url) {
  try {
    const parsed = new URL(url);
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return url;
  }
}

export function hostnameOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function faviconFor(url) {
  try {
    return `https://www.google.com/s2/favicons?sz=32&domain_url=${encodeURIComponent(new URL(url).origin)}`;
  } catch {
    return null;
  }
}

function meta(html, key) {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
    "i",
  );
  const m = html.match(re);
  return m ? (m[1] || m[2]).trim() : null;
}

function slugTitle(slug) {
  if (!slug || /\.pdf$/i.test(slug)) return null;
  const text = decodeURIComponent(slug)
    .replace(/\.(html?|php|aspx?)$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text || text.length < 3) return null;
  const compact = text.replace(/\s/g, "");
  if (/^\d+$/.test(compact)) return null;
  if (/^[0-9A-Z]{10}$/i.test(compact) && /\d/.test(compact)) return null;
  return text;
}

export function titleFromUrl(url) {
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    const dp = parts.findIndex((p) => p.toLowerCase() === "dp");
    if (dp > 0) return slugTitle(parts[dp - 1]);
    const wiki = parts.indexOf("wiki");
    if (wiki >= 0 && parts[wiki + 1]) {
      return slugTitle(parts[wiki + 1].replace(/_/g, " "));
    }
    const last = parts.at(-1);
    return (
      slugTitle(last) ||
      (parts.length >= 2 ? slugTitle(parts.slice(-2).join("-")) : null)
    );
  } catch {
    return null;
  }
}

function pageTitle(html, url) {
  const raw =
    meta(html, "og:title") ||
    meta(html, "twitter:title") ||
    html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ||
    html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, " ") ||
    titleFromUrl(url);
  const title = decodeHtmlEntities(String(raw || "").replace(/\s+/g, " ").trim())
    .replace(/\s+[|\u2013\u2014\-]\s+Wikipedia\s*$/i, "")
    .trim();
  return title && title.toLowerCase() !== hostnameOf(url).toLowerCase()
    ? title
    : titleFromUrl(url) || hostnameOf(url);
}

async function fetchHtml(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; LinkPreviewScraper/1.0)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let html = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      html += decoder.decode(value, { stream: true });
      if (html.length > 40000 || html.includes("</head>")) {
        reader.cancel();
        break;
      }
    }
    return html;
  } finally {
    clearTimeout(timeout);
  }
}

function absUrl(image, pageUrl) {
  if (!image) return null;
  if (!image.startsWith("/")) return image;
  try {
    return new URL(pageUrl).origin + image;
  } catch {
    return image;
  }
}

async function wikiSummary(url) {
  try {
    const parsed = new URL(url);
    if (!/(^|\.)wikipedia\.org$/i.test(parsed.hostname)) return null;
    const parts = parsed.pathname.split("/").filter(Boolean);
    const i = parts.indexOf("wiki");
    if (i < 0 || !parts[i + 1]) return null;
    const lang = parsed.hostname.split(".")[0] || "en";
    const res = await fetch(
      `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${parts[i + 1]}`,
      { headers: { Accept: "application/json" } },
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function scrapeOgPreview(url) {
  const key = normalizeUrl(url);
  const favicon = faviconFor(url);
  const scrapedAt = new Date().toISOString();
  const ytId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/)?.[1];

  if (ytId) {
    const image = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    try {
      const res = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${ytId}&format=json`,
        { headers: { "User-Agent": "Mozilla/5.0" } },
      );
      const data = await res.json();
      return {
        url: key,
        title: decodeHtmlEntities(data.title || "YouTube"),
        description: truncate(data.author_name ? `by ${data.author_name}` : ""),
        image,
        favicon,
        scrapedAt,
      };
    } catch {
      return { url: key, title: "YouTube", description: "", image, favicon, scrapedAt };
    }
  }

  let html = "";
  try {
    html = await fetchHtml(url);
  } catch {
    // fall through
  }

  let title = html ? pageTitle(html, url) : titleFromUrl(url) || hostnameOf(url);
  let description = truncate(
    decodeHtmlEntities(
      meta(html, "og:description") ||
        meta(html, "twitter:description") ||
        meta(html, "description") ||
        "",
    ),
  );
  let image = absUrl(meta(html, "og:image") || meta(html, "twitter:image"), url);

  if (!description || title === hostnameOf(url)) {
    const wiki = await wikiSummary(url);
    if (wiki) {
      if (wiki.title) title = String(wiki.title).replace(/\s+[|\u2013\u2014\-]\s+Wikipedia\s*$/i, "").trim();
      if (wiki.extract) description = truncate(wiki.extract);
      if (!image) image = wiki.thumbnail?.source || wiki.originalimage?.source || null;
    }
  }

  if (title === hostnameOf(url)) title = titleFromUrl(url) || hostnameOf(url);

  return { url: key, title, description, image, favicon, scrapedAt };
}

export function isStale(preview, url, now = Date.now()) {
  if (!preview?.scrapedAt) return true;
  const scraped = Date.parse(preview.scrapedAt);
  if (Number.isNaN(scraped)) return true;
  const weak =
    !preview.description ||
    (url && preview.title?.replace(/^www\./, "").toLowerCase() === hostnameOf(url).toLowerCase());
  return now - scraped > (weak ? 86400000 : PREVIEW_TTL_MS);
}

export async function mapPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) || 1 }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i], i);
      }
    }),
  );
  return results;
}

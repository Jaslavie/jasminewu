import type { GoogleDocBlock, GoogleDocListItem } from "@/lib/googleDoc";
import {
  hostnameOf,
  isPreviewStale,
  isPreviewableUrl,
  normalizePreviewUrl,
  type LinkPreview,
  type LinkPreviewMap,
} from "@/lib/linkPreview/types";
import staticPreviews from "@/data/linkPreviews.json";

const FETCH_TIMEOUT_MS = 10000;
const MAX_DESC = 140;
const CONCURRENCY = 3;

const cache: LinkPreviewMap = { ...(staticPreviews as LinkPreviewMap) };
const inflight = new Map<string, Promise<LinkPreview>>();
let lastDocModified: string | null = null;

function truncate(s: string, max = MAX_DESC) {
  return s.length <= max ? s : `${s.slice(0, max - 1)}…`;
}

function decode(s: string) {
  return s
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

function meta(html: string, key: string) {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
    "i",
  );
  const m = html.match(re);
  return m ? (m[1] || m[2]).trim() : null;
}

function slugTitle(slug: string) {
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

function titleFromUrl(url: string) {
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    const dp = parts.findIndex((p) => p.toLowerCase() === "dp");
    if (dp > 0) return slugTitle(parts[dp - 1]);
    const wiki = parts.indexOf("wiki");
    if (wiki >= 0 && parts[wiki + 1]) {
      return slugTitle(parts[wiki + 1].replace(/_/g, " "));
    }
    return (
      slugTitle(parts.at(-1) || "") ||
      (parts.length >= 2 ? slugTitle(parts.slice(-2).join("-")) : null)
    );
  } catch {
    return null;
  }
}

function favicon(url: string) {
  try {
    return `https://www.google.com/s2/favicons?sz=32&domain_url=${encodeURIComponent(new URL(url).origin)}`;
  } catch {
    return null;
  }
}

function base(url: string, extra: Partial<LinkPreview> = {}): LinkPreview {
  return {
    url: normalizePreviewUrl(url),
    title: hostnameOf(url),
    description: "",
    image: null,
    favicon: favicon(url),
    scrapedAt: new Date().toISOString(),
    ...extra,
  };
}

async function fetchHtml(url: string) {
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

async function scrapeOne(url: string): Promise<LinkPreview> {
  const ytId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/)?.[1];
  if (ytId) {
    const image = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    try {
      const res = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${ytId}&format=json`,
        { headers: { "User-Agent": "Mozilla/5.0" } },
      );
      const data = (await res.json()) as { title?: string; author_name?: string };
      return base(url, {
        title: decode(data.title || "YouTube"),
        description: truncate(data.author_name ? `by ${data.author_name}` : ""),
        image,
      });
    } catch {
      return base(url, { title: "YouTube", image });
    }
  }

  let html = "";
  try {
    html = await fetchHtml(url);
  } catch {
    // continue with slug / wiki fallbacks
  }

  const host = hostnameOf(url);
  let title =
    decode(
      (
        meta(html, "og:title") ||
        meta(html, "twitter:title") ||
        html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ||
        ""
      ).replace(/\s+/g, " ").trim(),
    ).replace(/\s+[|\u2013\u2014\-]\s+Wikipedia\s*$/i, "").trim() ||
    titleFromUrl(url) ||
    host;

  let description = truncate(
    decode(
      meta(html, "og:description") ||
        meta(html, "twitter:description") ||
        meta(html, "description") ||
        "",
    ),
  );

  let image = meta(html, "og:image") || meta(html, "twitter:image");
  if (image?.startsWith("/")) {
    try {
      image = new URL(url).origin + image;
    } catch {
      // keep relative
    }
  }

  if ((!description || title === host) && /wikipedia\.org$/i.test(host)) {
    try {
      const parts = new URL(url).pathname.split("/").filter(Boolean);
      const i = parts.indexOf("wiki");
      if (i >= 0 && parts[i + 1]) {
        const lang = new URL(url).hostname.split(".")[0] || "en";
        const res = await fetch(
          `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${parts[i + 1]}`,
          { headers: { Accept: "application/json" } },
        );
        if (res.ok) {
          const data = (await res.json()) as {
            title?: string;
            extract?: string;
            thumbnail?: { source?: string };
          };
          if (data.title) title = data.title;
          if (data.extract) description = truncate(data.extract);
          if (!image && data.thumbnail?.source) image = data.thumbnail.source;
        }
      }
    } catch {
      // ignore
    }
  }

  if (title === host) title = titleFromUrl(url) || host;

  return base(url, { title, description, image: image || null });
}

async function scrapeCached(url: string) {
  const key = normalizePreviewUrl(url);
  const hit = cache[key];
  if (hit && !isPreviewStale(hit, key)) return hit;
  const pending = inflight.get(key);
  if (pending) return pending;

  const job = scrapeOne(url)
    .catch(() => base(url))
    .then((preview) => {
      cache[key] = preview;
      return preview;
    })
    .finally(() => inflight.delete(key));

  inflight.set(key, job);
  return job;
}

async function runPool(urls: string[]) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, urls.length) || 0 }, async () => {
      while (i < urls.length) {
        const url = urls[i++];
        await scrapeCached(url);
      }
    }),
  );
}

function collect(urls: string[]) {
  return [...new Set(urls.filter(isPreviewableUrl).map(normalizePreviewUrl))];
}

function snapshot(urls: string[]): LinkPreviewMap {
  const out: LinkPreviewMap = {};
  for (const url of urls) if (cache[url]) out[url] = cache[url];
  return out;
}

/** Scrape missing/stale URLs into memory (never writes JSON). */
export async function ensureGoogleDocLinkPreviews(
  urls: string[],
  docModifiedTime: string | null,
): Promise<LinkPreviewMap> {
  const unique = collect(urls);
  const docChanged =
    docModifiedTime != null && docModifiedTime !== lastDocModified;
  if (docChanged) lastDocModified = docModifiedTime;

  const need = unique.filter((url) => {
    const hit = cache[url];
    if (!hit) return true;
    if (docChanged && !hit.description) {
      delete cache[url];
      return true;
    }
    return isPreviewStale(hit, url);
  });

  if (need.length) await runPool(need);
  return snapshot(unique);
}

function walkHtml(html: string, into: Set<string>) {
  const re = /href="(https?:[^"]+)"/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (isPreviewableUrl(m[1])) into.add(normalizePreviewUrl(m[1]));
  }
}

function walkItems(items: GoogleDocListItem[], into: Set<string>) {
  for (const item of items) {
    walkHtml(item.html, into);
    if (item.childList) walkItems(item.childList.items, into);
  }
}

export function extractUrlsFromGoogleDocBlocks(
  blocks: GoogleDocBlock[],
): string[] {
  const urls = new Set<string>();
  for (const block of blocks) {
    if (block.type === "p" || block.type === "h3") walkHtml(block.html, urls);
    else walkItems(block.items, urls);
  }
  return [...urls];
}

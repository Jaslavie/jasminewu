import { getLinkIconProps } from "@/components/ui/linkIcons";
import type { LinkPreviewMap } from "@/lib/linkPreview";

export const THINKING_RECENTLY_DOC_ID =
  "1A3W54OFgIw5H7xEw_GqKCj6pcMkmZlW5XcZ9fdU_pAw";

export type GoogleDocListItem = {
  html: string;
  childList?: {
    type: "ul" | "ol";
    items: GoogleDocListItem[];
  };
};

export type GoogleDocBlock =
  | { type: "p"; html: string }
  | { type: "h3"; html: string }
  | { type: "ul"; items: GoogleDocListItem[] }
  | { type: "ol"; items: GoogleDocListItem[] };

export type GoogleDocPayload = {
  title: string | null;
  lastUpdated: string | null;
  lastUpdatedLabel: string | null;
  lastUpdatedShort: string | null;
  blocks: GoogleDocBlock[];
  previews?: LinkPreviewMap;
  error?: string;
};

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) =>
      String.fromCharCode(parseInt(n, 16)),
    );
}

function unwrapGoogleRedirect(href: string): string {
  try {
    const url = new URL(href);
    if (
      url.hostname === "www.google.com" &&
      url.pathname === "/url" &&
      url.searchParams.has("q")
    ) {
      return url.searchParams.get("q") || href;
    }
  } catch {
    // keep original
  }
  return href;
}

function cleanInlineHtml(html: string): string {
  let out = html;
  // Drop Google Docs styles/classes/ids while keeping basic emphasis + links.
  out = out.replace(/<\/?(span|font)[^>]*>/gi, "");
  out = out.replace(/\s(?:class|id|style|dir)="[^"]*"/gi, "");
  out = out.replace(/<br\s*\/?>/gi, "<br />");
  out = out.replace(/<(b|strong)(\s[^>]*)?>/gi, "<strong>");
  out = out.replace(/<\/(b|strong)>/gi, "</strong>");
  out = out.replace(/<(i|em)(\s[^>]*)?>/gi, "<em>");
  out = out.replace(/<\/(i|em)>/gi, "</em>");
  out = out.replace(/<a\s+[^>]*href="([^"]+)"[^>]*>/gi, (_, href) => {
    const cleanHref = unwrapGoogleRedirect(decodeEntities(href));
    const iconProps = getLinkIconProps(cleanHref);
    const iconUrl = iconProps.style?.["--link-icon-url"];
    const iconAttr = iconProps["data-link-icon"] ? ' data-link-icon="true"' : "";
    // Use single-quoted url() so the style attribute can stay double-quoted.
    const styleAttr = iconUrl
      ? ` style="--link-icon-url: ${iconUrl.replace(/"/g, "'")}"`
      : "";
    return `<a href="${cleanHref}" target="_blank" rel="noopener noreferrer" class="link"${iconAttr}${styleAttr}>`;
  });
  // Remove any remaining tags except the ones we allow.
  out = out.replace(/<(?!\/?(?:strong|em|a|br)\b)[^>]+>/gi, "");
  out = decodeEntities(out);
  out = out.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  return out;
}

function extractBody(html: string): string {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return bodyMatch ? bodyMatch[1] : html;
}

function extractStyle(html: string): string {
  const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  return styleMatch ? styleMatch[1] : "";
}

/** Google Docs uses lst-<id>-<level> classes; level is the nest depth. */
function listLevelFromClass(className: string): number {
  const match = className.match(/lst-[a-z0-9_-]+-(\d+)/i);
  return match ? Number(match[1]) : 0;
}

function isOrderedListClass(styleCss: string, className: string): boolean {
  const listClass = className.match(/lst-[a-z0-9_-]+-\d+/i)?.[0];
  if (!listClass) return false;

  const beforeRe = new RegExp(
    `\\.${listClass.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*>\\s*li:before\\{([^}]+)\\}`,
    "i",
  );
  const beforeMatch = styleCss.match(beforeRe);
  if (!beforeMatch) return false;

  const content = beforeMatch[1];
  // Numbered markers look like "1." / "1)" / "(1)" / "a." etc.
  return /content\s*:\s*["']?\(?[0-9a-z]+[.\)]/i.test(content);
}

type FlatListEntry = {
  level: number;
  ordered: boolean;
  html: string;
};

function flushListEntries(
  entries: FlatListEntry[],
  blocks: GoogleDocBlock[],
) {
  if (entries.length === 0) return;

  const rootOrdered = entries[0].ordered;
  const rootItems: GoogleDocListItem[] = [];
  // itemStack[level] is the most recent item at that nest depth.
  const itemStack: GoogleDocListItem[] = [];

  for (const entry of entries) {
    while (itemStack.length > entry.level) {
      itemStack.pop();
    }

    const item: GoogleDocListItem = { html: entry.html };

    if (entry.level <= 0 || itemStack.length === 0) {
      rootItems.push(item);
      itemStack.length = 0;
      itemStack.push(item);
    } else {
      const parent = itemStack[entry.level - 1] ?? itemStack[itemStack.length - 1];
      if (!parent.childList) {
        parent.childList = {
          type: entry.ordered ? "ol" : "ul",
          items: [],
        };
      }
      parent.childList.items.push(item);
      itemStack.length = entry.level;
      itemStack.push(item);
    }
  }

  blocks.push({
    type: rootOrdered ? "ol" : "ul",
    items: rootItems,
  });
}

export function parseGoogleDocHtml(html: string): GoogleDocBlock[] {
  const styleCss = extractStyle(html);
  const body = extractBody(html);
  const blocks: GoogleDocBlock[] = [];
  const listEntries: FlatListEntry[] = [];

  const flushList = () => {
    flushListEntries(listEntries, blocks);
    listEntries.length = 0;
  };

  // Walk top-level blocks. Google Docs emits sibling <ul>/<ol> per nest level
  // instead of nested lists, so we rebuild hierarchy from lst-*-N classes.
  const topRe =
    /<(p|h1|h2|h3|h4|ul|ol)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi;

  let match: RegExpExecArray | null;
  while ((match = topRe.exec(body)) !== null) {
    const tag = match[1].toLowerCase();
    const attrs = match[2] || "";
    const inner = match[3];

    if (tag === "ul" || tag === "ol") {
      const className = attrs.match(/class="([^"]*)"/i)?.[1] || "";
      const level = listLevelFromClass(className);
      const ordered =
        tag === "ol" || isOrderedListClass(styleCss, className);

      const liRe = /<li(?:\s[^>]*)?>([\s\S]*?)<\/li>/gi;
      let liMatch: RegExpExecArray | null;
      while ((liMatch = liRe.exec(inner)) !== null) {
        const itemHtml = cleanInlineHtml(liMatch[1]);
        if (!itemHtml) continue;
        listEntries.push({ level, ordered, html: itemHtml });
      }
      continue;
    }

    flushList();
    const text = cleanInlineHtml(inner);
    if (!text) continue;

    if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
      blocks.push({ type: "h3", html: text });
    } else {
      blocks.push({ type: "p", html: text });
    }
  }

  flushList();
  return blocks;
}

function formatLastUpdated(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatLastUpdatedShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const yy = String(date.getFullYear()).slice(-2);
  return `${mm}-${dd}-${yy}`;
}

async function fetchModifiedTimeWithKey(
  docId: string,
  apiKey: string,
  referer?: string,
): Promise<string | null> {
  try {
    const url = new URL(
      `https://www.googleapis.com/drive/v3/files/${docId}`,
    );
    url.searchParams.set("fields", "modifiedTime");
    url.searchParams.set("supportsAllDrives", "true");
    url.searchParams.set("key", apiKey);

    const res = await fetch(url.toString(), {
      next: { revalidate: 60 },
      headers: referer
        ? { Referer: referer, Origin: "https://drive.google.com" }
        : undefined,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { modifiedTime?: string };
    return data.modifiedTime ?? null;
  } catch {
    return null;
  }
}

async function scrapeDriveApiKeys(docId: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://drive.google.com/file/d/${docId}/view`,
      {
        next: { revalidate: 3600 },
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; jasminewu/1.0)",
        },
      },
    );
    if (!res.ok) return [];
    const html = await res.text();
    const keys = html.match(/AIzaSy[A-Za-z0-9_-]{33}/g) ?? [];
    return [...new Set(keys)];
  } catch {
    return [];
  }
}

async function fetchModifiedTime(docId: string): Promise<string | null> {
  const envKey = process.env.GOOGLE_API_KEY || process.env.GOOGLE_DRIVE_API_KEY;
  if (envKey) {
    const fromEnv = await fetchModifiedTimeWithKey(docId, envKey);
    if (fromEnv) return fromEnv;
  }

  // Public docs: Drive's viewer page exposes browser API keys that can read
  // modifiedTime for link-shared files.
  const scrapedKeys = await scrapeDriveApiKeys(docId);
  const referer = `https://drive.google.com/file/d/${docId}/view`;
  for (const key of scrapedKeys) {
    const modified = await fetchModifiedTimeWithKey(docId, key, referer);
    if (modified) return modified;
  }

  return null;
}

export async function fetchGoogleDoc(
  docId: string,
): Promise<GoogleDocPayload> {
  const exportUrl = `https://docs.google.com/document/d/${docId}/export?format=html`;

  let html = "";
  let exportOk = false;

  try {
    const res = await fetch(exportUrl, {
      next: { revalidate: 60 },
      headers: {
        // Avoid odd empty responses from some Google edge caches.
        "User-Agent": "Mozilla/5.0 (compatible; jasminewu/1.0)",
      },
    });
    exportOk = res.ok;
    html = await res.text();
  } catch {
    return {
      title: null,
      lastUpdated: null,
      lastUpdatedLabel: null,
      lastUpdatedShort: null,
      blocks: [],
      error:
        "Could not reach Google Docs. Check your connection and try again.",
    };
  }

  const blocks = html ? parseGoogleDocHtml(html) : [];
  const lastUpdated = await fetchModifiedTime(docId);
  const lastUpdatedLabel = lastUpdated ? formatLastUpdated(lastUpdated) : null;
  const lastUpdatedShort = lastUpdated
    ? formatLastUpdatedShort(lastUpdated)
    : null;

  if (!exportOk || blocks.length === 0) {
    return {
      title: null,
      lastUpdated,
      lastUpdatedLabel,
      lastUpdatedShort,
      blocks: [],
      error:
        "This Google Doc is empty or not publicly viewable. In Google Docs: Share → General access → Anyone with the link → Viewer.",
    };
  }

  return {
    title: null,
    lastUpdated,
    lastUpdatedLabel,
    lastUpdatedShort,
    blocks,
  };
}

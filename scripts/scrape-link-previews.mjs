#!/usr/bin/env node

/**
 * Scrapes Open Graph previews for `<NoteLink>` URLs in notes/library content.
 * Writes results to src/data/linkPreviews.json (missing/stale only; `--force` refreshes all).
 * Google Doc links are not handled here — those scrape at runtime on doc sync.
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "fs";
import { resolve, dirname, join, extname } from "path";
import { fileURLToPath } from "url";
import {
  faviconFor,
  hostnameOf,
  isStale,
  mapPool,
  normalizeUrl,
  scrapeOgPreview,
} from "./lib/ogMeta.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DATA_PATH = resolve(ROOT, "src/data/linkPreviews.json");
const FORCE = process.argv.includes("--force");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(tsx|ts)$/.test(extname(name))) out.push(path);
  }
  return out;
}

function noteLinkUrls(source) {
  return [
    ...source.matchAll(/<NoteLink\b[^>]*\bhref=["'](https?:\/\/[^"']+)["']/g),
  ].map((m) => normalizeUrl(m[1]));
}

function readCache() {
  try {
    return JSON.parse(readFileSync(DATA_PATH, "utf-8"));
  } catch {
    return {};
  }
}

async function main() {
  const previous = readCache();
  const urls = [
    ...new Set(
      ["notes", "library"].flatMap((dir) =>
        walk(resolve(ROOT, "src/content", dir)).flatMap((file) =>
          noteLinkUrls(readFileSync(file, "utf-8")),
        ),
      ),
    ),
  ].sort();

  const toScrape = FORCE
    ? urls
    : urls.filter((url) => isStale(previous[url], url));

  const next = Object.fromEntries(
    urls
      .filter((url) => previous[url] && !FORCE && !toScrape.includes(url))
      .map((url) => [url, previous[url]]),
  );

  if (toScrape.length) {
    await mapPool(toScrape, 3, async (url) => {
      try {
        next[url] = await scrapeOgPreview(url);
      } catch {
        next[url] = {
          url,
          title: hostnameOf(url),
          description: "",
          image: null,
          favicon: faviconFor(url),
          scrapedAt: new Date().toISOString(),
        };
      }
    });
  }

  const sorted = Object.fromEntries(
    Object.entries(next).sort(([a], [b]) => a.localeCompare(b)),
  );
  writeFileSync(DATA_PATH, JSON.stringify(sorted, null, 2) + "\n");
  console.log(
    toScrape.length
      ? `✓ Scraped ${toScrape.length}; wrote ${Object.keys(sorted).length} previews`
      : `✓ ${urls.length} previews fresh`,
  );
}

main();

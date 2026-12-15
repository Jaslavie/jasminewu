#!/usr/bin/env node

/**
 * Fills title/description/image on entries in src/data/planetLinks.json
 * that are still missing metadata. Used by the home planet hover card.
 */

import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { scrapeOgPreview, truncate } from "./lib/ogMeta.mjs";

const DATA_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../src/data/planetLinks.json",
);

async function main() {
  const links = JSON.parse(readFileSync(DATA_PATH, "utf-8"));
  const need = links.filter((e) => !e.description && !e.image);
  if (!need.length) {
    console.log(`✓ ${links.length} planet links fresh`);
    return;
  }

  const enriched = [];
  for (const link of links) {
    if (link.description || link.image) {
      enriched.push(link);
      continue;
    }
    try {
      const preview = await scrapeOgPreview(link.url);
      enriched.push({
        ...link,
        title: preview.title || link.title,
        description: truncate(preview.description || "", 100),
        image: preview.image,
      });
    } catch {
      const yt = link.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
      enriched.push({
        ...link,
        description: link.description || "",
        image: yt
          ? `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg`
          : link.image || null,
      });
    }
  }

  writeFileSync(DATA_PATH, JSON.stringify(enriched, null, 2) + "\n");
  console.log(`✓ Scraped ${need.length} planet links`);
}

main();

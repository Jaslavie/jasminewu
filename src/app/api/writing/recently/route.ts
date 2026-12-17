import { NextResponse } from "next/server";
import {
  THINKING_RECENTLY_DOC_ID,
  fetchGoogleDoc,
} from "@/lib/googleDoc";
import {
  ensureGoogleDocLinkPreviews,
  extractUrlsFromGoogleDocBlocks,
} from "@/lib/linkPreview";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await fetchGoogleDoc(THINKING_RECENTLY_DOC_ID);
  const urls = extractUrlsFromGoogleDocBlocks(payload.blocks);
  const previews =
    urls.length > 0
      ? await ensureGoogleDocLinkPreviews(urls, payload.lastUpdated)
      : undefined;

  return NextResponse.json(
    { ...payload, previews },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}

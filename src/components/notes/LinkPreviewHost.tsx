"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import staticPreviews from "@/data/linkPreviews.json";
import LinkPreviewCard from "@/components/ui/LinkPreviewCard";
import {
  cleanPreviewTitle,
  isPreviewableUrl,
  lookupPreview,
  type LinkPreview,
  type LinkPreviewMap,
} from "@/lib/linkPreview";

const SHOW_MS = 120;
const HIDE_MS = 80;
const CARD_WIDTH = 240;
const VIEWPORT_PAD = 12;

function positionAboveAnchor(anchor: HTMLAnchorElement) {
  const rect = anchor.getBoundingClientRect();
  const half = CARD_WIDTH / 2;
  const left = Math.min(
    Math.max(rect.left + rect.width / 2, half + VIEWPORT_PAD),
    window.innerWidth - half - VIEWPORT_PAD,
  );
  return {
    top: Math.max(rect.top, VIEWPORT_PAD),
    left,
  };
}

export default function LinkPreviewHost({
  children,
  extraPreviews,
}: {
  children: ReactNode;
  extraPreviews?: LinkPreviewMap;
}) {
  const [previews, setPreviews] = useState(
    () => staticPreviews as LinkPreviewMap,
  );
  const [hover, setHover] = useState<{
    preview: LinkPreview;
    top: number;
    left: number;
  } | null>(null);
  const [mounted, setMounted] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const anchorRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (extraPreviews && Object.keys(extraPreviews).length) {
      setPreviews((prev) => ({ ...prev, ...extraPreviews }));
    }
  }, [extraPreviews]);

  const clearTimers = () => {
    if (showTimer.current) clearTimeout(showTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    showTimer.current = null;
    hideTimer.current = null;
  };

  const hide = useCallback(() => {
    clearTimers();
    anchorRef.current = null;
    setHover(null);
  }, []);

  const show = useCallback(
    (anchor: HTMLAnchorElement) => {
      const href = anchor.getAttribute("href");
      if (!href || !isPreviewableUrl(href)) return;
      if (anchor.closest('[data-note-muted="true"]')) return;
      const preview = lookupPreview(previews, href);
      if (!preview) return;
      anchorRef.current = anchor;
      setHover({
        preview,
        ...positionAboveAnchor(anchor),
      });
    },
    [previews],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const onOver = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const a = e.target.closest("a.link") as HTMLAnchorElement | null;
      if (!a || !root.contains(a) || (a === anchorRef.current && hover)) return;
      clearTimers();
      showTimer.current = setTimeout(() => show(a), SHOW_MS);
    };

    const onOut = (e: MouseEvent) => {
      if (
        e.relatedTarget instanceof Node &&
        anchorRef.current?.contains(e.relatedTarget)
      ) {
        return;
      }
      if (!(e.target instanceof Element)) return;
      if (e.target.closest("a.link") !== anchorRef.current) return;
      clearTimers();
      hideTimer.current = setTimeout(hide, HIDE_MS);
    };

    const onScroll = () => {
      if (anchorRef.current || hover) hide();
    };

    root.addEventListener("mouseover", onOver);
    root.addEventListener("mouseout", onOut);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      root.removeEventListener("mouseover", onOver);
      root.removeEventListener("mouseout", onOut);
      window.removeEventListener("scroll", onScroll, true);
      clearTimers();
    };
  }, [hide, hover, show]);

  return (
    <>
      <div ref={rootRef} className="relative space-y-4">
        {children}
      </div>
      {mounted && hover
        ? createPortal(
            <LinkPreviewCard
              title={cleanPreviewTitle(hover.preview.title, hover.preview.url)}
              description={hover.preview.description}
              image={hover.preview.image}
              favicon={hover.preview.favicon}
              top={hover.top}
              left={hover.left}
            />,
            document.body,
          )
        : null}
    </>
  );
}

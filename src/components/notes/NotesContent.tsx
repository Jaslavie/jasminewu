"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ListBox, ListNavHint, useListHover } from "@/components/ui/ListBox";
import HomeLeftNav from "@/components/home/HomeLeftNav";
import Footer from "@/components/global/Footer";
import { pageContentStyle, pageLayoutClasses } from "@/components/home/pageStyles";
import NoteArticle from "@/components/notes/NoteArticle";
import NoteListItem from "@/components/notes/NoteListItem";
import NotePanelToolbar from "@/components/notes/NotePanelToolbar";
import { notes } from "@/data/notesData";
import { getNoteContent } from "@/content/notes";
import {
  GoogleDocArticle,
  loadGoogleDoc,
} from "@/components/notes/GoogleDocNote";

const SCROLL_EDGE_THRESHOLD_PX = 96;

function NotePreviewPanel({
  selectedIndex,
  isExpanded,
  onToggleExpand,
  onClose,
  containerRef,
  panelRef,
}: {
  selectedIndex: number | null;
  isExpanded: boolean;
  onToggleExpand: (index: number) => void;
  onClose: () => void;
  containerRef: RefObject<HTMLDivElement>;
  panelRef: RefObject<HTMLDivElement>;
}) {
  const { focusedIndex, setFocusedIndex } = useListHover();
  const displayIndex =
    selectedIndex !== null ? selectedIndex : focusedIndex;
  const isPreview = selectedIndex === null && focusedIndex !== null;
  const activeNote = displayIndex === null ? null : notes[displayIndex];
  const NoteContent = activeNote ? getNoteContent(activeNote.id) : null;
  const [fadeEdges, setFadeEdges] = useState({ top: false, bottom: false });

  const handleClose = () => {
    setFocusedIndex(null);
    onClose();
  };

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !activeNote) {
      setFadeEdges({ top: false, bottom: false });
      return;
    }

    panel.scrollTop = 0;

    const updateScrollEdges = () => {
      const { scrollTop, scrollHeight, clientHeight } = panel;
      const canScroll = scrollHeight > clientHeight + 1;
      const pastThreshold = scrollTop >= SCROLL_EDGE_THRESHOLD_PX;

      const next =
        !canScroll || !pastThreshold
          ? { top: false, bottom: false }
          : {
              top: true,
              bottom: scrollTop + clientHeight < scrollHeight - 1,
            };

      setFadeEdges((prev) =>
        prev.top === next.top && prev.bottom === next.bottom ? prev : next
      );
    };

    updateScrollEdges();

    panel.addEventListener("scroll", updateScrollEdges, { passive: true });
    const resizeObserver = new ResizeObserver(updateScrollEdges);
    resizeObserver.observe(panel);
    if (panel.firstElementChild instanceof HTMLElement) {
      resizeObserver.observe(panel.firstElementChild);
    }

    return () => {
      panel.removeEventListener("scroll", updateScrollEdges);
      resizeObserver.disconnect();
    };
  }, [activeNote?.id, panelRef]);

  return (
    <div
      ref={containerRef}
      className={`relative flex min-h-0 flex-1 overflow-hidden transition-[width,max-width,margin,opacity,filter] duration-300 ease-out ${
        isExpanded ? "w-full" : "w-full lg:w-1/2 lg:max-h-full"
      }`}
      style={{
        opacity: activeNote && (NoteContent || activeNote.googleDocId) ? 1 : 0,
        transition:
          "opacity 200ms ease-out, width 300ms ease-out, max-width 300ms ease-out, margin 300ms ease-out",
      }}
    >
      <div className="relative flex h-full min-h-0 w-full flex-col">
        {displayIndex !== null &&
        activeNote &&
        (NoteContent || activeNote.googleDocId) ? (
          <div
            key={`${activeNote.id}-toolbar`}
            className="note-content-fade-in pointer-events-none z-30 flex shrink-0 justify-start pb-5 pr-1 transition-[filter,transform] duration-300 ease-out lg:justify-end"
          >
            <div
              className={[
                "transition-opacity duration-200",
                isPreview ? "opacity-[0.15]" : "opacity-100",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="pointer-events-auto lg:hidden">
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-sm text-[var(--color-text-muted)] transition-colors hover:text-white"
                >
                  ← back to writing
                </button>
              </div>
              <div className="hidden lg:block">
                <NotePanelToolbar
                  isExpanded={isExpanded}
                  onToggleExpand={() => onToggleExpand(displayIndex)}
                  onClose={handleClose}
                />
              </div>
            </div>
          </div>
        ) : null}
        <div
          ref={panelRef}
          className={[
            "note-scroll-panel relative min-h-0 flex-1 pr-1",
            fadeEdges.top ? "note-fade-top-on" : "",
            fadeEdges.bottom ? "note-fade-bottom-on" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {activeNote && (NoteContent || activeNote.googleDocId) ? (
            <div
              key={`${activeNote.id}-${isPreview ? "preview" : "selected"}`}
            className={[
              "note-content-fade-in relative",
              isExpanded ? "lg:mx-auto lg:max-w-2xl" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            >
              {activeNote.googleDocId ? (
                <GoogleDocArticle
                  title={activeNote.title}
                  endpoint={`/api/writing/${activeNote.id}`}
                  featuredImage={activeNote.featuredImage}
                  muted={isPreview}
                />
              ) : NoteContent ? (
                <NoteArticle
                  title={activeNote.title}
                  subtitle={activeNote.subtitle}
                  readingTime={activeNote.readingTime}
                  featuredImage={activeNote.featuredImage}
                  muted={isPreview}
                >
                  <NoteContent />
                </NoteArticle>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface NotesContentProps {
  activeNoteId?: string;
}

export default function NotesContent({ activeNoteId }: NotesContentProps = {}) {
  const [showList, setShowList] = useState(false);
  const [googleDocDates, setGoogleDocDates] = useState<Record<string, string>>(
    {},
  );

  const initialIndex = activeNoteId
    ? notes.findIndex((n) => n.id === activeNoteId)
    : null;

  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    initialIndex !== null && initialIndex !== -1 ? initialIndex : null
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const listColumnRef = useRef<HTMLDivElement>(null);
  const notePanelContainerRef = useRef<HTMLDivElement>(null);
  const notePanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowList(true), 150);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const googleNotes = notes.filter((note) => note.googleDocId);
    if (googleNotes.length === 0) return;

    let cancelled = false;

    async function loadDates() {
      const entries = await Promise.all(
        googleNotes.map(async (note) => {
          const data = await loadGoogleDoc(`/api/writing/${note.id}`);
          return [note.id, data.lastUpdatedShort ?? ""] as const;
        }),
      );

      if (cancelled) return;
      setGoogleDocDates(
        Object.fromEntries(entries.filter(([, date]) => Boolean(date))),
      );
    }

    loadDates();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (activeNoteId) {
      const idx = notes.findIndex((n) => n.id === activeNoteId);
      if (idx !== -1) {
        setSelectedIndex(idx);
        const isMobile =
          typeof window !== "undefined" &&
          window.matchMedia("(max-width: 1023px)").matches;
        if (isMobile) {
          setIsExpanded(true);
        }
      }
    }
  }, [activeNoteId]);

  useEffect(() => {
    if (selectedIndex === null) {
      setIsExpanded(false);
    }
  }, [selectedIndex]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname;
      const match = pathname.match(/^\/writing\/([^/]+)/);
      if (match) {
        const id = match[1];
        const idx = notes.findIndex((n) => n.id === id);
        if (idx !== -1) {
          setSelectedIndex(idx);
          const isMobile =
            typeof window !== "undefined" &&
            window.matchMedia("(max-width: 1023px)").matches;
          if (isMobile) {
            setIsExpanded(true);
          }
          return;
        }
      }
      setSelectedIndex(null);
      setIsExpanded(false);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (selectedIndex === null || isExpanded) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notePanelContainerRef.current?.contains(target)) return;
      if (listColumnRef.current?.contains(target)) return;
      handleClose();
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [selectedIndex, isExpanded]);

  const itemsForNavigation = notes.map((note) => ({
    href: note.externalUrl ?? `/writing/${note.id}`,
  }));

  const handleSelect = (index: number) => {
    const note = notes[index];
    if (note?.externalUrl) {
      window.open(note.externalUrl, "_blank", "noopener,noreferrer");
      return;
    }

    const shouldOpenExpanded =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches;

    const newIndex = selectedIndex === index ? null : index;
    setSelectedIndex(newIndex);
    if (shouldOpenExpanded && newIndex !== null) {
      setIsExpanded(true);
    }

    if (newIndex !== null) {
      window.history.pushState(null, "", `/writing/${notes[newIndex].id}`);
    } else {
      window.history.pushState(null, "", "/writing");
    }
  };

  const handleClose = () => {
    setSelectedIndex(null);
    setIsExpanded(false);
    window.history.pushState(null, "", "/writing");
  };

  const handleNavigate = (index: number) => {
    const note = notes[index];
    setSelectedIndex(index);
    if (note && !note.externalUrl) {
      window.history.pushState(null, "", `/writing/${note.id}`);
    } else {
      window.history.pushState(null, "", "/writing");
    }
  };

  const handleToggleExpand = (index: number) => {
    if (selectedIndex === null) {
      setSelectedIndex(index);
      setIsExpanded(true);
      window.history.pushState(null, "", `/writing/${notes[index].id}`);
      return;
    }

    setIsExpanded((prev) => !prev);
  };

  return (
    <div className={pageLayoutClasses.screenSpace}>
      <div
        className={`flex-1 flex flex-col ${pageLayoutClasses.screenPadding} ${pageLayoutClasses.screenOverflow}`}
      >
        <div className="flex-1 flex items-start lg:items-center justify-center min-h-0 overflow-hidden">
          <div className={`${pageLayoutClasses.innerWrapper}`}>
            <div className={pageLayoutClasses.navWidth}>
              <HomeLeftNav />
            </div>

            <div className={pageLayoutClasses.divider} />

            <div style={pageContentStyle} className={pageLayoutClasses.mainContent}>
              <ListBox
                className="flex h-full w-full"
                items={itemsForNavigation}
                selectionMode
                selectedIndex={selectedIndex}
                onSelect={handleSelect}
                onNavigate={handleNavigate}
                onEscape={handleClose}
              >
                <ListNavHint alsoObserving={selectedIndex !== null} />
                <div
                  style={{
                    opacity: showList ? 1 : 0,
                    filter: showList ? "blur(0px)" : "blur(4px)",
                    transition: "opacity 500ms ease-out, filter 500ms ease-out",
                  }}
                  className="flex h-full min-h-0 w-full"
                >
                  <div
                    className={[
                      "flex h-full min-h-0 w-full flex-col overflow-hidden transition-[gap] duration-300 ease-out lg:flex-row lg:items-stretch",
                      isExpanded ? "gap-0 lg:justify-center" : "gap-8",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <div
                      ref={listColumnRef}
                      className={[
                        "w-full shrink-0 overflow-hidden transition-[width,max-height,opacity,filter] duration-300 ease-out",
                        isExpanded
                          ? "pointer-events-none max-h-0 opacity-0 blur-[4px] lg:w-0 lg:max-h-none"
                          : "max-h-[40vh] opacity-100 blur-0 lg:w-1/2 lg:max-h-none",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      <div className="flex w-full flex-col gap-2">
                        {notes.map((note, index) => (
                          <NoteListItem
                            key={note.id}
                            title={note.title}
                            subtitle={
                              note.googleDocId
                                ? googleDocDates[note.id] ?? "--/--/--"
                                : note.subtitle
                            }
                            index={index}
                            isSelected={selectedIndex === index}
                            isPinned={note.isPinned}
                            onSelect={handleSelect}
                          />
                        ))}
                      </div>
                    </div>

                    <NotePreviewPanel
                      selectedIndex={selectedIndex}
                      isExpanded={isExpanded}
                      onToggleExpand={handleToggleExpand}
                      onClose={handleClose}
                      containerRef={notePanelContainerRef}
                      panelRef={notePanelRef}
                    />
                  </div>
                </div>
              </ListBox>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

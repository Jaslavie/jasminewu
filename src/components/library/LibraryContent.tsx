"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useRouter } from "next/navigation";
import HomeLeftNav from "@/components/home/HomeLeftNav";
import Footer from "@/components/global/Footer";
import NavHint from "@/components/ui/NavHint";
import { ListBox, ListNavHint, useListHover } from "@/components/ui/ListBox";
import NoteArticle from "@/components/notes/NoteArticle";
import NoteListItem from "@/components/notes/NoteListItem";
import NotePanelToolbar from "@/components/notes/NotePanelToolbar";
import BookCover from "./BookCover";
import { books, type Book } from "@/data/libraryData";
import { getLibraryBookContent } from "@/content/library";
import {
  pageContentStyle,
  pageLayoutClasses,
} from "@/components/home/pageStyles";

type LibraryView = "grid" | "list";

// Survives soft navigations within the tab; resets on full page reload.
let persistedLibraryView: LibraryView = "grid";

const SCROLL_EDGE_THRESHOLD_PX = 96;

const parseDate = (str: string) => {
  if (!str || str === "—") return 0;
  const parts = str.split("-").map(Number);
  if (parts.length === 3 && !parts.some(isNaN)) {
    const [month, day, year] = parts;
    const fullYear = year < 100 ? 2000 + year : year;
    return new Date(fullYear, month - 1, day).getTime();
  }
  return 0;
};

const activeBooks = books
  .filter((book) => book.isActive)
  .sort((a, b) => {
    const dateA = parseDate(a.subtitle);
    const dateB = parseDate(b.subtitle);
    if (dateA && dateB) return dateB - dateA;
    if (dateA && !dateB) return -1;
    if (!dateA && dateB) return 1;
    return 0;
  });

function BookPreviewPanel({
  listBooks,
  selectedIndex,
  isExpanded,
  onToggleExpand,
  onClose,
  containerRef,
  panelRef,
}: {
  listBooks: Book[];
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
  const activeBook = displayIndex === null ? null : listBooks[displayIndex];
  const BookNoteContent = activeBook
    ? getLibraryBookContent(activeBook.id)
    : null;
  const [fadeEdges, setFadeEdges] = useState({ top: false, bottom: false });

  const handleClose = () => {
    setFocusedIndex(null);
    onClose();
  };

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !activeBook) {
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
        prev.top === next.top && prev.bottom === next.bottom ? prev : next,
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
  }, [activeBook?.id, panelRef]);

  return (
    <div
      ref={containerRef}
      className={`relative flex min-h-0 flex-1 overflow-hidden transition-[width,max-width,margin,opacity,filter] duration-300 ease-out ${
        isExpanded ? "w-full" : "w-full lg:w-1/2 lg:max-h-full"
      }`}
      style={{
        opacity: activeBook && BookNoteContent ? 1 : 0,
        transition:
          "opacity 200ms ease-out, width 300ms ease-out, max-width 300ms ease-out, margin 300ms ease-out",
      }}
    >
      <div className="relative flex h-full min-h-0 w-full flex-col">
        {displayIndex !== null && activeBook && BookNoteContent ? (
          <div
            key={`${activeBook.id}-toolbar`}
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
                  ← back to library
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
          {activeBook && BookNoteContent ? (
            <div
              key={`${activeBook.id}-${isPreview ? "preview" : "selected"}`}
              className={[
                "note-content-fade-in relative",
                isExpanded ? "lg:mx-auto lg:max-w-2xl" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <NoteArticle
                title={activeBook.noteTitle || activeBook.title}
                subtitle={activeBook.subtitle}
                readingTime={activeBook.readingTime}
                isDraft={activeBook.isDraft}
                muted={isPreview}
              >
                <BookNoteContent />
              </NoteArticle>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function LibraryContent() {
  const router = useRouter();
  const [showContent, setShowContent] = useState(false);
  const [hoveredBookId, setHoveredBookId] = useState<string | null>(null);
  const [view, setView] = useState<LibraryView>(persistedLibraryView);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const listColumnRef = useRef<HTMLDivElement>(null);
  const notePanelContainerRef = useRef<HTMLDivElement>(null);
  const notePanelRef = useRef<HTMLDivElement>(null);

  const listItems = activeBooks.map((book) => ({
    href: `/library/${book.id}`,
  }));

  useEffect(() => {
    setShowContent(false);
    const timer = setTimeout(() => setShowContent(true), 200);
    return () => clearTimeout(timer);
  }, [view]);

  useEffect(() => {
    if (view !== "grid") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeBooks.length === 0) return;

      if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey)) {
        e.preventDefault();
        setHoveredBookId((prev) => {
          const currentIndex = prev
            ? activeBooks.findIndex((b) => b.id === prev)
            : -1;
          const nextIndex =
            currentIndex === -1 || currentIndex >= activeBooks.length - 1
              ? 0
              : currentIndex + 1;
          return activeBooks[nextIndex].id;
        });
      } else if (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
        e.preventDefault();
        setHoveredBookId((prev) => {
          const currentIndex = prev
            ? activeBooks.findIndex((b) => b.id === prev)
            : -1;
          const nextIndex =
            currentIndex <= 0 ? activeBooks.length - 1 : currentIndex - 1;
          return activeBooks[nextIndex].id;
        });
      } else if (e.key === "Enter") {
        if (hoveredBookId) {
          const target = books.find((b) => b.id === hoveredBookId);
          if (target && target.isActive) {
            e.preventDefault();
            router.push(`/library/${target.id}`);
          }
        }
      } else if (e.key === "Escape") {
        setHoveredBookId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [view, hoveredBookId, router]);

  useEffect(() => {
    if (selectedIndex === null) {
      setIsExpanded(false);
    }
  }, [selectedIndex]);

  useEffect(() => {
    if (view !== "list") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [view]);

  useEffect(() => {
    if (view !== "list" || selectedIndex === null || isExpanded) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notePanelContainerRef.current?.contains(target)) return;
      if (listColumnRef.current?.contains(target)) return;
      handleClose();
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [view, selectedIndex, isExpanded]);

  const handleBookClick = (book: Book) => {
    if (!book.isActive) return;
    router.push(`/library/${book.id}`);
  };

  const handleClose = () => {
    setSelectedIndex(null);
    setIsExpanded(false);
    window.history.pushState(null, "", "/library");
  };

  const handleSelect = (index: number) => {
    const shouldOpenExpanded =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches;

    const newIndex = selectedIndex === index ? null : index;
    setSelectedIndex(newIndex);
    if (shouldOpenExpanded && newIndex !== null) {
      setIsExpanded(true);
    }

    if (newIndex !== null) {
      window.history.pushState(null, "", `/library/${activeBooks[newIndex].id}`);
    } else {
      window.history.pushState(null, "", "/library");
    }
  };

  const handleNavigate = (index: number) => {
    setSelectedIndex(index);
    window.history.pushState(null, "", `/library/${activeBooks[index].id}`);
  };

  const handleToggleExpand = (index: number) => {
    if (selectedIndex === null) {
      setSelectedIndex(index);
      setIsExpanded(true);
      window.history.pushState(null, "", `/library/${activeBooks[index].id}`);
      return;
    }

    setIsExpanded((prev) => !prev);
  };

  const handleViewChange = (next: LibraryView) => {
    if (next === view) return;
    setShowContent(false);
    persistedLibraryView = next;
    setView(next);
    if (next === "grid") {
      setSelectedIndex(null);
      setIsExpanded(false);
      window.history.pushState(null, "", "/library");
    }
  };

  const viewToggle = (
    <div className="shrink-0 flex items-center gap-1 pb-3 select-none">
      <button
        type="button"
        onClick={() => handleViewChange("grid")}
        className={`cursor-pointer outline-none transition-colors duration-200 hover:!text-white focus:outline-none focus-visible:outline-none ${
          view === "grid"
            ? "text-[var(--color-text-body)]"
            : "text-[var(--color-text-subheading)]"
        }`}
      >
        grid
      </button>
      <span className="text-[var(--color-text-subheading)]">/</span>
      <button
        type="button"
        onClick={() => handleViewChange("list")}
        className={`cursor-pointer outline-none transition-colors duration-200 hover:!text-white focus:outline-none focus-visible:outline-none ${
          view === "list"
            ? "text-[var(--color-text-body)]"
            : "text-[var(--color-text-subheading)]"
        }`}
      >
        list
      </button>
    </div>
  );

  const caption = (
    <div className="shrink-0 pt-2 pb-1 text-center select-none">
      <p
        className="text-[12px] leading-[1.45] text-[var(--color-text-subheading)]"
        style={{ fontFamily: "'EB Garamond', serif" }}
      >
        some short essays and notes on the books i&apos;ve read
      </p>
    </div>
  );

  return (
    <div className={pageLayoutClasses.screenSpace}>
      {view === "grid" ? (
        <NavHint isObserving={hoveredBookId !== null} />
      ) : null}
      <div
        className={`flex-1 flex flex-col ${pageLayoutClasses.screenPadding} ${pageLayoutClasses.screenOverflow}`}
      >
        <div className="flex-1 flex items-start lg:items-center justify-center min-h-0 overflow-hidden">
          <div className={pageLayoutClasses.innerWrapper}>
            <div className={pageLayoutClasses.navWidth}>
              <HomeLeftNav />
            </div>

            <div className={pageLayoutClasses.divider} />

            <div
              style={pageContentStyle}
              className={`${pageLayoutClasses.mainContent} w-full self-stretch flex flex-col h-full relative`}
            >
              {view === "grid" ? (
                <div
                  className="flex-1 w-full relative flex flex-col justify-between overflow-hidden"
                  style={{
                    opacity: showContent ? 1 : 0,
                    filter: showContent ? "blur(0px)" : "blur(4px)",
                    transition: "opacity 600ms ease-out, filter 600ms ease-out",
                  }}
                >
                  {viewToggle}

                  <div className="relative w-full flex-1 min-h-[460px] lg:min-h-0 overflow-visible">
                    {books.map((book) => {
                      const isMock = !!book.isActive;
                      const isHovered = hoveredBookId === book.id;
                      const isOtherHovered =
                        hoveredBookId !== null && !isHovered;
                      const {
                        x,
                        y,
                        rotation,
                        scale = 1,
                        floatDelay,
                        floatDuration,
                        floatVariant,
                        zIndex = 10,
                      } = book.layout;

                      let overlayOpacity = isMock ? 0 : 0.6;
                      if (isOtherHovered) {
                        overlayOpacity = 0.85;
                      } else if (isHovered) {
                        overlayOpacity = 0;
                      }

                      const displayFilter = isOtherHovered
                        ? "blur(1.5px)"
                        : "blur(0px)";

                      return (
                        <div
                          key={book.id}
                          className={`absolute ${isMock ? "cursor-pointer" : "cursor-default pointer-events-none"}`}
                          style={{
                            left: `${x}%`,
                            top: `${y}%`,
                            zIndex: isHovered ? 30 : zIndex,
                            filter: displayFilter,
                            transform: "translate(-50%, -50%)",
                            transition: "filter 300ms ease, z-index 300ms ease",
                          }}
                          onMouseEnter={() => {
                            if (isMock) setHoveredBookId(book.id);
                          }}
                          onMouseLeave={() => {
                            if (isMock) setHoveredBookId(null);
                          }}
                          onClick={() => handleBookClick(book)}
                        >
                          <div
                            className={`floating-book float-var-${floatVariant}`}
                            style={{
                              animationDelay: `${floatDelay}s`,
                              animationDuration: `${floatDuration}s`,
                              animationPlayState: isHovered
                                ? "paused"
                                : "running",
                            }}
                          >
                            <div
                              style={{
                                transform: `rotate(${rotation}deg) scale(${scale})`,
                                transformOrigin: "center center",
                              }}
                            >
                              <BookCover
                                book={book}
                                isSelected={isHovered}
                                interactive={isMock}
                                overlayOpacity={overlayOpacity}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {caption}
                </div>
              ) : (
                <ListBox
                  className="flex h-full w-full flex-col"
                  items={listItems}
                  selectionMode
                  selectedIndex={selectedIndex}
                  onSelect={handleSelect}
                  onNavigate={handleNavigate}
                  onEscape={handleClose}
                >
                  <ListNavHint alsoObserving={selectedIndex !== null} />
                  <div
                    style={{
                      opacity: showContent ? 1 : 0,
                      filter: showContent ? "blur(0px)" : "blur(4px)",
                      transition:
                        "opacity 600ms ease-out, filter 600ms ease-out",
                    }}
                    className="flex h-full min-h-0 w-full flex-col"
                  >
                    {viewToggle}
                    <div
                      className={[
                        "flex min-h-0 flex-1 w-full flex-col overflow-hidden transition-[gap] duration-300 ease-out lg:flex-row lg:items-stretch",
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
                          {activeBooks.map((book, index) => (
                            <NoteListItem
                              key={book.id}
                              title={book.noteTitle || book.title}
                              subtitle={book.subtitle}
                              index={index}
                              isSelected={selectedIndex === index}
                              onSelect={handleSelect}
                            />
                          ))}
                        </div>
                      </div>

                      <BookPreviewPanel
                        listBooks={activeBooks}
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
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />

      <style jsx global>{`
        @keyframes floatAnim1 {
          0% {
            transform: translate3d(0px, 0px, 0);
          }
          50% {
            transform: translate3d(3px, -5px, 0);
          }
          100% {
            transform: translate3d(-2px, 4px, 0);
          }
        }

        @keyframes floatAnim2 {
          0% {
            transform: translate3d(0px, 0px, 0);
          }
          50% {
            transform: translate3d(-4px, 5px, 0);
          }
          100% {
            transform: translate3d(2px, -4px, 0);
          }
        }

        @keyframes floatAnim3 {
          0% {
            transform: translate3d(0px, 0px, 0);
          }
          50% {
            transform: translate3d(-2px, -6px, 0);
          }
          100% {
            transform: translate3d(3px, 3px, 0);
          }
        }

        @keyframes floatAnim4 {
          0% {
            transform: translate3d(0px, 0px, 0);
          }
          50% {
            transform: translate3d(3px, 5px, 0);
          }
          100% {
            transform: translate3d(-3px, -4px, 0);
          }
        }

        .floating-book.float-var-1 {
          animation: floatAnim1 7.5s ease-in-out infinite alternate;
        }
        .floating-book.float-var-2 {
          animation: floatAnim2 8.2s ease-in-out infinite alternate;
        }
        .floating-book.float-var-3 {
          animation: floatAnim3 7s ease-in-out infinite alternate;
        }
        .floating-book.float-var-4 {
          animation: floatAnim4 8.6s ease-in-out infinite alternate;
        }
      `}</style>
    </div>
  );
}

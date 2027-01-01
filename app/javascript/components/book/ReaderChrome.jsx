import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight, Clapperboard, Eye, ListOrdered, Pencil, RotateCcw, X } from "lucide-react";
import { SearchButton } from "./BookSearch.jsx";
import "../../styles/writebook.css";
import { openPage } from "../../lib/openPage";

export function chapterHref(bookSlug, chapter, { editing = false } = {}) {
  return `/books/${bookSlug}/chapters/${chapter.slug}${editing ? "/edit" : ""}`;
}

export function isAdminViewer() {
  return document.body?.dataset?.admin === "true";
}

// Writebook's eye · switch · pencil toggle between reading and editing a chapter.
export function ModeSwitch({ bookSlug, chapterSlug, editing, onBeforeLeave }) {
  const href = chapterHref(bookSlug, { slug: chapterSlug }, { editing: !editing });
  return (
    <a
      className="wb-mode-switch"
      href={href}
      role="switch"
      aria-checked={editing}
      aria-label={editing ? "Editing: switch back to reading" : "Reading: switch to editing"}
      title={editing ? "Back to reading" : "Edit this chapter"}
      onClick={(e) => {
        if (onBeforeLeave && onBeforeLeave() === false) e.preventDefault();
      }}
    >
      <Eye size={22} aria-hidden="true" />
      <span className="wb-mode-switch__track" aria-hidden="true" />
      <Pencil size={20} aria-hidden="true" />
    </a>
  );
}

export function tocHref(bookSlug) {
  return `/library/${bookSlug}`;
}

// Writebook-style navigation: arrow keys move between chapters, falling back to
// the table of contents at either end of the book.
export function useChapterHotkeys(prevHref, nextHref) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const el = e.target;
      const tag = (el?.tagName || "").toUpperCase();
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
      if (window.getSelection?.()?.toString()) return;
      if (e.key === "ArrowLeft" && prevHref) openPage(prevHref);
      if (e.key === "ArrowRight" && nextHref) openPage(nextHref);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prevHref, nextHref]);
}

export function ReaderBar({ bookSlug, bookTitle, chapterTitle, prev, next, onOpenChapters, onOpenSearch, editing = false }) {
  const prevHref = prev ? chapterHref(bookSlug, prev, { editing }) : tocHref(bookSlug);
  const nextHref = next ? chapterHref(bookSlug, next, { editing }) : null;

  return (
    <nav className="wb-reader__bar" aria-label="Chapter navigation">
      <a
        className="wb-btn wb-btn--icon"
        href={prevHref}
        title={prev ? `Previous: ${prev.title}` : "Table of contents"}
        aria-label={prev ? `Previous: ${prev.title}` : `Table of contents: ${bookTitle}`}
      >
        <ArrowLeft size={20} />
      </a>

      <div className="wb-breadcrumbs">
        <a className="wb-breadcrumbs__library" href="/library">Library</a>
        <span className="wb-breadcrumbs__sep" aria-hidden="true">▸</span>
        <a className="wb-ellipsis" href={tocHref(bookSlug)}>{bookTitle || "Book"}</a>
        <span className="wb-breadcrumbs__sep" aria-hidden="true">▸</span>
        <strong className="wb-ellipsis">{chapterTitle || "…"}</strong>
      </div>

      {onOpenSearch && <SearchButton onClick={onOpenSearch} />}

      <button
        type="button"
        className="wb-btn wb-btn--icon"
        onClick={onOpenChapters}
        title="Chapters"
        aria-label="Open the chapter list"
      >
        <ListOrdered size={20} />
      </button>

      {nextHref ? (
        <a className="wb-btn wb-btn--icon" href={nextHref} title={`Next: ${next.title}`} aria-label={`Next: ${next.title}`}>
          <ArrowRight size={20} />
        </a>
      ) : (
        <span className="wb-btn wb-btn--icon" aria-disabled="true">
          <ArrowRight size={20} />
        </span>
      )}
    </nav>
  );
}

// Books whose chapters are each a day's reading (Api::ChaptersController::DAILY_BOOKS)
export const DAILY_BOOKS = ["daily-reflections"];

// `onShareDay`: a day's reading offers "Share this day" (a picture or video of it) above Next
export function ReaderFooter({ bookSlug, bookTitle, next, onShareDay }) {
  return (
    <nav className={`wb-reader__footer ${onShareDay ? "wb-reader__footer--day" : ""}`} aria-label="Next chapter">
      {onShareDay && (
        <button type="button" className="wb-btn wb-btn--share-day" onClick={onShareDay}>
          <Clapperboard size={20} aria-hidden="true" />
          <span>Share this day</span>
        </button>
      )}
      {next ? (
        <a className="wb-btn" href={chapterHref(bookSlug, next)}>
          <span className="wb-ellipsis">Next: {next.title}</span>
          <ArrowRight size={22} aria-hidden="true" />
        </a>
      ) : (
        <a className="wb-btn" href={tocHref(bookSlug)}>
          <span className="wb-ellipsis">Table of contents: {bookTitle}</span>
          <RotateCcw size={20} aria-hidden="true" />
        </a>
      )}
    </nav>
  );
}

export function ChaptersDialog({ open, onClose, bookSlug, bookTitle, chapters, currentSlug, editing = false }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Chapters">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="wb relative w-full max-w-2xl max-h-[80vh] overflow-auto rounded-xl shadow-xl p-5 bg-white dark:bg-neutral-900">
        <div className="flex items-center justify-between gap-3 mb-4">
          <a href={tocHref(bookSlug)} className="text-xl font-extrabold no-underline text-inherit">{bookTitle}</a>
          <button type="button" className="wb-btn wb-btn--icon" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {Array.isArray(chapters) && chapters.length ? (
          <ol className="wb-toc wb-toc--list">
            {chapters.map((c) => (
              <li key={c.slug} className={`wb-toc__leaf ${c.slug === currentSlug ? "wb-toc__leaf--last-read" : ""}`}>
                <a className="wb-toc__title" href={chapterHref(bookSlug, c, { editing })} aria-current={c.slug === currentSlug ? "page" : undefined}>
                  <span className="wb-ellipsis">{c.title}</span>
                </a>
                {c.first_page != null && <small className="wb-toc__meta">{c.first_page}</small>}
              </li>
            ))}
          </ol>
        ) : (
          <p className="opacity-70">No chapter index available.</p>
        )}
      </div>
    </div>
  );
}

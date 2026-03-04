"use client";

import { useState, useCallback } from "react";

function stripHtml(text: string): string {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#\d+;/g, "")
    .trim();
}

export function getPlaceholder(sourceName: string): string {
  const initial = (sourceName || "N").charAt(0).toUpperCase();
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240">' +
        '<defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" style="stop-color:#E5D4B8;stop-opacity:0.9"/>' +
        '<stop offset="100%" style="stop-color:#D4C4A8;stop-opacity:0.95"/>' +
        "</linearGradient></defs>" +
        '<rect width="400" height="240" fill="url(#g)"/>' +
        '<text fill="rgba(139,119,101,0.6)" x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="64" font-family="Georgia, serif" font-weight="400">' +
        initial +
        "</text></svg>"
    )
  );
}

export interface Article {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  urlToImage: string | null;
  timeAgo: string;
}

interface ArticleCardProps {
  article: Article;
  isBookmarked: boolean;
  onBookmarkToggle: (article: Article) => void;
  onRemoveBookmark?: (article: Article) => void;
  showRemoveButton?: boolean;
}

export default function ArticleCard({
  article,
  isBookmarked,
  onBookmarkToggle,
  onRemoveBookmark,
  showRemoveButton = false,
}: ArticleCardProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const usePlaceholder = !(article.urlToImage && article.urlToImage.trim()) || imageFailed;

  const handleSummarize = useCallback(async () => {
    if (summary) {
      setExpanded(!expanded);
      return;
    }
    setLoadingSummary(true);
    setSummaryError(null);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: article.title,
          description: article.description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Summarization failed");
      setSummary(data.summary);
      setExpanded(true);
    } catch (err) {
      setSummaryError(err instanceof Error ? err.message : "Failed to summarize");
    } finally {
      setLoadingSummary(false);
    }
  }, [article, summary, expanded]);

  const handleShare = useCallback(async () => {
    const shareData = { title: article.title, url: article.url };
    if (typeof navigator?.share === "function") {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== "AbortError") fallbackCopy();
      }
    } else {
      fallbackCopy();
    }
  }, [article]);

  function fallbackCopy() {
    navigator.clipboard.writeText(article.url);
  }

  const handleBookmark = useCallback(() => {
    if (showRemoveButton && onRemoveBookmark) {
      onRemoveBookmark(article);
    } else {
      onBookmarkToggle(article);
    }
  }, [article, onBookmarkToggle, onRemoveBookmark, showRemoveButton]);

  const cleanDescription = stripHtml(article.description || "No description available.");

  return (
    <article
      className="feedora-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300"
      style={{
        background: "rgba(255, 255, 255, 0.55)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: "1px solid rgba(255, 255, 255, 0.85)",
        boxShadow:
          "0 4px 24px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.9)",
        transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
      }}
    >
        {/* Image area - 16/9 aspect, max 200px - uniform for all cards */}
        <div
          className="relative w-full max-h-[200px] overflow-hidden"
          style={{ aspectRatio: "16/9" }}
        >
          <img
            src={usePlaceholder ? getPlaceholder(article.source) : article.urlToImage!}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
            onError={() => {
              setImageFailed(true);
            }}
          />
          {/* Bottom gradient overlay fading to card */}
          <div
            className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
            style={{
              background: "linear-gradient(to top, rgba(0,0,0,0.15), transparent)",
            }}
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          {/* Source badge + Time */}
          <div className="mb-3 flex items-center gap-2">
            <span
              className="rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider"
              style={{
                borderColor: "rgba(217,119,6,0.5)",
                color: "#D97706",
              }}
            >
              {article.source}
            </span>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {article.timeAgo}
            </span>
          </div>

          {/* Headline - Playfair Display */}
          <h2
            className="mb-3 line-clamp-2 font-bold leading-snug"
            style={{
              fontFamily: "var(--font-playfair), Georgia, serif",
              fontSize: "1.1rem",
              lineHeight: 1.4,
              color: "var(--foreground)",
            }}
          >
            {article.title}
          </h2>

          {/* Description - Inter, 3 line clamp */}
          <p className="mb-4 line-clamp-3 text-sm text-stone-600 dark:text-stone-400">
            {cleanDescription}
          </p>

          {/* Divider */}
          <div className="mb-4 border-t border-stone-200/80 dark:border-stone-600/50" />

          {/* Action buttons */}
          <div className="mt-auto flex flex-wrap items-center gap-2">
            <button
              onClick={handleSummarize}
              disabled={loadingSummary}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-white shadow-sm transition-all duration-300 hover:shadow-md disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #D97706, #B45309)",
              }}
            >
              {loadingSummary ? (
                <>
                  <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Summarizing...
                </>
              ) : (
                <>✦ Summarize</>
              )}
            </button>
            <button
              onClick={handleBookmark}
              className={`rounded-full p-2 transition-colors duration-300 ${
                isBookmarked
                  ? "text-amber-500 hover:text-amber-600"
                  : "text-stone-400 hover:text-amber-500 dark:text-stone-500 dark:hover:text-amber-400"
              }`}
              aria-label={isBookmarked ? "Remove bookmark" : "Bookmark"}
            >
              <svg
                className="h-4 w-4"
                fill={isBookmarked ? "currentColor" : "none"}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </button>
            <button
              onClick={handleShare}
              className="rounded-full p-2 text-stone-400 transition-colors duration-300 hover:text-amber-500 dark:text-stone-500 dark:hover:text-amber-400"
              aria-label="Share"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
            </button>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto inline-flex items-center gap-1 text-sm font-medium transition-colors hover:opacity-90"
              style={{ color: "#D97706" }}
            >
              Read more →
            </a>
          </div>

          {/* AI Summary panel - slide down */}
          {(expanded || summaryError) && (
            <div
              className="feedora-summary mt-4 overflow-hidden rounded-xl border-l-4 p-4"
              style={{
                borderLeftColor: "#D97706",
                background: "rgba(217,119,6,0.06)",
                animation: "slideDown 0.3s ease-out",
              }}
            >
              <span
                className="mb-2 inline-block text-xs font-medium uppercase tracking-wider"
                style={{ color: "#D97706" }}
              >
                ✦ AI Summary
              </span>
              {summaryError ? (
                <p className="text-sm text-red-600 dark:text-red-400">{summaryError}</p>
              ) : (
                <p className="font-sans text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                  {summary}
                </p>
              )}
            </div>
          )}
        </div>
    </article>
  );
}

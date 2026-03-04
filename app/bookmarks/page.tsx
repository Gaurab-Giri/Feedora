"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import ArticleCard, { Article } from "@/components/ArticleCard";

const BOOKMARKS_KEY = "feedora_bookmarks";

function loadBookmarks(): Article[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBookmarks(items: Article[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(items));
  } catch {
    //
  }
}

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState<Article[]>([]);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("feedora-theme") === "dark";
    }
    return false;
  });

  useEffect(() => {
    setBookmarks(loadBookmarks());
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("feedora-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("feedora-theme", "light");
    }
  }, [darkMode]);

  const handleRemoveBookmark = useCallback((article: Article) => {
    setBookmarks((prev) => {
      const next = prev.filter((b) => b.url !== article.url);
      saveBookmarks(next);
      return next;
    });
  }, []);

  return (
    <div className="min-h-screen">
      {/* Compact header - frosted glass */}
      <header
        className="sticky top-0 z-50 w-full border-b transition-all duration-300"
        style={{
          background: darkMode ? "rgba(26, 24, 20, 0.8)" : "rgba(250, 250, 248, 0.75)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderColor: "rgba(217, 119, 6, 0.12)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <Link
            href="/"
            className="flex items-center gap-1.5 shrink-0 transition-opacity hover:opacity-90"
          >
            <span className="text-[#D97706] text-xl">✦</span>
            <span
              className="text-2xl font-semibold tracking-tight"
              style={{
                fontFamily: "var(--font-playfair), Georgia, serif",
                color: "var(--foreground)",
              }}
            >
              Feedora
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-full px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-amber-600 dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-amber-400"
            >
              ← Back to feed
            </Link>
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="rounded-full p-2.5 text-stone-600 transition-all duration-300 hover:bg-stone-100 hover:text-amber-600 dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-amber-400"
              aria-label={darkMode ? "Light mode" : "Dark mode"}
            >
              <span className="relative inline-block h-5 w-5">
                <svg
                  className={`absolute inset-0 h-5 w-5 transition-all duration-300 ${
                    darkMode ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <svg
                  className={`absolute inset-0 h-5 w-5 transition-all duration-300 ${
                    !darkMode ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <h1
          className="mb-2 text-3xl font-semibold"
          style={{
            fontFamily: "var(--font-playfair), Georgia, serif",
            color: "var(--foreground)",
          }}
        >
          Saved articles
        </h1>
        <p className="mb-10 text-stone-600 dark:text-stone-400">
          Your bookmarked articles from Feedora
        </p>

        {bookmarks.length === 0 ? (
          <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-amber-600/20 bg-white/30 py-16 backdrop-blur-sm dark:border-amber-500/20 dark:bg-white/5">
            <div className="mb-4 rounded-full bg-amber-100/80 p-4 dark:bg-amber-900/20">
              <svg
                className="h-12 w-12 text-amber-600 dark:text-amber-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
            </div>
            <p
              className="text-lg font-medium"
              style={{
                fontFamily: "var(--font-playfair), Georgia, serif",
                color: "var(--foreground)",
              }}
            >
              No bookmarks yet
            </p>
            <p className="mt-2 max-w-sm text-center text-sm text-stone-500 dark:text-stone-400">
              When you find an article you like, click the bookmark icon to save it here for later.
            </p>
            <Link
              href="/"
              className="mt-6 rounded-full px-8 py-3 font-medium text-white transition-all duration-300 hover:shadow-md"
              style={{
                background: "linear-gradient(135deg, #D97706, #B45309)",
              }}
            >
              Discover articles
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {bookmarks.map((article) => (
              <ArticleCard
                key={article.url}
                article={article}
                isBookmarked={true}
                onBookmarkToggle={() => {}}
                onRemoveBookmark={handleRemoveBookmark}
                showRemoveButton={true}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

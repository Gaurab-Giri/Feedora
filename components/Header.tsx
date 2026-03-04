"use client";

import { useCallback } from "react";
import Link from "next/link";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "technology", label: "Tech" },
  { id: "business", label: "Business" },
  { id: "world", label: "World" },
  { id: "science", label: "Science" },
  { id: "sports", label: "Sports" },
  { id: "health", label: "Health" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

interface HeaderProps {
  category: Category;
  onCategoryChange: (c: Category) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  darkMode: boolean;
  onDarkModeToggle: () => void;
}

export default function Header({
  category,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  darkMode,
  onDarkModeToggle,
}: HeaderProps) {
  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
    },
    []
  );

  const handleClearSearch = useCallback(() => {
    onSearchChange("");
  }, [onSearchChange]);

  return (
    <header
      className="sticky top-0 z-50 w-full border-b transition-all duration-300 feedora-header"
      style={{
        background: darkMode ? "rgba(26, 24, 20, 0.8)" : "rgba(250, 250, 248, 0.75)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderColor: "rgba(217, 119, 6, 0.12)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 md:px-6">
        <div className="flex items-center gap-4">
          {/* Logo - elegant serif wordmark */}
          <Link
            href="/"
            className="flex items-center gap-1.5 shrink-0 transition-opacity hover:opacity-90"
          >
            <span className="text-[#D97706] font-serif text-xl">✦</span>
            <span
              className="font-serif text-2xl font-semibold tracking-tight"
              style={{
                fontFamily: "var(--font-playfair), Georgia, serif",
                color: "var(--foreground)",
              }}
            >
              Feedora
            </span>
          </Link>
        </div>

        {/* Category tabs - pill shaped */}
        <nav className="flex overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex gap-2 min-w-max">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => onCategoryChange(c.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
                  category === c.id
                    ? "bg-[#D97706] text-white shadow-sm"
                    : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Search + Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 sm:min-w-[180px] sm:max-w-[260px]">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search articles..."
                className="w-full rounded-full border border-amber-600/20 bg-white/50 py-2.5 pl-4 pr-10 text-sm transition-all duration-300 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:ring-offset-2 dark:border-amber-500/20 dark:bg-white/5 dark:placeholder-stone-500 dark:focus:ring-offset-[#1a1814]"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="rounded-full p-1 text-stone-400 transition-colors hover:bg-stone-200 hover:text-stone-600 dark:hover:bg-stone-600 dark:hover:text-stone-200"
                    aria-label="Clear search"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </form>

          <Link
            href="/bookmarks"
            className="rounded-full p-2.5 text-stone-600 transition-colors hover:bg-stone-100 hover:text-[#D97706] dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-amber-400"
            aria-label="Saved articles"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </Link>

          {/* Dark mode toggle - smooth animated sun/moon */}
          <button
            onClick={onDarkModeToggle}
            className="rounded-full p-2.5 text-stone-600 transition-all duration-300 hover:bg-stone-100 hover:text-[#D97706] dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-amber-400"
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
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
  );
}

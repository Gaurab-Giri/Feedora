"use client";

import { useState, useEffect, useCallback } from "react";
import Header, { Category } from "@/components/Header";
import ArticleCard, { Article } from "@/components/ArticleCard";
import ArticleCardSkeleton from "@/components/ArticleCardSkeleton";

const CACHE_KEY = "feedora_news_cache";
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const REFRESH_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes
const PAGE_SIZE = 12;

function filterArticles(articles: Article[], query: string): Article[] {
  if (!query.trim()) return articles;
  const q = query.toLowerCase().trim();
  return articles.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      (a.description && a.description.toLowerCase().includes(q))
  );
}

function loadBookmarks(): Article[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("feedora_bookmarks");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBookmarks(items: Article[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("feedora_bookmarks", JSON.stringify(items));
  } catch {
    //
  }
}

function isBookmarked(article: Article, bookmarks: Article[]): boolean {
  return bookmarks.some((b) => b.url === article.url);
}

export default function Home() {
  const [category, setCategory] = useState<Category>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("feedora-theme") === "dark";
    }
    return false;
  });
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [bookmarks, setBookmarks] = useState<Article[]>([]);

  const loadNews = useCallback(async (cat: Category, skipCache = false) => {
    const cacheKey = `${CACHE_KEY}_${cat}`;
    if (!skipCache && typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const { data, ts } = JSON.parse(cached);
          if (Date.now() - ts < CACHE_TTL_MS && Array.isArray(data)) {
            setArticles(data);
            setLoading(false);
            return;
          }
        }
      } catch {
        //
      }
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/news?category=${cat}`);
      const json = await res.json();
      const list = json.articles || [];
      setArticles(list);

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(
            cacheKey,
            JSON.stringify({ data: list, ts: Date.now() })
          );
        } catch {
          //
        }
      }
    } catch (err) {
      console.error("Failed to load news:", err);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews(category);
    setPage(1);
  }, [category, loadNews]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  useEffect(() => {
    const interval = setInterval(() => loadNews(category, true), REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [category, loadNews]);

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

  const handleBookmarkToggle = useCallback((article: Article) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.url === article.url);
      const next = exists ? prev.filter((b) => b.url !== article.url) : [...prev, article];
      saveBookmarks(next);
      return next;
    });
  }, []);

  const filtered = filterArticles(articles, searchQuery);
  const paginated = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = paginated.length < filtered.length;

  return (
    <div className="min-h-screen">
      <Header
        category={category}
        onCategoryChange={setCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        darkMode={darkMode}
        onDarkModeToggle={() => setDarkMode((d) => !d)}
      />

      <main className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        {/* Hero section */}
        <div className="text-center py-12 px-4">
          <h1 className="font-playfair text-5xl font-bold text-stone-800 dark:text-stone-100 mb-3">
            Stay <span className="underline decoration-amber-500 decoration-4 underline-offset-4">Informed.</span>
          </h1>
          <p className="text-stone-500 dark:text-stone-400 text-lg">
            AI-powered news from the world&apos;s best sources.
          </p>
        </div>

        {loading && articles.length === 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <ArticleCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-amber-600/20 bg-white/30 py-16 backdrop-blur-sm dark:border-amber-500/20 dark:bg-white/5">
            <p className="text-lg font-medium text-stone-600 dark:text-stone-400">
              No results found
            </p>
            <p className="mt-2 text-sm text-stone-500 dark:text-stone-500">
              {searchQuery ? "Try a different search term." : "No articles in this category."}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {paginated.map((article) => (
                <ArticleCard
                  key={`${article.url}-${article.publishedAt}`}
                  article={article}
                  isBookmarked={isBookmarked(article, bookmarks)}
                  onBookmarkToggle={handleBookmarkToggle}
                />
              ))}
            </div>
            {hasMore && (
              <div className="mt-12 flex justify-center">
                <button
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-full border-2 border-amber-600 px-8 py-3 font-medium text-amber-600 transition-all duration-300 hover:bg-gradient-to-r hover:from-amber-600 hover:to-amber-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/30 dark:border-amber-500 dark:text-amber-400 dark:hover:from-amber-600 dark:hover:to-amber-700"
                >
                  Load more
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

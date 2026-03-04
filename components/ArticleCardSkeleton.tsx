"use client";

export default function ArticleCardSkeleton() {
  return (
    <div
      className="feedora-skeleton flex flex-col overflow-hidden rounded-2xl"
      style={{
        background: "rgba(255, 255, 255, 0.55)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: "1px solid rgba(255, 255, 255, 0.85)",
        boxShadow:
          "0 4px 24px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255,255,255,0.9)",
      }}
    >
      <div className="w-full max-h-[200px] skeleton-warm rounded-none" style={{ aspectRatio: "16/9" }} />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex gap-2">
          <div className="h-5 w-20 skeleton-warm rounded-full" />
          <div className="h-5 w-14 skeleton-warm rounded" />
        </div>
        <div className="mb-3 h-5 w-full skeleton-warm rounded" style={{ fontFamily: "var(--font-playfair)" }} />
        <div className="mb-3 h-5 w-[85%] skeleton-warm rounded" />
        <div className="mb-4 h-4 w-full skeleton-warm rounded" />
        <div className="mb-3 h-4 w-[90%] skeleton-warm rounded" />
        <div className="mb-4 border-t border-stone-200/80 dark:border-stone-600/50" />
        <div className="mt-auto flex gap-2">
          <div className="h-9 w-28 skeleton-warm rounded-full" />
          <div className="h-9 w-9 skeleton-warm rounded-full" />
          <div className="h-9 w-9 skeleton-warm rounded-full" />
          <div className="ml-auto h-9 w-24 skeleton-warm rounded" />
        </div>
      </div>
    </div>
  );
}

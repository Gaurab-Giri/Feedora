"use client";

export default function FeedoraLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden
    >
      {/* Newspaper */}
      <path
        d="M8 8h20a4 4 0 0 1 4 4v20H8V8z"
        className="fill-[#0d9488] dark:fill-teal-400"
      />
      <path d="M12 14h12M12 18h10M12 22h8" stroke="white" strokeWidth="1.2" strokeLinecap="round" opacity={0.9} />
      {/* Feather */}
      <path
        d="M24 4l-3 3c-2 2-4 4-4 6l-2 4c-2 2-4 4-6 6l-2 2"
        stroke="#0d9488"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="dark:stroke-teal-400"
      />
      <path
        d="M24 4l3 3c2 2 4 4 4 6l2 4c2 2 4 4 6 6l2 2"
        stroke="#0d9488"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="dark:stroke-teal-400"
      />
      <ellipse cx="24" cy="5" rx="2" ry="1.5" fill="#0d9488" className="dark:fill-teal-400" />
    </svg>
  );
}

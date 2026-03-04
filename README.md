# Feedora

**The world, summarized.**

A modern news aggregator app with AI summaries, bookmarks, and seamless reading across tech, business, world, science, sports, and health.

## Features

- **Multi-source news** — RSS feeds (BBC, Guardian, Reuters, CNN, TechCrunch, etc.) with NewsAPI fallback
- **AI summarization** — One-click summaries powered by Anthropic Claude
- **Bookmarks** — Save articles for later (localStorage)
- **Search** — Filter articles by headline/description in real time
- **Dark/Light mode** — Toggle with localStorage persistence
- **Share** — Web Share API with copy-link fallback
- **Responsive** — Mobile, tablet, and desktop friendly

## Setup

1. Clone and install:

```bash
npm install
```

2. Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

3. Add your API keys to `.env.local`:

```env
# Optional: NewsAPI.org (falls back to RSS if missing)
NEWS_API_KEY=your_newsapi_key

# Required for AI summarization
ANTHROPIC_API_KEY=your_anthropic_key
```

4. Run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Keys

- **NEWS_API_KEY** — Get one at [newsapi.org/register](https://newsapi.org/register). Optional; the app uses RSS feeds by default.
- **ANTHROPIC_API_KEY** — Get one at [console.anthropic.com](https://console.anthropic.com/). Required for the Summarize feature.

## Tech Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS 4
- TypeScript

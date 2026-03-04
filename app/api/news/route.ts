import { NextRequest, NextResponse } from "next/server";

const RSS_FEEDS: Record<string, string[]> = {
  technology: [
    "https://feeds.bbci.co.uk/news/technology/rss.xml",
    "https://feeds.arstechnica.com/arstechnica/index",
    "https://techcrunch.com/feed/",
    "https://www.theverge.com/rss/index.xml",
    "https://feeds.wired.com/wired/index",
  ],
  business: [
    "https://feeds.bbci.co.uk/news/business/rss.xml",
    "https://feeds.reuters.com/reuters/businessNews",
    "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",
  ],
  general: [
    "https://feeds.bbci.co.uk/news/world/rss.xml",
    "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
    "https://feeds.skynews.com/feeds/rss/world.rss",
    "https://www.independent.co.uk/news/rss",
    "https://feeds.reuters.com/reuters/topNews",
    "https://www.aljazeera.com/xml/rss/all.xml",
    "https://rss.cnn.com/rss/edition.rss",
  ],
  science: [
    "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml",
    "https://www.sciencedaily.com/rss/all.xml",
    "https://rss.nytimes.com/services/xml/rss/nyt/Science.xml",
    "https://www.nasa.gov/rss/dyn/breaking_news.rss",
  ],
  sports: [
    "https://feeds.bbci.co.uk/sport/rss.xml",
    "https://rss.nytimes.com/services/xml/rss/nyt/Sports.xml",
    "https://feeds.skynews.com/feeds/rss/sports.rss",
  ],
  health: [
    "https://feeds.bbci.co.uk/news/health/rss.xml",
    "https://rss.nytimes.com/services/xml/rss/nyt/Health.xml",
    "https://www.sciencedaily.com/rss/health_medicine.xml",
  ],
};

interface ParsedArticle {
  title: string;
  url: string;
  description: string;
  publishedAt: string;
  urlToImage: string | null;
  source: { name: string };
}

function stripHtml(text: string, maxLength = 200): string {
  if (!text) return "";
  const cleaned = text
    // Remove CDATA wrappers
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    // Remove all HTML tags
    .replace(/<[^>]*>/g, " ")
    // Decode HTML entities
    .replace(/&lt;/gi, "")
    .replace(/&gt;/gi, "")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#\d+;/gi, "")
    .replace(/&[a-z]+;/gi, "")
    // Remove leftover angle brackets
    .replace(/[<>]/g, "")
    // Clean up extra whitespace
    .replace(/\s+/g, " ")
    .trim();
  return maxLength > 0 ? cleaned.slice(0, maxLength) : cleaned;
}

function parseRSS(xmlText: string): ParsedArticle[] {
  const articles: ParsedArticle[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xmlText)) !== null) {
    const item = match[1];
    const get = (tag: string): string => {
      const m = item.match(
        new RegExp(
          "<" +
            tag +
            "[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></" +
            tag +
            ">|<" +
            tag +
            "[^>]*>([\\s\\S]*?)</" +
            tag +
            ">"
        )
      );
      return m ? (m[1] || m[2] || "").trim() : "";
    };
    const rawTitle = get("title");
    const title = stripHtml(rawTitle, 0); // 0 = no length limit for titles
    const link =
      get("link") || item.match(/<link\s*\/?>([^<]+)/)?.[1]?.trim() || "";

    // Extract description
    let description = "";
    const cdataMatch = item.match(
      /<description[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/description>/i
    );
    const plainMatch = item.match(
      /<description[^>]*>([\s\S]*?)<\/description>/i
    );
    const raw = cdataMatch?.[1] || plainMatch?.[1] || "";

    const sourceMatch = link.match(/^(?:https?:\/\/)?(?:www\.)?([^/]+)/);
    const sourceName =
      sourceMatch?.[1]?.replace(/\.(com|co\.uk|org)$/, "") || "News";

    // For Guardian and Al Jazeera articles, skip description entirely - too much HTML
    const isGuardian = link.includes("theguardian.com");
    const isAljaz = link.includes("aljazeera.com");

    if (isGuardian || isAljaz) {
      description = "";
    } else {
      description = raw
        .replace(/<!\[CDATA\[|\]\]>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/&lt;/gi, "")
        .replace(/&gt;/gi, "")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&nbsp;/gi, " ")
        .replace(/&#\d+;/gi, "")
        .replace(/&[a-z]+;/gi, "")
        .replace(/https?:\/\/\S+/g, "")
        .replace(/[<>\/]/g, "")
        .replace(/^\s*[a-z]\s+/i, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 200);
    }

    // If description still contains HTML-like patterns, clear it
    if (/^[a-z]\s|href=|<[a-z]|\[[0-9]/.test(description)) {
      description = "";
    }
    const pubDate = get("pubDate");
    const enclosureMatch = item.match(/<enclosure[^>]+url="([^"]+)"/);
    const mediaMatch = item.match(/<media:content[^>]+url="([^"]+)"/);
    const imgMatch = item.match(/<img[^>]+src="([^"]+)"/);
    const urlToImage =
      enclosureMatch?.[1] || mediaMatch?.[1] || imgMatch?.[1] || null;
    if (title && link) {
      articles.push({
        title,
        url: link,
        description,
        publishedAt: pubDate,
        urlToImage,
        source: { name: sourceName },
      });
    }
  }
  return articles;
}

function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return Math.floor(seconds / 60) + "m ago";
  if (seconds < 86400) return Math.floor(seconds / 3600) + "h ago";
  return Math.floor(seconds / 86400) + "d ago";
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get("category") || "").toLowerCase();

  const categoryMap: Record<string, string> = {
    all: "all",
    world: "general",
  };
  const mappedCategory = categoryMap[category] || category;

  const feeds =
    mappedCategory === "all"
      ? (Object.values(RSS_FEEDS) as string[][]).flat()
      : RSS_FEEDS[mappedCategory] || RSS_FEEDS.general;

  const allArticles: {
    title: string;
    description: string;
    url: string;
    source: string;
    publishedAt: string;
    urlToImage: string | null;
    timeAgo: string;
  }[] = [];

  await Promise.allSettled(
    feeds.map(async (feedUrl) => {
      try {
        console.log("[Feedora] Fetching:", feedUrl);
        const res = await fetch(feedUrl, {
          headers: { "User-Agent": "Mozilla/5.0 (compatible; Feedora/1.0)" },
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) {
          console.log("[Feedora] Failed:", feedUrl, res.status);
          return;
        }
        const xml = await res.text();
        const parsed = parseRSS(xml);
        console.log("[Feedora] Parsed", parsed.length, "articles from", feedUrl);
        for (const a of parsed) {
          allArticles.push({
            title: a.title,
            description: a.description,
            url: a.url,
            source: a.source.name,
            publishedAt: a.publishedAt,
            urlToImage: a.urlToImage,
            timeAgo: getTimeAgo(
              a.publishedAt ? new Date(a.publishedAt) : new Date()
            ),
          });
        }
      } catch (err) {
        console.log(
          "[Feedora] Error fetching",
          feedUrl,
          err instanceof Error ? err.message : String(err)
        );
      }
    })
  );

  const seen = new Set<string>();
  const unique = allArticles.filter((a) => {
    const key = a.title.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  unique.sort(
    (a, b) =>
      new Date(b.publishedAt || 0).getTime() -
      new Date(a.publishedAt || 0).getTime()
  );

  return NextResponse.json({ articles: unique.slice(0, 50) });
}

import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { title, description } = await request.json();

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "ANTHROPIC_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system:
          "You are a neutral news summarizer. Write a 3-sentence summary in completely original language. Rephrase all facts in plain conversational English. Never copy source text. Avoid passive voice. Be concise and factual.",
        messages: [
          {
            role: "user",
            content: `Headline: ${title}\n\nDescription: ${description || ""}`,
          },
        ],
      }),
    });

    const data = await response.json();
    const summary = data?.content?.[0]?.text;

    if (!summary) {
      throw new Error("No summary: " + JSON.stringify(data));
    }

    return NextResponse.json({ summary });
  } catch (error) {
    console.error("Summarize API error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to summarize article",
      },
      { status: 500 }
    );
  }
}

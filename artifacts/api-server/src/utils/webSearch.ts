export interface WebSource {
  title: string;
  url: string;
  snippet: string;
}

export interface WebSearchResult {
  context: string;
  sources: WebSource[];
}

const FETCH_TIMEOUT = 6000;

function timeout(ms: number): AbortSignal {
  return AbortSignal.timeout(ms);
}

function cleanHtml(text: string): string {
  return text.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'").trim();
}

/** DuckDuckGo Instant Answers — good for abstracts */
async function ddgSearch(query: string): Promise<{ abstract: string; url: string } | null> {
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
    const res = await fetch(url, { signal: timeout(FETCH_TIMEOUT) });
    if (!res.ok) return null;
    const data = await res.json() as { Abstract?: string; AbstractURL?: string };
    if (data.Abstract && data.AbstractURL) {
      return { abstract: data.Abstract, url: data.AbstractURL };
    }
    return null;
  } catch {
    return null;
  }
}

/** Wikipedia Search — reliable, free, no auth */
async function wikiSearch(query: string, limit = 3): Promise<WebSource[]> {
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=${limit}&origin=*`;
    const res = await fetch(searchUrl, { signal: timeout(FETCH_TIMEOUT) });
    if (!res.ok) return [];
    const data = await res.json() as { query?: { search?: Array<{ title: string; snippet: string }> } };
    const results = data.query?.search ?? [];

    const summaries = await Promise.all(
      results.slice(0, 3).map(async (r) => {
        try {
          const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(r.title)}`;
          const sumRes = await fetch(sumUrl, { signal: timeout(FETCH_TIMEOUT) });
          if (!sumRes.ok) return null;
          const sumData = await sumRes.json() as { title?: string; extract?: string; content_urls?: { desktop?: { page?: string } } };
          return {
            title: sumData.title ?? r.title,
            url: sumData.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(r.title)}`,
            snippet: (sumData.extract ?? cleanHtml(r.snippet)).slice(0, 300),
          };
        } catch {
          return null;
        }
      })
    );

    return summaries.filter((s): s is WebSource => s !== null);
  } catch {
    return [];
  }
}

/** Detect if query likely needs live/current information */
export function needsSearch(query: string): boolean {
  const lower = query.toLowerCase();
  const triggers = [
    "current", "latest", "today", "recent", "now", "news", "2024", "2025", "2026",
    "right now", "this year", "this month", "what is happening", "who is", "how many",
    "price", "stock", "weather", "election", "update", "released", "launched",
    "new", "trending", "live", "breaking",
  ];
  return triggers.some(t => lower.includes(t));
}

export async function webSearch(query: string): Promise<WebSearchResult> {
  const [wikiSources, ddgResult] = await Promise.all([
    wikiSearch(query, 3),
    ddgSearch(query),
  ]);

  const sources: WebSource[] = [];

  // Add DDG abstract as first source if useful
  if (ddgResult?.abstract && ddgResult.abstract.length > 50) {
    sources.push({
      title: "DuckDuckGo Instant Answer",
      url: ddgResult.url,
      snippet: ddgResult.abstract.slice(0, 400),
    });
  }

  sources.push(...wikiSources);

  // Build context string for AI
  const contextParts: string[] = [
    `The following is real-time web information retrieved to help answer the user's question. Use these sources to provide accurate, current information and cite them as [1], [2], etc. in your response.\n`,
  ];

  sources.forEach((s, i) => {
    contextParts.push(`[${i + 1}] **${s.title}**\nSource: ${s.url}\n${s.snippet}\n`);
  });

  const context = contextParts.join("\n");
  return { context, sources };
}

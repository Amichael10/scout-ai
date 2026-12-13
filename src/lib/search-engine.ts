export interface ExaPersonResult {
  title: string;
  url: string;
  author?: string;
  text?: string;
  highlights?: string[];
  publishedDate?: string;
  image?: string;
}

export function isValidProfileImageUrl(raw?: string | null): string | undefined {
  if (!raw || typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!/^https?:\/\//i.test(trimmed)) return undefined;
  if (/1x1|spacer|pixel|favicon\.ico/i.test(trimmed)) return undefined;
  return trimmed;
}

export function getSearchEngineStatus(): {
  exaAvailable: boolean;
  firecrawlAvailable: boolean;
} {
  return {
    exaAvailable: Boolean(process.env.EXA_API_KEY?.trim()),
    firecrawlAvailable: Boolean(process.env.FIRECRAWL_API_KEY?.trim()),
  };
}

export async function searchPeopleWithExa(input: {
  objective: string;
  geography: string;
  industries: string[];
  targetProfiles: string[];
  numResults?: number;
}): Promise<ExaPersonResult[]> {
  const apiKey = process.env.EXA_API_KEY?.trim();
  if (!apiKey) return [];

  const rolesPart = input.targetProfiles.slice(0, 3).join(" or ");
  const industriesPart = input.industries.slice(0, 3).join(", ");
  const query = `${rolesPart} in ${input.geography} working in ${industriesPart} — ${input.objective}`;

  const res = await fetch("https://api.exa.ai/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      query,
      category: "people",
      type: "auto",
      numResults: input.numResults ?? 8,
      contents: {
        text: { maxCharacters: 1600 },
        highlights: { numSentences: 4 },
        extras: { imageLinks: 2 },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Exa search failed (${res.status}): ${errText || "Unknown error"}`);
  }

  const data = await res.json();
  const rawResults = Array.isArray(data?.results) ? data.results : [];

  return rawResults
    .filter((r: { url?: string; title?: string }) => Boolean(r?.url && r?.title))
    .map(
      (r: {
        title: string;
        url: string;
        author?: string;
        text?: string;
        highlights?: string[];
        publishedDate?: string;
        image?: string;
        extras?: { imageLinks?: string[] };
      }) => {
        const candidateImage =
          isValidProfileImageUrl(r.image) ||
          isValidProfileImageUrl(r.extras?.imageLinks?.[0]);
        return {
          title: r.title,
          url: r.url,
          author: r.author,
          text: r.text,
          highlights: Array.isArray(r.highlights) ? r.highlights : [],
          publishedDate: r.publishedDate,
          image: candidateImage,
        };
      }
    );
}

export async function enrichUrlWithFirecrawl(url: string): Promise<{
  markdown: string;
  title?: string;
  description?: string;
  imageUrl?: string;
}> {
  const apiKey = process.env.FIRECRAWL_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("FIRECRAWL_API_KEY is not configured on the server.");
  }

  const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      url,
      formats: ["markdown"],
      onlyMainContent: true,
      timeout: 15000,
    }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || payload?.success === false) {
    const msg = payload?.error || `Firecrawl returned status ${res.status}`;
    throw new Error(msg);
  }

  const markdown = payload?.data?.markdown || "";
  if (!markdown) {
    throw new Error("Firecrawl returned empty page content (target site may block scraping).");
  }

  const meta = payload?.data?.metadata;
  const imageUrl =
    isValidProfileImageUrl(meta?.ogImage) ||
    isValidProfileImageUrl(meta?.twitterImage) ||
    isValidProfileImageUrl(meta?.image);

  return {
    markdown: markdown.slice(0, 4000),
    title: meta?.title,
    description: meta?.description,
    imageUrl,
  };
}

export async function fetchOgImageSafe(url: string): Promise<string | undefined> {
  if (!url || /linkedin\.com/i.test(url)) return undefined;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2200);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; ScoutAI/1.0)",
        Accept: "text/html",
      },
    });
    if (!res.ok) return undefined;
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) return undefined;

    const html = (await res.text()).slice(0, 24000);
    const match =
      html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i);
    if (!match?.[1]) return undefined;

    const resolved = new URL(match[1], url).toString();
    return isValidProfileImageUrl(resolved);
  } catch {
    return undefined;
  } finally {
    clearTimeout(timeout);
  }
}

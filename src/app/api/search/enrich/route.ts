import { NextResponse } from "next/server";
import { z } from "zod";
import { enrichUrlWithFirecrawl } from "@/lib/search-engine";

const EnrichRequestSchema = z.object({
  url: z.string().url("Please provide a valid source URL."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = EnrichRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid URL" },
        { status: 400 }
      );
    }

    const result = await enrichUrlWithFirecrawl(parsed.data.url);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not enrich URL with Firecrawl.",
      },
      { status: 422 }
    );
  }
}

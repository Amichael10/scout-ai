import { NextResponse } from "next/server";
import { discoverExpertsWithAI } from "@/lib/ai-engine";
import {
  DiscoverExpertsRequestSchema,
  DiscoverExpertsResponseSchema,
} from "@/lib/ai-schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = DiscoverExpertsRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid expert discovery request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await discoverExpertsWithAI({
      title: parsed.data.title,
      criteria: parsed.data.criteria,
      count: parsed.data.count,
      learnedConstraints: parsed.data.learnedConstraints,
      byok: parsed.data.byok,
    });
    const validated = DiscoverExpertsResponseSchema.parse(result);
    return NextResponse.json(validated);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Expert discovery failed. Please verify your AI provider key.",
      },
      { status: 500 }
    );
  }
}

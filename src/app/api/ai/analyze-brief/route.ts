import { NextResponse } from "next/server";
import { analyzeBriefWithAI } from "@/lib/ai-engine";
import { AnalyzeBriefRequestSchema, AnalyzeBriefResponseSchema } from "@/lib/ai-schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = AnalyzeBriefRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid research brief input",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await analyzeBriefWithAI(
      parsed.data.prompt,
      parsed.data.researchDepth,
      parsed.data.byok
    );
    const validated = AnalyzeBriefResponseSchema.parse(result);

    return NextResponse.json(validated);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to analyse brief right now. Please check your AI key or retry.",
      },
      { status: 500 }
    );
  }
}

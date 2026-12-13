import { NextResponse } from "next/server";
import { generateScreeningQuestionsWithAI } from "@/lib/ai-engine";
import {
  ScreeningQuestionsRequestSchema,
  ScreeningQuestionsResponseSchema,
} from "@/lib/ai-schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ScreeningQuestionsRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid screening question request" },
        { status: 400 }
      );
    }

    const result = await generateScreeningQuestionsWithAI(parsed.data);
    const validated = ScreeningQuestionsResponseSchema.parse(result);
    return NextResponse.json(validated);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate screening questions.",
      },
      { status: 500 }
    );
  }
}

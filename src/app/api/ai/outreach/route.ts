import { NextResponse } from "next/server";
import { generateOutreachWithAI } from "@/lib/ai-engine";
import { OutreachRequestSchema, OutreachResponseSchema } from "@/lib/ai-schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = OutreachRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid outreach generation payload" },
        { status: 400 }
      );
    }

    const result = await generateOutreachWithAI(parsed.data);
    const validated = OutreachResponseSchema.parse(result);
    return NextResponse.json(validated);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate outreach draft.",
      },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { verifyAIKeyConnection } from "@/lib/ai-engine";
import { VerifyKeyRequestSchema } from "@/lib/ai-schemas";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = VerifyKeyRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid provider, API key, and model ID." },
        { status: 400 }
      );
    }

    const result = await verifyAIKeyConnection(parsed.data);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not verify API key with the selected provider.",
      },
      { status: 400 }
    );
  }
}

import { NextResponse } from "next/server";
import { getServerAIProvider } from "@/lib/ai-engine";
import { getSearchEngineStatus } from "@/lib/search-engine";
import { isNeonAuthConfigured } from "@/lib/auth/server";
import { isNeonDatabaseConfigured } from "@/lib/db";

export async function GET() {
  const status = getServerAIProvider();
  const search = getSearchEngineStatus();
  return NextResponse.json({
    ...status,
    ...search,
    neonAuthAvailable: isNeonAuthConfigured(),
    neonDatabaseAvailable: isNeonDatabaseConfigured(),
  });
}

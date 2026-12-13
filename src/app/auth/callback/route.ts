import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = url.searchParams.get("next") || "/dashboard";
  // Supabase browser client automatically exchanges/detects URL auth params on redirect
  const redirectUrl = new URL(next, url.origin);
  url.searchParams.forEach((value, key) => {
    if (key !== "next") {
      redirectUrl.searchParams.set(key, value);
    }
  });
  return NextResponse.redirect(redirectUrl);
}

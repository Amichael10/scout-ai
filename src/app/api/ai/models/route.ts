import { NextResponse } from "next/server";
import { z } from "zod";
import { DEPRECATED_GEMINI_MODELS } from "@/lib/ai-providers";

const ListModelsSchema = z.object({
  provider: z.enum(["gemini", "openai", "anthropic", "custom"]),
  apiKey: z.string().trim().optional().default(""),
  baseUrl: z.string().trim().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ListModelsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid provider parameters." }, { status: 400 });
    }

    const { provider, apiKey, baseUrl } = parsed.data;
    const isLocalCustom =
      provider === "custom" &&
      Boolean(baseUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(baseUrl));

    if (!apiKey && !isLocalCustom) {
      return NextResponse.json(
        { error: "Paste an API key first to fetch available models." },
        { status: 400 }
      );
    }

    let models: { id: string; label: string }[] = [];

    if (provider === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || `Gemini returned ${res.status}`);
      }
      const rawModels = Array.isArray(data?.models) ? data.models : [];
      models = rawModels
        .filter(
          (m: { name?: string; supportedGenerationMethods?: string[] }) =>
            Array.isArray(m.supportedGenerationMethods) &&
            m.supportedGenerationMethods.includes("generateContent") &&
            typeof m.name === "string"
        )
        .map((m: { name: string; displayName?: string }) => {
          const id = m.name.replace(/^models\//, "");
          return {
            id,
            label: m.displayName || id,
          };
        })
        .filter((m: { id: string }) => !DEPRECATED_GEMINI_MODELS.has(m.id));
    } else if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/models", {
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || `Anthropic returned ${res.status}`);
      }
      const rawModels = Array.isArray(data?.data) ? data.data : [];
      models = rawModels.map((m: { id: string; display_name?: string }) => ({
        id: m.id,
        label: m.display_name || m.id,
      }));
    } else {
      let base = (baseUrl || "https://api.openai.com/v1").trim().replace(/\/+$/, "");
      base = base.replace(/\/chat\/completions$/, "").replace(/\/v2\/chat$/, "/v1");
      if (/^https?:\/\/api\.(deepseek|mistral|x|openai|together)\.(com|ai|xyz)$/i.test(base)) {
        base = `${base}/v1`;
      }
      if (base.includes("cohere.") && base.endsWith("/v2")) {
        base = base.replace(/\/v2$/, "/v1");
      }

      const headers: Record<string, string> = {};
      if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
      }

      const res = await fetch(`${base}/models`, { headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.message || `Provider returned ${res.status}`);
      }

      const rawList = Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.models)
          ? data.models
          : [];
      models = rawList
        .map((m: { id?: string; name?: string }) => {
          const id = m.id || m.name || "";
          return { id, label: id };
        })
        .filter((m: { id: string }) => Boolean(m.id));
    }

    return NextResponse.json({ models });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Could not fetch models from provider.",
      },
      { status: 400 }
    );
  }
}

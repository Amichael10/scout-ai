import { z } from "zod";
import {
  AnalyzeBriefResponseSchema,
  DiscoverExpertsResponseSchema,
  OutreachResponseSchema,
  ScreeningQuestionsResponseSchema,
} from "./ai-schemas";
import {
  enrichUrlWithFirecrawl,
  fetchOgImageSafe,
  getSearchEngineStatus,
  searchPeopleWithExa,
  type ExaPersonResult,
} from "./search-engine";
import {
  normalizeProviderModel,
  AI_PROVIDER_CATALOG,
} from "./ai-providers";
import type { BYOKCredentials, OutreachTone } from "@/types/scout";

type BriefAnalysis = z.infer<typeof AnalyzeBriefResponseSchema>;
type DiscoverExpertsResult = z.infer<typeof DiscoverExpertsResponseSchema>;
type ScreeningQuestionsResult = z.infer<typeof ScreeningQuestionsResponseSchema>;
type OutreachResult = z.infer<typeof OutreachResponseSchema>;

export function getServerAIProvider(): {
  available: boolean;
  provider: "gemini" | "openai" | "anthropic" | "none";
  label: string;
} {
  if (process.env.GEMINI_API_KEY) {
    return { available: true, provider: "gemini", label: "Scout AI · Gemini" };
  }
  if (process.env.OPENAI_API_KEY) {
    return { available: true, provider: "openai", label: "Scout AI · OpenAI" };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return { available: true, provider: "anthropic", label: "Scout AI · Claude" };
  }
  return { available: false, provider: "none", label: "Not configured" };
}

function resolveEffectiveCredentials(byok?: BYOKCredentials): {
  creds: BYOKCredentials | null;
  label: string;
} {
  if (byok?.apiKey?.trim() || (byok?.provider === "custom" && byok?.baseUrl?.trim())) {
    const normalizedModel = normalizeProviderModel(byok.provider, byok.model);
    const providerTitle =
      byok.provider === "gemini"
        ? "Gemini"
        : byok.provider === "openai"
          ? "ChatGPT"
          : byok.provider === "anthropic"
            ? "Claude"
            : "Custom AI";
    return {
      creds: {
        provider: byok.provider,
        apiKey: byok.apiKey.trim(),
        model: normalizedModel,
        baseUrl: byok.baseUrl?.trim(),
      },
      label: `${providerTitle} (${normalizedModel})`,
    };
  }

  if (process.env.GEMINI_API_KEY) {
    return {
      creds: {
        provider: "gemini",
        apiKey: process.env.GEMINI_API_KEY,
        model: AI_PROVIDER_CATALOG.gemini.defaultModel,
      },
      label: "Scout AI · Gemini",
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return {
      creds: {
        provider: "openai",
        apiKey: process.env.OPENAI_API_KEY,
        model: "gpt-4o-mini",
      },
      label: "Scout AI · OpenAI",
    };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return {
      creds: {
        provider: "anthropic",
        apiKey: process.env.ANTHROPIC_API_KEY,
        model: "claude-sonnet-4-20250514",
      },
      label: "Scout AI · Claude",
    };
  }

  return { creds: null, label: "Not configured" };
}

function extractJsonObject(raw: string): unknown {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const fenced = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : withoutThink;
  try {
    return JSON.parse(candidate);
  } catch {
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Model response did not contain valid JSON.");
  }
}

function resolveOpenAICompatibleEndpoint(rawBaseUrl?: string): {
  endpoint: string;
  isCohereV2: boolean;
  isOpenRouter: boolean;
} {
  let base = (rawBaseUrl || "https://api.openai.com/v1").trim().replace(/\/+$/, "");

  if (base.endsWith("/chat/completions")) {
    return {
      endpoint: base,
      isCohereV2: false,
      isOpenRouter: base.includes("openrouter.ai"),
    };
  }

  if (base.endsWith("/v2/chat") || base.endsWith("/v2")) {
    const endpoint = base.endsWith("/chat") ? base : `${base}/chat`;
    return {
      endpoint,
      isCohereV2: base.includes("cohere."),
      isOpenRouter: false,
    };
  }

  // Normalize bare hosts like https://api.deepseek.com or https://api.mistral.ai
  if (
    /^https?:\/\/api\.(deepseek|mistral|x|openai|together)\.(com|ai|xyz)$/i.test(base)
  ) {
    base = `${base}/v1`;
  }

  return {
    endpoint: `${base}/chat/completions`,
    isCohereV2: false,
    isOpenRouter: base.includes("openrouter.ai"),
  };
}

function extractTextFromPayload(payload: Record<string, unknown>): string {
  // OpenAI / DeepSeek / Groq / Mistral / OpenRouter / Cohere compatibility
  const choices = payload.choices as
    | Array<{ message?: { content?: unknown }; text?: unknown }>
    | undefined;
  const content = choices?.[0]?.message?.content ?? choices?.[0]?.text;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === "object" && part && "text" in part ? String(part.text) : ""))
      .join("");
  }

  // Cohere native v2 (/v2/chat)
  const message = payload.message as { content?: Array<{ text?: string }> } | undefined;
  if (Array.isArray(message?.content)) {
    return message.content.map((c) => c?.text || "").join("");
  }

  // Anthropic-compatible fallback
  const blocks = payload.content as Array<{ type?: string; text?: string }> | undefined;
  if (Array.isArray(blocks)) {
    const txt = blocks.find((b) => b?.type === "text")?.text;
    if (txt) return txt;
  }

  if (typeof payload.text === "string") return payload.text;
  return "";
}

async function callProviderJson<T>(
  creds: BYOKCredentials,
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodType<T>
): Promise<T> {
  let rawText = "";
  const effectiveModel = normalizeProviderModel(creds.provider, creds.model);

  if (creds.provider === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      effectiveModel
    )}:generateContent?key=${encodeURIComponent(creds.apiKey)}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.35,
        },
      }),
    });

    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = payload?.error?.message || `Gemini API returned ${res.status}`;
      throw new Error(msg);
    }
    rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  } else if (creds.provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": creds.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: effectiveModel,
        max_tokens: 4096,
        temperature: 0.35,
        system: `${systemPrompt}\n\nRespond with a single valid JSON object and no surrounding markdown.`,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = payload?.error?.message || `Anthropic API returned ${res.status}`;
      throw new Error(msg);
    }
    const block = Array.isArray(payload?.content)
      ? payload.content.find((c: { type?: string }) => c.type === "text")
      : null;
    rawText = block?.text || "";
  } else {
    // OpenAI or any Custom OpenAI/Cohere-compatible endpoint
    const { endpoint, isCohereV2, isOpenRouter } = resolveOpenAICompatibleEndpoint(
      creds.baseUrl
    );
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (creds.apiKey.trim()) {
      headers.Authorization = `Bearer ${creds.apiKey.trim()}`;
    }
    if (isOpenRouter) {
      headers["HTTP-Referer"] = "https://scout-ai.app";
      headers["X-Title"] = "Scout AI";
    }

    const strictSystem = `${systemPrompt}\n\nRespond strictly with a single valid JSON object and no surrounding markdown.`;
    const skipJsonFormat =
      isCohereV2 ||
      endpoint.includes("perplexity.ai") ||
      effectiveModel.includes("reasoner");

    const sendRequest = async (useJsonFormat: boolean) => {
      const bodyPayload: Record<string, unknown> = {
        model: effectiveModel,
        messages: [
          { role: "system", content: strictSystem },
          { role: "user", content: userPrompt },
        ],
      };
      if (!effectiveModel.includes("reasoner")) {
        bodyPayload.temperature = 0.35;
      }
      if (useJsonFormat) {
        bodyPayload.response_format = { type: "json_object" };
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(bodyPayload),
      });
      const payload = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      return { res, payload };
    };

    let { res, payload } = await sendRequest(!skipJsonFormat);

    // Fallback automatically if provider/model rejects response_format
    if (!res.ok && !skipJsonFormat && (res.status === 400 || res.status === 422)) {
      const errObj = payload?.error as { message?: string } | undefined;
      const errMsg = String(errObj?.message || payload?.message || "");
      if (/response_format|json_object|structured|unsupported|not supported/i.test(errMsg)) {
        ({ res, payload } = await sendRequest(false));
      }
    }

    if (!res.ok) {
      const errObj = payload?.error as { message?: string } | undefined;
      const msg =
        errObj?.message ||
        (typeof payload?.message === "string" ? payload.message : "") ||
        `AI provider API returned ${res.status}`;
      throw new Error(msg);
    }

    rawText = extractTextFromPayload(payload);
  }

  if (!rawText) {
    throw new Error("The AI provider returned an empty response.");
  }

  const parsed = extractJsonObject(rawText);
  const validated = schema.safeParse(parsed);
  if (!validated.success) {
    throw new Error(
      `Structured output validation failed: ${validated.error.issues[0]?.message || "invalid schema"}`
    );
  }
  return validated.data;
}

export async function verifyAIKeyConnection(creds: BYOKCredentials): Promise<{
  ok: boolean;
  latencyMs: number;
  provider: string;
  model: string;
}> {
  const start = Date.now();
  const PingSchema = z.object({ ok: z.boolean() });
  await callProviderJson(
    creds,
    'Respond strictly with JSON: {"ok": true}',
    'Confirm connectivity by returning {"ok": true}.',
    PingSchema
  );
  return {
    ok: true,
    latencyMs: Date.now() - start,
    provider: creds.provider,
    model: creds.model,
  };
}

export async function analyzeBriefWithAI(
  prompt: string,
  researchDepth: "focused" | "balanced" | "comprehensive" = "balanced",
  byok?: BYOKCredentials
): Promise<BriefAnalysis> {
  const { creds, label } = resolveEffectiveCredentials(byok);

  if (!creds) {
    throw new Error(
      "No AI provider configured. Set GEMINI_API_KEY on the server or connect an API key in Settings."
    );
  }

  const BriefCoreSchema = AnalyzeBriefResponseSchema.omit({ mode: true, modelLabel: true });
  const liveResult = await callProviderJson(
    creds,
    `You are Scout AI, a principal research strategist helping consulting teams turn natural-language business questions into structured expert discovery briefs. Return strict JSON matching the requested keys. Keep tone sober, precise, and free of hype.`,
    `Research brief request (${researchDepth} depth):\n"${prompt}"\n\nReturn a JSON object with exact keys:\n- title (string)\n- description (string, 1-2 sentences)\n- objective (string, concise research objective)\n- geography (string)\n- industries (string[], 3-5 items)\n- targetProfiles (string[], 4-6 job titles/archetypes)\n- experienceRequirements (string[], 2-4 requirements)\n- minYearsExperience (integer)\n- exclusionCriteria (string[], 2-3 exclusions)\n- researchQuestions (string[], 3-5 core questions)`,
    BriefCoreSchema
  );

  return {
    ...liveResult,
    mode: "live_ai",
    modelLabel: label,
  };
}

export async function discoverExpertsWithAI(input: {
  title: string;
  criteria: {
    objective: string;
    geography: string;
    industries: string[];
    targetProfiles: string[];
    experienceRequirements: string[];
    minYearsExperience: number;
    exclusionCriteria: string[];
    researchQuestions: string[];
  };
  count?: number;
  learnedConstraints?: string[];
  byok?: BYOKCredentials;
}): Promise<DiscoverExpertsResult> {
  const { creds, label } = resolveEffectiveCredentials(input.byok);
  const { exaAvailable, firecrawlAvailable } = getSearchEngineStatus();
  const count = input.count ?? 6;

  // 1. Try real people discovery via Exa.ai first when configured
  let exaPeople: ExaPersonResult[] = [];
  if (exaAvailable) {
    try {
      exaPeople = await searchPeopleWithExa({
        objective: input.criteria.objective,
        geography: input.criteria.geography,
        industries: input.criteria.industries,
        targetProfiles: input.criteria.targetProfiles,
        numResults: Math.min(10, Math.max(count, 6)),
      });
    } catch (err) {
      if (!creds) {
        throw err;
      }
    }
  }

  // Optional Firecrawl enrichment & profile image extraction
  const enrichedByUrl = new Map<string, string>();
  const imageByUrl = new Map<string, string>();
  for (const person of exaPeople) {
    if (person.image) {
      imageByUrl.set(person.url, person.image);
    }
  }

  if (exaPeople.length > 0) {
    const enrichUrls = new Set(
      firecrawlAvailable
        ? exaPeople.filter((p) => !p.url.includes("linkedin.com")).slice(0, 2).map((p) => p.url)
        : []
    );

    await Promise.all(
      exaPeople.slice(0, Math.min(8, exaPeople.length)).map(async (p) => {
        if (enrichUrls.has(p.url)) {
          try {
            const scraped = await enrichUrlWithFirecrawl(p.url);
            if (scraped.markdown) {
              enrichedByUrl.set(p.url, scraped.markdown.slice(0, 1200));
            }
            if (scraped.imageUrl && !imageByUrl.has(p.url)) {
              imageByUrl.set(p.url, scraped.imageUrl);
            }
            return;
          } catch {
            // Fall through to lightweight OG image check
          }
        }
        if (!imageByUrl.has(p.url)) {
          const ogImg = await fetchOgImageSafe(p.url);
          if (ogImg) {
            imageByUrl.set(p.url, ogImg);
          }
        }
      })
    );
  }

  // 2A. Best path: Real Exa profiles + User's LLM (Gemini / ChatGPT / Claude) synthesis
  if (exaPeople.length > 0 && creds) {
    const CoreSchema = DiscoverExpertsResponseSchema.omit({ mode: true, modelLabel: true });
    const serializedPeople = exaPeople
      .slice(0, count)
      .map((p, i) => {
        const extra = enrichedByUrl.get(p.url);
        return `[#${i + 1}] Title: ${p.title}\nURL: ${p.url}\nHighlights: ${(p.highlights || []).join(" | ")}\nExcerpt: ${(p.text || "").slice(0, 900)}${extra ? `\nFirecrawl Enriched Page:\n${extra}` : ""}`;
      })
      .join("\n\n---\n\n");

    const live = await callProviderJson(
      creds,
      `You are Scout AI's expert suitability evaluator. You MUST ground every candidate strictly in the real Exa.ai web profiles provided below—never invent fake people or fake URLs. Preserve each candidate's exact "sourceUrl" from the input, separate verified facts from AI inferences, and explicitly state what information is missing from the public profile.`,
      `Project: "${input.title}"
Objective: ${input.criteria.objective}
Geography: ${input.criteria.geography}
Industries: ${input.criteria.industries.join(", ")}
Target profiles: ${input.criteria.targetProfiles.join(", ")}
${input.learnedConstraints?.length ? `LEARNED EXCLUSIONS & USER CORRECTIONS IN THIS PROJECT (strictly apply these):\n- ${input.learnedConstraints.join("\n- ")}` : ""}

REAL CANDIDATE PROFILES FROM EXA WEB SEARCH:
${serializedPeople}

Evaluate and structure these real candidates into JSON:
1. "experts": array of objects (one per retrieved person, ranked highest to lowest matchScore 40-98):
   - name, title, company, previousCompany, location, country, yearsExperience (best conservative int estimate >= 1)
   - industries (string[]), skills (string[]), matchScore (int 40-98, equal to the sum of criteriaBreakdown scores)
   - oneLineSummary (string), bio (string grounded in retrieved text)
   - careerHistory: [{ role, company, period, location, highlight }] (1-3 entries based only on retrieved text)
   - recommendation (string), uncertaintyNote (string noting what wasn't verifiable from public snippet)
   - criteriaBreakdown: 4 objects summing to 100 maxScore (e.g. Industry relevance maxScore 30, Geographic relevance maxScore 25, Functional experience maxScore 25, Experience requirements maxScore 20). Each with: { criterion, strength ("strong"|"good"|"partial"|"gap"), score (int 0..maxScore), maxScore (int), summary, verifiedEvidence (string[] citing source URL), aiInferred (string[]), unverifiedClaims (string[] claimed on profile without independent corroboration), missingInfo (string[] completely absent from snippet), missingOrUnverified (string[] combined summary) }
   - researchRelevance (string), informationGaps (string[], 1-3 items), defaultScreeningQuestions (string[], 2-3 items)
   - sourceUrl (exact URL from input), sourceProvider ("exa")
2. "findingsSummary": 3 concise observations across the retrieved real candidates.
3. "clarification": optional { prompt, context, options: [{ id, label, description }] } highlighting one genuine trade-off noticed in this real candidate pool.`,
      CoreSchema
    );

    return {
      ...live,
      experts: live.experts.map((exp, idx) => {
        const resolvedUrl = exp.sourceUrl || exaPeople[idx]?.url;
        const resolvedImage =
          exp.imageUrl ||
          (resolvedUrl ? imageByUrl.get(resolvedUrl) : undefined) ||
          exaPeople[idx]?.image;
        return {
          ...exp,
          imageUrl: resolvedImage,
          sourceUrl: resolvedUrl,
          sourceProvider: enrichedByUrl.has(resolvedUrl || "") ? "firecrawl" : "exa",
        };
      }),
      mode: "live_ai",
      modelLabel: `Exa People Search + ${label}`,
    };
  }

  // 2B. Real Exa profiles structured cleanly even BEFORE user connects an LLM key!
  if (exaPeople.length > 0) {
    return buildStructuredExaResult(
      input.title,
      input.criteria,
      exaPeople,
      enrichedByUrl,
      imageByUrl
    );
  }

  if (!creds) {
    throw new Error(
      "No AI provider configured. Set GEMINI_API_KEY on the server or connect an API key in Settings."
    );
  }

  const CoreSchema = DiscoverExpertsResponseSchema.omit({ mode: true, modelLabel: true });
  const live = await callProviderJson(
    creds,
    `You are Scout AI's expert discovery and suitability evaluation engine. Generate realistic, clearly structured expert profiles tailored precisely to the client's research criteria, and clearly mark any gaps or uncertainties that require screening verification. Return strict JSON.`,
    `Project: "${input.title}"
Objective: ${input.criteria.objective}
Geography: ${input.criteria.geography}
Industries: ${input.criteria.industries.join(", ")}
Target profiles: ${input.criteria.targetProfiles.join(", ")}
Minimum experience: ${input.criteria.minYearsExperience} years
Exclusions: ${input.criteria.exclusionCriteria.join("; ") || "None"}
${input.learnedConstraints?.length ? `Learned user corrections in this project (strictly avoid matching):\n- ${input.learnedConstraints.join("\n- ")}` : ""}
Key questions: ${input.criteria.researchQuestions.join(" | ")}

Generate ${count} diverse expert profiles ranked from strongest to partial match (matchScore between 62 and 96).
Return JSON with:
1. "experts": array of ${count} objects, each with:
   - name, title, company, previousCompany, location (City, Country), country, yearsExperience (int)
   - industries (string[]), skills (string[]), matchScore (int 40-98, equal to sum of criteriaBreakdown scores)
   - oneLineSummary (string), bio (string, 2-3 sentences)
   - careerHistory: [{ role, company, period, location, highlight }] (2-3 entries)
   - recommendation (string: honest suitability advice + what to verify)
   - uncertaintyNote (string: clearly separate unverified claims from missing information)
   - criteriaBreakdown: 4 objects summing to 100 maxScore (Industry relevance maxScore 30, Geographic relevance maxScore 25, Functional experience maxScore 25, Experience requirements maxScore 20). Each with: { criterion, strength ("strong"|"good"|"partial"|"gap"), score (int 0..maxScore), maxScore (int), summary, verifiedEvidence (string[]), aiInferred (string[]), unverifiedClaims (string[]), missingInfo (string[]), missingOrUnverified (string[]) }
   - researchRelevance (string), informationGaps (string[], 1-3 items), defaultScreeningQuestions (string[], 2-3 items)
2. "findingsSummary": array of 3 concise preliminary industry hypotheses grounded in these profiles.
3. "clarification": optional object { prompt, context, options: [{ id, label, description }] } highlighting one genuine scope trade-off in this brief.`,
    CoreSchema
  );

  return {
    ...live,
    mode: "live_ai",
    modelLabel: label,
  };
}

export async function generateScreeningQuestionsWithAI(input: {
  expertName: string;
  expertTitle: string;
  expertCompany: string;
  researchObjective: string;
  informationGaps: string[];
  byok?: BYOKCredentials;
}): Promise<ScreeningQuestionsResult> {
  const { creds } = resolveEffectiveCredentials(input.byok);

  if (!creds) {
    throw new Error(
      "No AI provider configured. Set GEMINI_API_KEY on the server or connect an API key in Settings."
    );
  }

  const CoreSchema = ScreeningQuestionsResponseSchema.omit({ mode: true });
  const live = await callProviderJson(
    creds,
    `You are Scout AI. Generate 4 concise, incisive screening questions for a consulting interview. Target the expert's real experience and explicitly probe any information gaps.`,
    `Expert: ${input.expertName}, ${input.expertTitle} at ${input.expertCompany}.\nObjective: ${input.researchObjective}\nInformation gaps to verify: ${input.informationGaps.join("; ") || "None noted"}\nReturn JSON: { "questions": string[] }`,
    CoreSchema
  );
  return { ...live, mode: "live_ai" };
}

export async function generateOutreachWithAI(input: {
  expertName: string;
  expertTitle: string;
  expertCompany: string;
  expertLocation: string;
  relevantExperience: string;
  researchObjective: string;
  tone: OutreachTone;
  byok?: BYOKCredentials;
}): Promise<OutreachResult> {
  const { creds } = resolveEffectiveCredentials(input.byok);

  if (!creds) {
    throw new Error(
      "No AI provider configured. Set GEMINI_API_KEY on the server or connect an API key in Settings."
    );
  }

  const CoreSchema = OutreachResponseSchema.omit({ mode: true });
  const live = await callProviderJson(
    creds,
    `You are Scout AI drafting an expert consultation invitation on behalf of a research consultant. Keep the message respectful, specific, never pushy, and free of buzzwords. Match the requested tone (${input.tone}).`,
    `Expert: ${input.expertName} (${input.expertTitle}, ${input.expertCompany}, ${input.expertLocation})\nWhy relevant: ${input.relevantExperience}\nResearch objective: ${input.researchObjective}\nTone: ${input.tone}\nReturn JSON: { "subject": string, "body": string, "rationale": string }`,
    CoreSchema
  );
  return { ...live, mode: "live_ai" };
}

function buildStructuredExaResult(
  title: string,
  criteria: {
    objective: string;
    geography: string;
    industries: string[];
    targetProfiles: string[];
    minYearsExperience: number;
  },
  exaPeople: ExaPersonResult[],
  enrichedByUrl: Map<string, string>,
  imageByUrl: Map<string, string>
): DiscoverExpertsResult {
  const experts = exaPeople.slice(0, 8).map((person, idx) => {
    const cleanTitle = person.title.replace(/\s*\|\s*LinkedIn.*$/i, "").trim();
    const parts = cleanTitle.split(/\s+-\s+|\s+–\s+|\s+at\s+/i);
    const name = (person.author?.trim() || parts[0]?.trim() || cleanTitle)
      .replace(/[,;:\-–]+$/, "")
      .trim()
      .slice(0, 60);
    const role = parts[1]?.trim() || criteria.targetProfiles[0] || "Industry Specialist";
    const company = parts[2]?.trim() || new URL(person.url).hostname.replace(/^www\./, "");
    const rawExcerpt =
      enrichedByUrl.get(person.url) ||
      person.highlights?.join(" ") ||
      person.text ||
      `Public profile discovered for ${title}.`;
    const summary = rawExcerpt.replace(/\s+/g, " ").trim().slice(0, 190);
    const score = Math.max(68, 92 - idx * 3);
    const indScore = Math.round(score * 0.3);
    const geoScore = Math.round(score * 0.25);
    const funcScore = Math.round(score * 0.25);
    const expScore = Math.max(8, score - indScore - geoScore - funcScore);

    return {
      name,
      title: role,
      company,
      location: criteria.geography,
      country: criteria.geography,
      yearsExperience: Math.max(5, criteria.minYearsExperience || 5),
      industries: criteria.industries.slice(0, 3),
      skills: criteria.industries.slice(0, 3),
      matchScore: score,
      oneLineSummary: summary,
      bio: rawExcerpt.replace(/\s+/g, " ").trim().slice(0, 420),
      careerHistory: [
        {
          role,
          company,
          period: "Public Profile",
          location: criteria.geography,
          highlight: summary,
        },
      ],
      recommendation:
        "Public web profile retrieved via Exa People Search. Connect or configure an LLM key for deeper multi-criterion synthesis.",
      uncertaintyNote:
        "Self-reported web profile snippet; tenure duration, direct decision ownership, and NDA/conflict checks remain unverified or missing.",
      criteriaBreakdown: [
        {
          criterion: "Industry & domain relevance",
          strength: idx < 3 ? ("strong" as const) : ("good" as const),
          score: indScore,
          maxScore: 30,
          summary: `Retrieved from ${new URL(person.url).hostname} matching "${criteria.industries[0] || title}".`,
          verifiedEvidence: [`Source URL: ${person.url}`].concat(
            (person.highlights || []).slice(0, 2)
          ),
          aiInferred: ["Semantic match from Exa neural people index"],
          unverifiedClaims: ["Self-reported headline/bio role scope without independent reference check"],
          missingInfo: ["Sub-sector revenue scale and direct project metrics not shown in snippet"],
          missingOrUnverified: [
            "Self-reported headline/bio role scope without independent reference check",
          ],
        },
        {
          criterion: "Geographic relevance",
          strength: "good" as const,
          score: geoScore,
          maxScore: 25,
          summary: `Indexed for target market ${criteria.geography}.`,
          verifiedEvidence: [`Web index query matched ${criteria.geography}`],
          aiInferred: [],
          unverifiedClaims: ["Current physical location not independently confirmed beyond profile snippet"],
          missingInfo: [],
          missingOrUnverified: ["Current physical location requires screening confirmation"],
        },
        {
          criterion: "Functional experience",
          strength: idx < 3 ? ("good" as const) : ("partial" as const),
          score: funcScore,
          maxScore: 25,
          summary: `Public profile lists role as "${role}" at ${company}.`,
          verifiedEvidence: [],
          aiInferred: ["Title alignment suggests relevant operational background"],
          unverifiedClaims: ["Day-to-day operational ownership vs advisory capacity"],
          missingInfo: ["Recent 12-month hands-on project examples"],
          missingOrUnverified: ["Recent 12-month hands-on project examples"],
        },
        {
          criterion: "Experience & conflict readiness",
          strength: "partial" as const,
          score: expScore,
          maxScore: 20,
          summary: "Minimum tenure and conflict status must be confirmed directly.",
          verifiedEvidence: [],
          aiInferred: [],
          unverifiedClaims: [],
          missingInfo: [
            "Exact years of tenure",
            "Active NDA or competitor conflict status",
          ],
          missingOrUnverified: [
            "Exact years of experience and direct availability require screening",
          ],
        },
      ],
      researchRelevance: `Public profile aligned with ${criteria.objective}`,
      informationGaps: [
        "Verify exact tenure and current conflict-of-interest status",
        "Add a BYOK AI key for automated gap scoring against all criteria",
      ],
      defaultScreeningQuestions: [
        `Could you share an overview of your direct work related to ${criteria.industries[0] || title} in ${criteria.geography}?`,
        `Which specific adoption challenges have you observed firsthand over the past 24 months?`,
      ],
      imageUrl: imageByUrl.get(person.url) || person.image,
      sourceUrl: person.url,
      sourceProvider: enrichedByUrl.has(person.url) ? ("firecrawl" as const) : ("exa" as const),
    };
  });

  return {
    experts,
    findingsSummary: [
      `Retrieved ${experts.length} live public candidate profiles via Exa People Search for ${criteria.geography}.`,
      "Click any candidate's Source link to inspect their live profile, or use Enrich via Firecrawl on personal/company pages.",
    ],
    clarification: {
      prompt: `Retrieved ${experts.length} live candidates via Exa Search. Would you like to prioritise current operators or include independent advisors equally?`,
      context:
        "Operators provide active commercial insight while independent advisors have fewer NDA restrictions.",
      options: [
        {
          id: "balanced",
          label: "Balance operators and advisors (Recommended)",
          description: "Keep both active industry leaders and independent specialists.",
        },
        {
          id: "operators_only",
          label: "Prioritise active operators",
          description: "Focus on product and commercial leaders.",
        },
      ],
    },
    mode: "exa_index",
    modelLabel: "Exa People Search",
  };
}

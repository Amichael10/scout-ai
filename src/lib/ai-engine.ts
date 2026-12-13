import { z } from "zod";
import {
  AnalyzeBriefResponseSchema,
  DiscoverExpertsResponseSchema,
  OutreachResponseSchema,
  ScreeningQuestionsResponseSchema,
} from "./ai-schemas";
import {
  enrichUrlWithFirecrawl,
  getSearchEngineStatus,
  searchPeopleWithExa,
  type ExaPersonResult,
} from "./search-engine";
import type { BYOKCredentials, OutreachTone } from "@/types/scout";

type BriefAnalysis = z.infer<typeof AnalyzeBriefResponseSchema>;
type DiscoverExpertsResult = z.infer<typeof DiscoverExpertsResponseSchema>;
type ScreeningQuestionsResult = z.infer<typeof ScreeningQuestionsResponseSchema>;
type OutreachResult = z.infer<typeof OutreachResponseSchema>;

export function getServerAIProvider(): {
  available: boolean;
  provider: "gemini" | "openai" | "anthropic" | "demo";
  label: string;
} {
  if (process.env.GEMINI_API_KEY) {
    return { available: true, provider: "gemini", label: "Gemini Server API" };
  }
  if (process.env.OPENAI_API_KEY) {
    return { available: true, provider: "openai", label: "OpenAI Server API" };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return { available: true, provider: "anthropic", label: "Claude Server API" };
  }
  return { available: false, provider: "demo", label: "Built-in Demo Fallback" };
}

function resolveEffectiveCredentials(byok?: BYOKCredentials): {
  creds: BYOKCredentials | null;
  label: string;
} {
  if (byok?.apiKey?.trim()) {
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
        model: byok.model.trim(),
        baseUrl: byok.baseUrl?.trim(),
      },
      label: `${providerTitle} (${byok.model})`,
    };
  }

  if (process.env.GEMINI_API_KEY) {
    return {
      creds: {
        provider: "gemini",
        apiKey: process.env.GEMINI_API_KEY,
        model: "gemini-2.5-flash",
      },
      label: "Server Gemini",
    };
  }
  if (process.env.OPENAI_API_KEY) {
    return {
      creds: {
        provider: "openai",
        apiKey: process.env.OPENAI_API_KEY,
        model: "gpt-4o-mini",
      },
      label: "Server OpenAI",
    };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return {
      creds: {
        provider: "anthropic",
        apiKey: process.env.ANTHROPIC_API_KEY,
        model: "claude-sonnet-4-20250514",
      },
      label: "Server Claude",
    };
  }

  return { creds: null, label: "Demo Engine" };
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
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

async function callProviderJson<T>(
  creds: BYOKCredentials,
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodType<T>
): Promise<T> {
  let rawText = "";

  if (creds.provider === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      creds.model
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
        model: creds.model,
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
    // OpenAI or Custom OpenAI-compatible
    const base = (creds.baseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${creds.apiKey}`,
      },
      body: JSON.stringify({
        model: creds.model,
        temperature: 0.35,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = payload?.error?.message || `OpenAI-compatible API returned ${res.status}`;
      throw new Error(msg);
    }
    rawText = payload?.choices?.[0]?.message?.content || "";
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

  if (creds) {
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

  return buildDeterministicBriefAnalysis(prompt, researchDepth);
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

  // Optional Firecrawl enrichment on up to 2 non-LinkedIn public profile/bio pages
  const enrichedByUrl = new Map<string, string>();
  if (firecrawlAvailable && exaPeople.length > 0) {
    const enrichCandidates = exaPeople
      .filter((p) => !p.url.includes("linkedin.com"))
      .slice(0, 2);
    await Promise.all(
      enrichCandidates.map(async (p) => {
        try {
          const scraped = await enrichUrlWithFirecrawl(p.url);
          if (scraped.markdown) {
            enrichedByUrl.set(p.url, scraped.markdown.slice(0, 1200));
          }
        } catch {
          // Ignore per-URL scrape failures cleanly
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

REAL CANDIDATE PROFILES FROM EXA WEB SEARCH:
${serializedPeople}

Evaluate and structure these real candidates into JSON:
1. "experts": array of objects (one per retrieved person, ranked highest to lowest matchScore 40-98):
   - name, title, company, previousCompany, location, country, yearsExperience (best conservative int estimate >= 1)
   - industries (string[]), skills (string[]), matchScore (int 40-98)
   - oneLineSummary (string), bio (string grounded in retrieved text)
   - careerHistory: [{ role, company, period, location, highlight }] (1-3 entries based only on retrieved text)
   - recommendation (string), uncertaintyNote (string noting what wasn't verifiable from public snippet)
   - criteriaBreakdown: 2-3 objects [{ criterion, strength ("strong"|"good"|"partial"|"gap"), summary, verifiedEvidence (string[] citing source), aiInferred (string[]), missingOrUnverified (string[]) }]
   - researchRelevance (string), informationGaps (string[], 1-3 items), defaultScreeningQuestions (string[], 2-3 items)
   - sourceUrl (exact URL from input), sourceProvider ("exa")
2. "findingsSummary": 3 concise observations across the retrieved real candidates.
3. "clarification": optional { prompt, context, options: [{ id, label, description }] } highlighting one genuine trade-off noticed in this real candidate pool.`,
      CoreSchema
    );

    return {
      ...live,
      experts: live.experts.map((exp, idx) => ({
        ...exp,
        sourceUrl: exp.sourceUrl || exaPeople[idx]?.url,
        sourceProvider: enrichedByUrl.has(exp.sourceUrl || exaPeople[idx]?.url || "")
          ? "firecrawl"
          : "exa",
      })),
      mode: "live_ai",
      modelLabel: `Exa People Search + ${label}`,
    };
  }

  // 2B. Real Exa profiles structured cleanly even BEFORE user connects an LLM key!
  if (exaPeople.length > 0) {
    return buildStructuredExaResult(input.title, input.criteria, exaPeople, enrichedByUrl);
  }

  if (!creds) {
    return buildFallbackDiscovery(input.title, input.criteria);
  }

  const CoreSchema = DiscoverExpertsResponseSchema.omit({ mode: true, modelLabel: true });
  const live = await callProviderJson(
    creds,
    `You are Scout AI's expert discovery and suitability evaluation engine. Generate realistic, clearly fictional illustrative expert archetypes tailored precisely to the client's research criteria—never real private individuals' personal details, and clearly mark any gaps/uncertainties that require screening verification. Return strict JSON.`,
    `Project: "${input.title}"
Objective: ${input.criteria.objective}
Geography: ${input.criteria.geography}
Industries: ${input.criteria.industries.join(", ")}
Target profiles: ${input.criteria.targetProfiles.join(", ")}
Minimum experience: ${input.criteria.minYearsExperience} years
Exclusions: ${input.criteria.exclusionCriteria.join("; ") || "None"}
Key questions: ${input.criteria.researchQuestions.join(" | ")}

Generate ${count} diverse fictional expert profiles ranked from strongest to partial match (matchScore between 62 and 96).
Return JSON with:
1. "experts": array of ${count} objects, each with:
   - name, title, company, previousCompany, location (City, Country), country, yearsExperience (int)
   - industries (string[]), skills (string[]), matchScore (int 40-98)
   - oneLineSummary (string), bio (string, 2-3 sentences)
   - careerHistory: [{ role, company, period, location, highlight }] (2-3 entries)
   - recommendation (string: honest suitability advice + what to verify)
   - uncertaintyNote (string: what is inferred vs verified)
   - criteriaBreakdown: 2-4 objects [{ criterion, strength ("strong"|"good"|"partial"|"gap"), summary, verifiedEvidence (string[]), aiInferred (string[]), missingOrUnverified (string[]) }]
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

  if (creds) {
    const CoreSchema = ScreeningQuestionsResponseSchema.omit({ mode: true });
    const live = await callProviderJson(
      creds,
      `You are Scout AI. Generate 4 concise, incisive screening questions for a consulting interview. Target the expert's real experience and explicitly probe any information gaps.`,
      `Expert: ${input.expertName}, ${input.expertTitle} at ${input.expertCompany}.\nObjective: ${input.researchObjective}\nInformation gaps to verify: ${input.informationGaps.join("; ") || "None noted"}\nReturn JSON: { "questions": string[] }`,
      CoreSchema
    );
    return { ...live, mode: "live_ai" };
  }

  const gapProbe =
    input.informationGaps.length > 0
      ? `Before we schedule, could you clarify your hands-on exposure to ${input.informationGaps[0].toLowerCase()}?`
      : `Which operational metrics from your tenure at ${input.expertCompany.split("·")[0].trim()} are you comfortable discussing at a directional level?`;

  return {
    questions: [
      `In your role as ${input.expertTitle}, what were the clearest drivers of customer adoption you observed directly?`,
      `Where did product or regulatory constraints slow execution most noticeably?`,
      gapProbe,
      `How have competitive dynamics between incumbents and newer entrants shifted over the past 24 months?`,
    ],
    mode: "demo",
  };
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

  if (creds) {
    const CoreSchema = OutreachResponseSchema.omit({ mode: true });
    const live = await callProviderJson(
      creds,
      `You are Scout AI drafting an expert consultation invitation on behalf of a research consultant. Keep the message respectful, specific, never pushy, and free of buzzwords. Match the requested tone (${input.tone}).`,
      `Expert: ${input.expertName} (${input.expertTitle}, ${input.expertCompany}, ${input.expertLocation})\nWhy relevant: ${input.relevantExperience}\nResearch objective: ${input.researchObjective}\nTone: ${input.tone}\nReturn JSON: { "subject": string, "body": string, "rationale": string }`,
      CoreSchema
    );
    return { ...live, mode: "live_ai" };
  }

  const firstName = input.expertName.split(" ")[0];
  const companyClean = input.expertCompany.split("·")[0].trim();

  const templates: Record<OutreachTone, { subject: string; body: string; rationale: string }> = {
    professional: {
      subject: `Invitation to share insights: ${truncateObjective(input.researchObjective)}`,
      body: `Hello ${firstName},\n\nI'm reaching out as part of a research project examining ${lowercaseStart(input.researchObjective)}\n\nGiven your experience as ${input.expertTitle} (${companyClean}) and your perspective in ${input.expertLocation}, we would value your views on the practical opportunities and challenges shaping the market.\n\nWould you be available for a confidential 45-minute conversation next week?`,
      rationale: `Balanced professional invitation highlighting ${firstName}'s tenure at ${companyClean} and ${input.expertLocation} context.`,
    },
    friendly: {
      subject: `Quick research note — your perspective on ${truncateObjective(input.researchObjective)}`,
      body: `Hi ${firstName},\n\nHope your week is going well. I'm currently leading a research study exploring ${lowercaseStart(input.researchObjective)}\n\nYour background as ${input.expertTitle} really stood out to our team—especially ${lowercaseStart(input.relevantExperience)}\n\nIf you're open to it, we'd love to book a 45-minute chat at a time that works for you. Happy to share the high-level discussion guide beforehand.`,
      rationale: `Warm conversational tone referencing ${firstName}'s specific domain relevance while keeping expectations light.`,
    },
    concise: {
      subject: `45-min research call: ${truncateObjective(input.researchObjective)}`,
      body: `Hello ${firstName},\n\nWe're conducting an expert study on ${lowercaseStart(input.researchObjective)}\n\nGiven your work as ${input.expertTitle} at ${companyClean}, your operational perspective would directly inform our findings. Would you have 45 minutes for a confidential consultation next week?\n\nHappy to work around your schedule.`,
      rationale: `Tight, executive-friendly 3-sentence format optimized for busy operators.`,
    },
    formal: {
      subject: `Consultation request regarding ${truncateObjective(input.researchObjective)}`,
      body: `Dear ${firstName},\n\nOur research practice is conducting an independent industry assessment focused on ${lowercaseStart(input.researchObjective)}\n\nIn light of your senior experience as ${input.expertTitle} with ${companyClean} in ${input.expertLocation}, we would be grateful for the opportunity to include your perspective in our expert interviews.\n\nPlease let us know if you might be available for a 45-minute confidential discussion over the next two weeks.`,
      rationale: `Measured, formal register suitable for senior executives and regulatory advisors.`,
    },
  };

  return {
    ...templates[input.tone],
    mode: "demo",
  };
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
  enrichedByUrl: Map<string, string>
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
        "Real public profile retrieved via Exa People Search. Connect a Gemini, ChatGPT, or Claude key in Settings for deeper LLM synthesis.",
      uncertaintyNote:
        "Parsed directly from Exa public web index; exact tenure years and conflict checks require human screening.",
      criteriaBreakdown: [
        {
          criterion: "Public web & role match",
          strength: idx < 3 ? ("strong" as const) : ("good" as const),
          summary: `Retrieved from ${new URL(person.url).hostname} matching "${criteria.industries[0] || title}".`,
          verifiedEvidence: [`Live URL: ${person.url}`].concat(
            (person.highlights || []).slice(0, 2)
          ),
          aiInferred: ["Semantic match from Exa neural people index"],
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
    mode: "live_ai",
    modelLabel: "Exa People Search",
  };
}

function buildFallbackDiscovery(
  title: string,
  criteria: {
    objective: string;
    geography: string;
    industries: string[];
    targetProfiles: string[];
    minYearsExperience: number;
  }
): DiscoverExpertsResult {
  const ind1 = criteria.industries[0] || "Industry Strategy";
  const ind2 = criteria.industries[1] || "Operations";
  const geo = criteria.geography || "Global";
  const role1 = criteria.targetProfiles[0] || "Former Functional Director";
  const role2 = criteria.targetProfiles[1] || "Senior Product & Market Lead";
  const role3 = criteria.targetProfiles[2] || "Regulatory & Policy Advisor";
  const years = Math.max(5, criteria.minYearsExperience || 5);

  return {
    mode: "demo",
    modelLabel: "Fallback Template (connect an AI key in Settings for live generation)",
    findingsSummary: [
      `Preliminary scope highlights ${ind1} execution challenges across ${geo}.`,
      `Connect your Gemini, ChatGPT, or Claude API key in Settings to generate live domain-deep expert profiles for "${title}".`,
    ],
    clarification: {
      prompt: `Your brief spans ${ind1} in ${geo}. Should Scout prioritise hands-on commercial operators or balance with regulatory/advisory specialists?`,
      context:
        "Operators provide ground-truth execution and pricing detail; advisors provide broader ecosystem benchmarks.",
      options: [
        {
          id: "balanced",
          label: "Balance operators and advisors (Recommended)",
          description: "Combine commercial leaders with policy and ecosystem perspectives.",
        },
        {
          id: "operators_only",
          label: "Prioritise commercial operators",
          description: "Weight active/former P&L and product leaders highest.",
        },
      ],
    },
    experts: [
      {
        name: "Dr. Elena Vance",
        title: role1,
        company: `${ind1} Advisory Group`,
        location: geo,
        country: geo,
        yearsExperience: years + 4,
        industries: criteria.industries.slice(0, 3),
        skills: [ind1, ind2, "Market Entry", "Unit Economics"],
        matchScore: 91,
        oneLineSummary: `Senior ${ind1} operator with ${years + 4} years scaling commercial operations in ${geo}.`,
        bio: `Illustrative template profile generated in fallback mode for "${title}". Connect your Gemini, OpenAI, or Claude API key in Settings -> AI Providers to run real AI expert discovery.`,
        careerHistory: [
          {
            role: role1,
            company: `${ind1} Group`,
            period: "2021 – Present",
            location: geo,
            highlight: `Led commercial strategy and operational scaling across ${geo}.`,
          },
        ],
        recommendation:
          "Strong structural fit for core research questions. Connect a BYOK AI key for real-time tailored profiling.",
        uncertaintyNote:
          "Generated via fallback template because no user AI key is currently connected.",
        criteriaBreakdown: [
          {
            criterion: "Domain & geography fit",
            strength: "strong",
            summary: `Aligned with ${ind1} in ${geo}.`,
            verifiedEvidence: [`Fallback profile aligned to ${geo}`],
            aiInferred: ["Operational execution insight"],
            missingOrUnverified: ["Live AI enrichment pending API key connection"],
          },
        ],
        researchRelevance: `Directly addresses ${criteria.objective}`,
        informationGaps: ["Connect Gemini, ChatGPT, or Claude key for live bespoke candidates"],
        defaultScreeningQuestions: [
          `What are the largest adoption barriers you observed in ${ind1} across ${geo}?`,
          `Where do incumbent operators struggle most when adapting to new models?`,
        ],
      },
      {
        name: "Marcus Sterling",
        title: role2,
        company: `${ind2} Labs`,
        location: geo,
        country: geo,
        yearsExperience: years + 2,
        industries: criteria.industries.slice(0, 2),
        skills: [ind2, "Product Strategy", "Go-to-Market"],
        matchScore: 84,
        oneLineSummary: `Product and GTM leader focused on ${ind2} workflows in ${geo}.`,
        bio: `Illustrative fallback profile for "${title}". Add your own Gemini, ChatGPT, or Claude API key to generate rich multi-candidate evaluations.`,
        careerHistory: [
          {
            role: role2,
            company: `${ind2} Labs`,
            period: "2020 – Present",
            location: geo,
            highlight: `Scaled customer onboarding and commercial partnerships.`,
          },
        ],
        recommendation: "Good operator match for product and customer friction questions.",
        uncertaintyNote: "Fallback template profile — connect an API key for live AI generation.",
        criteriaBreakdown: [
          {
            criterion: "Product & operational depth",
            strength: "good",
            summary: `Covers ${ind2} product workflows.`,
            verifiedEvidence: [`${years + 2} years tenure`],
            aiInferred: ["Customer conversion visibility"],
            missingOrUnverified: ["Direct regulatory exposure"],
          },
        ],
        researchRelevance: `Strong perspective on ${ind2} execution.`,
        informationGaps: ["Regulatory compliance depth"],
        defaultScreeningQuestions: [
          `Which customer segments adopted fastest in your ${geo} rollout?`,
          `What onboarding friction caused the highest drop-off?`,
        ],
      },
      {
        name: "Nadia Al-Mansoor",
        title: role3,
        company: `Policy & Market Partners`,
        location: geo,
        country: geo,
        yearsExperience: years + 5,
        industries: criteria.industries.slice(0, 3),
        skills: ["Regulatory Strategy", "Market Structure", ind1],
        matchScore: 78,
        oneLineSummary: `Policy and ecosystem advisor tracking ${ind1} regulation in ${geo}.`,
        bio: `Illustrative fallback advisor profile. Connect a BYOK API key to generate bespoke experts tailored to your exact niche.`,
        careerHistory: [
          {
            role: role3,
            company: "Policy & Market Partners",
            period: "2019 – Present",
            location: geo,
            highlight: `Advises industry coalitions and institutional investors on ${ind1} rules.`,
          },
        ],
        recommendation: "Valuable regulatory counterweight alongside commercial operators.",
        uncertaintyNote: "Fallback template profile — connect an API key for live AI generation.",
        criteriaBreakdown: [
          {
            criterion: "Regulatory & ecosystem context",
            strength: "strong",
            summary: `Deep ${geo} regulatory fluency.`,
            verifiedEvidence: [`${years + 5} years advisory tenure`],
            aiInferred: ["Policy outlook visibility"],
            missingOrUnverified: ["Direct commercial P&L ownership"],
          },
        ],
        researchRelevance: `Clarifies policy and market-structure constraints in ${geo}.`,
        informationGaps: ["Hands-on product P&L ownership"],
        defaultScreeningQuestions: [
          `Which policy changes are most likely to reshape ${ind1} over the next 24 months?`,
          `Where do compliance rules create unintended friction for operators?`,
        ],
      },
    ],
  };
}

function buildDeterministicBriefAnalysis(
  prompt: string,
  researchDepth: "focused" | "balanced" | "comprehensive"
): BriefAnalysis {
  const normalized = prompt.toLowerCase();

  const isNigeriaDigitalBanking =
    normalized.includes("nigeria") ||
    (normalized.includes("digital banking") &&
      (normalized.includes("payment") || normalized.includes("small business")));

  if (isNigeriaDigitalBanking) {
    return {
      title: "Digital Banking Adoption in Nigeria",
      description:
        "Investigating digital banking adoption drivers, SME payment workflows, legacy bank vs. fintech competition, and mobile money dynamics in Nigeria.",
      objective:
        "Understand the adoption, challenges and future opportunities of digital banking in Nigeria.",
      geography: "Nigeria",
      industries: ["Financial services", "Banking", "Fintech", "Digital payments"],
      targetProfiles: [
        "Former Heads of Digital Banking",
        "Payments Product Managers",
        "Financial Inclusion Specialists",
        "Fintech Founders",
        "Banking Technology Consultants",
      ],
      experienceRequirements: [
        "At least 5 years of relevant experience.",
        "Direct exposure to the Nigerian market.",
        "Familiarity with digital financial products.",
      ],
      minYearsExperience: 5,
      exclusionCriteria: [
        "Purely academic researchers without operational or policy exposure",
        "Consultants lacking direct West African market tenure",
      ],
      researchQuestions:
        researchDepth === "focused"
          ? [
              "What drives digital banking adoption?",
              "What prevents customers from adopting digital financial services?",
              "How are traditional banks competing with fintech companies?",
            ]
          : [
              "What drives digital banking adoption?",
              "What prevents customers from adopting digital financial services?",
              "How are traditional banks competing with fintech companies?",
              "What role does mobile money play?",
            ],
      mode: "demo",
      modelLabel: "Built-in Fallback (Add API key for Live AI)",
    };
  }

  const geography = detectGeography(normalized);
  const domain = detectDomain(normalized);
  const cleanObjective = prompt.trim().endsWith(".") ? prompt.trim() : `${prompt.trim()}.`;

  const shortTitle =
    prompt.trim().length > 54
      ? `${domain.titlePrefix} in ${geography}`
      : prompt.trim().replace(/^(i want to understand|explore|research|understand)\s+/i, "");

  const formattedTitle =
    shortTitle.charAt(0).toUpperCase() + shortTitle.slice(1).replace(/\.$/, "");

  return {
    title: formattedTitle,
    description: `Structured expert discovery exploring ${domain.topic} across ${geography}.`,
    objective: `Understand ${cleanObjective.replace(/^(i want to understand|we want to understand)\s+/i, "")}`,
    geography,
    industries: domain.industries,
    targetProfiles: domain.targetProfiles,
    experienceRequirements: [
      `At least ${researchDepth === "comprehensive" ? 7 : 5} years of relevant operational experience.`,
      `Direct exposure to ${geography} market dynamics.`,
      `Hands-on familiarity with ${domain.topic}.`,
    ],
    minYearsExperience: researchDepth === "comprehensive" ? 7 : 5,
    exclusionCriteria: [
      "Generalist advisors without primary operating or regulatory experience",
      "Active vendor sales representatives with commercial bias",
    ],
    researchQuestions: domain.questions,
    mode: "demo",
    modelLabel: "Built-in Fallback (Add API key for Live AI)",
  };
}

function detectGeography(text: string): string {
  const geoMap: Array<[string, string]> = [
    ["nigeria", "Nigeria"],
    ["ghana", "Ghana"],
    ["kenya", "Kenya"],
    ["africa", "Sub-Saharan Africa"],
    ["germany", "Germany"],
    ["europe", "Europe"],
    ["uk", "United Kingdom"],
    ["united kingdom", "United Kingdom"],
    ["us", "United States"],
    ["united states", "United States"],
    ["southeast asia", "Southeast Asia"],
    ["india", "India"],
    ["latam", "Latin America"],
  ];
  for (const [key, label] of geoMap) {
    if (text.includes(key)) return label;
  }
  return "Global / Multi-market";
}

function detectDomain(text: string): {
  titlePrefix: string;
  topic: string;
  industries: string[];
  targetProfiles: string[];
  questions: string[];
} {
  if (text.includes("health") || text.includes("clinical") || text.includes("hospital")) {
    return {
      titlePrefix: "Clinical AI & Healthcare Workflow Adoption",
      topic: "clinical workflow automation and health-system procurement",
      industries: ["Healthcare IT", "Clinical Operations", "Medical AI", "Health Systems"],
      targetProfiles: [
        "Chief Medical Information Officers",
        "Hospital Digital Transformation Directors",
        "Clinical AI Governance Leads",
        "Health-Tech Regulatory Specialists",
      ],
      questions: [
        "Which clinical workflows show measurable time savings without increasing alert fatigue?",
        "How do hospital governance committees evaluate AI liability and validation?",
        "What procurement bottlenecks slow enterprise deployment?",
        "How does clinician trust differ across specialties?",
      ],
    };
  }

  if (text.includes("lending") || text.includes("credit") || text.includes("loan")) {
    return {
      titlePrefix: "Digital Credit & Consumer Lending Dynamics",
      topic: "alternative underwriting, repayment behavior, and lending regulation",
      industries: ["Consumer Lending", "Fintech", "Financial services", "Credit Infrastructure"],
      targetProfiles: [
        "Chief Risk Officers",
        "Credit Underwriting Leads",
        "Digital Lending Founders",
        "Consumer Credit Policy Advisors",
      ],
      questions: [
        "Which alternative data sources best predict repayment reliability?",
        "How are digital lenders balancing growth with default management?",
        "What regulatory constraints shape pricing and collections?",
        "How do customer retention dynamics differ between salary and SME borrowers?",
      ],
    };
  }

  return {
    titlePrefix: "Market Structure & Operator Adoption",
    topic: "industry adoption drivers, competitive dynamics, and operational constraints",
    industries: ["Technology", "Enterprise Operations", "Strategy Consulting", "Financial services"],
    targetProfiles: [
      "Former Functional Heads & VPs",
      "Senior Product Directors",
      "Market Entry & Operations Leads",
      "Industry Regulatory Advisors",
    ],
    questions: [
      "What are the primary catalysts accelerating customer adoption right now?",
      "Which structural or regulatory barriers slow market penetration?",
      "How are incumbent operators responding to new digital challengers?",
      "Which business models demonstrate durable unit economics?",
    ],
  };
}

function truncateObjective(obj: string): string {
  const clean = obj.replace(/^(understand|explore|assess|examine)\s+(the\s+)?/i, "").replace(/\.$/, "");
  return clean.length > 52 ? `${clean.slice(0, 49).trim()}...` : clean;
}

function lowercaseStart(str: string): string {
  if (!str) return str;
  const trimmed = str.trim().replace(/\.$/, "");
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1) + ".";
}

import type { AIProviderId, UserAIProviderConfig } from "@/types/scout";

export interface AIProviderMeta {
  id: AIProviderId;
  name: string;
  shortName: string;
  description: string;
  keyPlaceholder: string;
  defaultModel: string;
  models: { id: string; label: string }[];
  docsUrl: string;
  requiresBaseUrl?: boolean;
}

export interface CustomProviderPreset {
  id: string;
  name: string;
  baseUrl: string;
  defaultModel: string;
  models: string[];
  keyPlaceholder: string;
  docsUrl: string;
  hint?: string;
}

export const CUSTOM_PROVIDER_PRESETS: CustomProviderPreset[] = [
  {
    id: "deepseek",
    name: "DeepSeek",
    baseUrl: "https://api.deepseek.com/v1",
    defaultModel: "deepseek-chat",
    models: ["deepseek-chat", "deepseek-reasoner"],
    keyPlaceholder: "sk-...",
    docsUrl: "https://platform.deepseek.com/api_keys",
  },
  {
    id: "cohere",
    name: "Cohere",
    baseUrl: "https://api.cohere.com/compatibility/v1",
    defaultModel: "command-a-03-2025",
    models: ["command-a-03-2025", "command-r-plus-08-2024", "command-r7b-12-2024"],
    keyPlaceholder: "cohere-api-key...",
    docsUrl: "https://dashboard.cohere.com/api-keys",
    hint: "Supports both Cohere's OpenAI compatibility URL and native /v2/chat.",
  },
  {
    id: "groq",
    name: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    defaultModel: "llama-3.3-70b-versatile",
    models: ["llama-3.3-70b-versatile", "deepseek-r1-distill-llama-70b", "mixtral-8x7b-32768"],
    keyPlaceholder: "gsk_...",
    docsUrl: "https://console.groq.com/keys",
  },
  {
    id: "mistral",
    name: "Mistral",
    baseUrl: "https://api.mistral.ai/v1",
    defaultModel: "mistral-large-latest",
    models: ["mistral-large-latest", "mistral-small-latest", "codestral-latest"],
    keyPlaceholder: "mistral-key...",
    docsUrl: "https://console.mistral.ai/api-keys",
  },
  {
    id: "xai",
    name: "xAI (Grok)",
    baseUrl: "https://api.x.ai/v1",
    defaultModel: "grok-3-mini",
    models: ["grok-3-mini", "grok-3"],
    keyPlaceholder: "xai-...",
    docsUrl: "https://console.x.ai/",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    defaultModel: "deepseek/deepseek-chat",
    models: [
      "deepseek/deepseek-chat",
      "meta-llama/llama-3.3-70b-instruct",
      "cohere/command-a",
      "qwen/qwen-2.5-72b-instruct",
    ],
    keyPlaceholder: "sk-or-v1-...",
    docsUrl: "https://openrouter.ai/keys",
  },
  {
    id: "together",
    name: "Together AI",
    baseUrl: "https://api.together.xyz/v1",
    defaultModel: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
    models: ["meta-llama/Llama-3.3-70B-Instruct-Turbo", "deepseek-ai/DeepSeek-V3"],
    keyPlaceholder: "together-key...",
    docsUrl: "https://api.together.ai/settings/api-keys",
  },
  {
    id: "perplexity",
    name: "Perplexity",
    baseUrl: "https://api.perplexity.ai",
    defaultModel: "sonar-pro",
    models: ["sonar-pro", "sonar", "sonar-reasoning-pro"],
    keyPlaceholder: "pplx-...",
    docsUrl: "https://www.perplexity.ai/settings/api",
  },
  {
    id: "ollama",
    name: "Ollama (Local)",
    baseUrl: "http://localhost:11434/v1",
    defaultModel: "llama3.2",
    models: ["llama3.2", "qwen2.5:14b", "deepseek-r1:8b"],
    keyPlaceholder: "ollama (optional for local)",
    docsUrl: "https://ollama.com/",
  },
];

export const DEPRECATED_GEMINI_MODELS = new Set([
  "gemini-2.0-flash",
  "gemini-2.0-flash-exp",
  "gemini-1.5-flash",
  "gemini-1.5-pro",
]);

export function normalizeProviderModel(provider: AIProviderId, model?: string): string {
  const trimmed = model?.trim() || "";
  if (provider === "gemini") {
    if (!trimmed || DEPRECATED_GEMINI_MODELS.has(trimmed)) {
      return AI_PROVIDER_CATALOG.gemini.defaultModel;
    }
  }
  return trimmed || AI_PROVIDER_CATALOG[provider].defaultModel;
}

export const AI_PROVIDER_CATALOG: Record<AIProviderId, AIProviderMeta> = {
  gemini: {
    id: "gemini",
    name: "Google Gemini",
    shortName: "Gemini",
    description: "Fast structured JSON reasoning with Gemini 3.8 Flash, 2.5 Flash, or Pro.",
    keyPlaceholder: "AIzaSy...",
    defaultModel: "gemini-3.8-flash",
    models: [
      { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (Recommended)" },
      { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
      { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
    ],
    docsUrl: "https://aistudio.google.com/apikey",
  },
  openai: {
    id: "openai",
    name: "OpenAI (ChatGPT)",
    shortName: "ChatGPT",
    description: "GPT-4o, GPT-4.1, and reasoning models with strict JSON schema output.",
    keyPlaceholder: "sk-proj-...",
    defaultModel: "gpt-4o-mini",
    models: [
      { id: "gpt-4o-mini", label: "GPT-4o Mini" },
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 Mini" },
      { id: "gpt-4.1", label: "GPT-4.1" },
    ],
    docsUrl: "https://platform.openai.com/api-keys",
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic (Claude)",
    shortName: "Claude",
    description: "Nuanced qualitative synthesis with Claude Sonnet and Haiku.",
    keyPlaceholder: "sk-ant-api03-...",
    defaultModel: "claude-sonnet-4-20250514",
    models: [
      { id: "claude-sonnet-4-20250514", label: "Claude Sonnet 4" },
      { id: "claude-3-7-sonnet-20250219", label: "Claude 3.7 Sonnet" },
      { id: "claude-3-5-haiku-20241022", label: "Claude 3.5 Haiku" },
    ],
    docsUrl: "https://console.anthropic.com/settings/keys",
  },
  custom: {
    id: "custom",
    name: "Universal / Custom AI Provider",
    shortName: "Custom",
    description:
      "Connect DeepSeek, Cohere, Groq, Mistral, xAI Grok, OpenRouter, Together, Perplexity, Ollama, or any OpenAI-compatible API.",
    keyPlaceholder: "sk-...",
    defaultModel: "deepseek-chat",
    models: [
      { id: "deepseek-chat", label: "DeepSeek Chat" },
      { id: "command-a-03-2025", label: "Cohere Command A" },
      { id: "llama-3.3-70b-versatile", label: "Groq Llama 3.3 70B" },
      { id: "mistral-large-latest", label: "Mistral Large" },
      { id: "deepseek/deepseek-chat", label: "OpenRouter DeepSeek" },
    ],
    docsUrl: "https://openrouter.ai/keys",
    requiresBaseUrl: true,
  },
};

export const DEFAULT_PROVIDERS_STATE: Record<AIProviderId, UserAIProviderConfig> = {
  gemini: {
    provider: "gemini",
    apiKey: "",
    model: AI_PROVIDER_CATALOG.gemini.defaultModel,
    verified: false,
  },
  openai: {
    provider: "openai",
    apiKey: "",
    model: AI_PROVIDER_CATALOG.openai.defaultModel,
    verified: false,
  },
  anthropic: {
    provider: "anthropic",
    apiKey: "",
    model: AI_PROVIDER_CATALOG.anthropic.defaultModel,
    verified: false,
  },
  custom: {
    provider: "custom",
    apiKey: "",
    model: AI_PROVIDER_CATALOG.custom.defaultModel,
    baseUrl: "https://api.deepseek.com/v1",
    verified: false,
  },
};

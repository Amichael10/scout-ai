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

export const AI_PROVIDER_CATALOG: Record<AIProviderId, AIProviderMeta> = {
  gemini: {
    id: "gemini",
    name: "Google Gemini",
    shortName: "Gemini",
    description: "Fast structured JSON reasoning with Gemini 2.5 Flash or Pro.",
    keyPlaceholder: "AIzaSy...",
    defaultModel: "gemini-2.5-flash",
    models: [
      { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
      { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
      { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
    ],
    docsUrl: "https://aistudio.google.com/apikey",
  },
  openai: {
    id: "openai",
    name: "OpenAI (ChatGPT)",
    shortName: "ChatGPT",
    description: "GPT-4o and reasoning models with strict JSON schema output.",
    keyPlaceholder: "sk-proj-...",
    defaultModel: "gpt-4o-mini",
    models: [
      { id: "gpt-4o-mini", label: "GPT-4o Mini" },
      { id: "gpt-4o", label: "GPT-4o" },
      { id: "gpt-4.1-mini", label: "GPT-4.1 Mini" },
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
      { id: "claude-3-5-haiku-20241022", label: "Claude 3.5 Haiku" },
      { id: "claude-3-7-sonnet-20250219", label: "Claude 3.7 Sonnet" },
    ],
    docsUrl: "https://console.anthropic.com/settings/keys",
  },
  custom: {
    id: "custom",
    name: "OpenRouter / Custom OpenAI-Compatible",
    shortName: "Custom",
    description: "Any OpenAI-compatible endpoint (OpenRouter, Groq, Together, local Ollama).",
    keyPlaceholder: "sk-or-v1-...",
    defaultModel: "deepseek/deepseek-chat",
    models: [
      { id: "deepseek/deepseek-chat", label: "DeepSeek Chat" },
      { id: "meta-llama/llama-3.3-70b-instruct", label: "Llama 3.3 70B" },
      { id: "openai/gpt-4o-mini", label: "OpenRouter GPT-4o Mini" },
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
    baseUrl: "https://openrouter.ai/api/v1",
    verified: false,
  },
};

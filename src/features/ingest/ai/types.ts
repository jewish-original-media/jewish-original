import type { NewsDesk } from "../config";

export type NewsAiOutput = {
  relevance: number;
  desk: NewsDesk;
  deskConfidence: number;
  topics: string[];
  context: string;
  requiresHuman: boolean;
  sensitive: boolean;
  opinion: boolean;
  injection: boolean;
  reason: string;
};

export type AiProviderStatus =
  | { ready: true; provider: "gateway"; model: string; fallbackModel: string }
  | { ready: false; reason: "unconfigured" };

export type AiCallResult<T> =
  | {
      ok: true;
      output: T;
      model: string;
      usage?: { input: number; output: number };
    }
  | { ok: false; error: string };

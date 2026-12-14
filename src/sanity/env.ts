// Public identifiers (safe to commit). Env vars can still override them.
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "ijrhuwb0";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "development";

export const sanityEnv = {
  apiVersion: "2026-08-31",
  dataset,
  projectId,
} as const;

// Public identifiers (safe to commit). Env vars can still override them.
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "ijrhuwb0";
// SANITY_DATASET is read at runtime on the server, so Cloudflare preview
// builds can point at the "staging" dataset (see wrangler.jsonc previews).
const dataset =
  process.env.SANITY_DATASET ||
  process.env.NEXT_PUBLIC_SANITY_DATASET ||
  "development";

export const sanityEnv = {
  apiVersion: "2026-08-31",
  dataset,
  projectId,
} as const;

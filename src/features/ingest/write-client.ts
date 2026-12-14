import { createClient, type SanityClient } from "@sanity/client";

import { sanityEnv } from "@/sanity/env";

export function createIngestWriteClient(): SanityClient {
  const token = process.env.SANITY_API_WRITE_TOKEN;
  const { projectId, dataset } = sanityEnv;
  if (!token) {
    throw new Error("SANITY_API_WRITE_TOKEN is required for ingest writes.");
  }
  if (!projectId || !dataset) {
    throw new Error("Sanity project configuration is missing.");
  }
  return createClient({
    projectId,
    dataset,
    apiVersion: "2026-08-31",
    token,
    useCdn: false,
    perspective: "raw",
  });
}

export function createIngestReadClient(): SanityClient {
  const token =
    process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN;
  const { projectId, dataset } = sanityEnv;
  if (!token || !projectId || !dataset) {
    throw new Error("Sanity read configuration is missing.");
  }
  return createClient({
    projectId,
    dataset,
    apiVersion: "2026-08-31",
    token,
    useCdn: false,
    perspective: "raw",
  });
}

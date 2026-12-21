import { createHash } from "node:crypto";

export function stableHash(value: string, length = 16) {
  return createHash("sha256").update(value).digest("hex").slice(0, length);
}

export function newsDocumentId(sourceId: string, canonicalUrl: string) {
  return `curatedNewsItem.${sourceId}.${stableHash(canonicalUrl)}`;
}

export function receiptDocumentId(kind: "news", key: string) {
  return `ingestReceipt.${kind}.${stableHash(key)}`;
}

export function exceptionDocumentId(kind: "news", key: string) {
  return `ingestException.${kind}.${stableHash(key)}`;
}

export function ingestSourceDocumentId(kind: "news", sourceId: string) {
  return `ingestSource.${kind}.${sourceId}`;
}

export function ingestRunDocumentId(runId: string) {
  return `ingestRun.${runId}`;
}

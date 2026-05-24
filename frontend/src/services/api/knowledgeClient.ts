import type { KnowledgeSearchRequest, KnowledgeSearchResult } from "@/features/kb-assistant/types";
import { requestJson } from "./httpClient";

export function searchKnowledgeApi(request: KnowledgeSearchRequest): Promise<KnowledgeSearchResult[]> {
  return requestJson<KnowledgeSearchResult[], KnowledgeSearchRequest>("/api/knowledge/search", {
    method: "POST",
    body: request,
  });
}

import type { AssistantReply, ChatRequest } from "@/features/kb-assistant/types";
import { requestJson } from "./httpClient";

export function chat(request: ChatRequest): Promise<AssistantReply> {
  return requestJson<AssistantReply, ChatRequest>("/api/chat", {
    method: "POST",
    body: request,
  });
}

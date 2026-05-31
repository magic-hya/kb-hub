import { chat as realChat } from "@/services/api/chatClient";
import type { AssistantReply, ChatRequest, KnowledgeSearchRequest, LoginRequest, LoginSession } from "../types";
import { mockKbAssistantApi } from "./mockKbAssistantApi";

function shouldUseRealChat(): boolean {
  return import.meta.env.VITE_KB_ASSISTANT_API_MODE === "real";
}

export const kbAssistantApi = {
  login(request: LoginRequest): Promise<LoginSession> {
    return mockKbAssistantApi.login(request);
  },

  search(request: KnowledgeSearchRequest) {
    return mockKbAssistantApi.search(request);
  },

  chat(request: ChatRequest): Promise<AssistantReply> {
    if (shouldUseRealChat()) {
      return realChat(request);
    }
    return mockKbAssistantApi.chat(request);
  },
};

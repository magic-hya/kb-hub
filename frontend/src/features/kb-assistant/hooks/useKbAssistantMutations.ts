import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { THINKING_MS } from "../composables/useChatStream";
import { kbAssistantApi } from "../services/kbAssistantApi";
import { useKbAssistantStore, type PendingChatRequest } from "../stores/kbAssistantStore";
import type { LoginRequest } from "../types";

function waitForThinkingDelay(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, THINKING_MS);
  });
}

export function useLoginMutation() {
  const signIn = useKbAssistantStore((state) => state.signIn);

  return useMutation({
    mutationFn: (request: LoginRequest) => kbAssistantApi.login(request),
    onSuccess: signIn,
    retry: false,
  });
}

export function useChatMutation() {
  const { t } = useTranslation("kbAssistant");
  const beginChat = useKbAssistantStore((state) => state.beginChat);
  const resolveChat = useKbAssistantStore((state) => state.resolveChat);
  const rejectChat = useKbAssistantStore((state) => state.rejectChat);
  const mutation = useMutation({
    mutationFn: async (request: PendingChatRequest) => {
      await waitForThinkingDelay();
      const reply = await kbAssistantApi.chat(request);
      return { request, reply };
    },
    onSuccess: ({ request, reply }) => resolveChat(request, reply),
    onError: (_error, request) => rejectChat(request, t("chatErrorText")),
    retry: false,
  });

  return {
    ...mutation,
    sendMessage(raw: string) {
      const request = beginChat(raw);
      if (request) mutation.mutate(request);
    },
  };
}

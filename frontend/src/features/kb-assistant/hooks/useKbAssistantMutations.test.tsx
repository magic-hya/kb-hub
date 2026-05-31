import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import type { PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { THINKING_MS } from "../composables/useChatStream";
import { kbAssistantApi } from "../services/kbAssistantApi";
import { resetKbAssistantStoreForTests, useKbAssistantStore } from "../stores/kbAssistantStore";
import { useChatMutation } from "./useKbAssistantMutations";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
    },
  });

  return function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useChatMutation", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetKbAssistantStoreForTests();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("does not retry a failed RAG request and unlocks the composer", async () => {
    const chat = vi.spyOn(kbAssistantApi, "chat").mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useChatMutation(), { wrapper: createWrapper() });

    act(() => result.current.sendMessage("question"));
    expect(useKbAssistantStore.getState().isThinking).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(THINKING_MS);
    });

    const state = useKbAssistantStore.getState();
    expect(chat).toHaveBeenCalledTimes(1);
    expect(state.isThinking).toBe(false);
    expect(state.isStreaming).toBe(false);
    expect(state.messages.at(-1)?.text).toBe("The request failed. Please try again.");
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { resetKbAssistantStoreForTests, useKbAssistantStore } from "./kbAssistantStore";

describe("useKbAssistantStore", () => {
  beforeEach(() => {
    resetKbAssistantStoreForTests();
  });

  it("ignores a reply that arrives after the role changes", () => {
    const token = useKbAssistantStore.getState().beginChat("How does obesity affect diabetes risk?");
    expect(token).not.toBeNull();

    useKbAssistantStore.getState().setRole("end_user");
    useKbAssistantStore.getState().resolveChat(token!, { text: "stale", sources: [] });

    expect(useKbAssistantStore.getState().messages).toEqual([]);
    expect(useKbAssistantStore.getState().isThinking).toBe(false);
    expect(useKbAssistantStore.getState().isStreaming).toBe(false);
  });

  it("ignores a reply that arrives after the language changes", async () => {
    const token = useKbAssistantStore.getState().beginChat("How does obesity affect diabetes risk?");
    expect(token).not.toBeNull();

    await useKbAssistantStore.getState().setLanguage("zh");
    useKbAssistantStore.getState().resolveChat(token!, { text: "stale", sources: [] });

    expect(useKbAssistantStore.getState().messages).toEqual([]);
  });

  it("clears busy state and appends a localized message after a request fails", () => {
    const token = useKbAssistantStore.getState().beginChat("question");
    expect(token).not.toBeNull();

    useKbAssistantStore.getState().rejectChat(token!, "Request failed");

    const state = useKbAssistantStore.getState();
    expect(state.isThinking).toBe(false);
    expect(state.isStreaming).toBe(false);
    expect(state.messages.at(-1)).toMatchObject({ role: "assistant", text: "Request failed" });
  });
});

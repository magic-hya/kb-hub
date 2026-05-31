import { afterEach, describe, expect, it, vi } from "vitest";
import type { ChatRequest } from "../types";

const realChat = vi.fn();

vi.mock("@/services/api/chatClient", () => ({
  chat: realChat,
}));

const request: ChatRequest = {
  language: "zh",
  role: "end_user",
  message: "怎么安装？",
};

describe("kbAssistantApi", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    realChat.mockReset();
  });

  it("uses mock chat by default", async () => {
    const { kbAssistantApi } = await import("./kbAssistantApi");

    const reply = await kbAssistantApi.chat(request);

    expect(realChat).not.toHaveBeenCalled();
    expect(reply.text.length).toBeGreaterThan(0);
  });

  it("uses real chat client when api mode is real", async () => {
    vi.stubEnv("VITE_KB_ASSISTANT_API_MODE", "real");
    realChat.mockResolvedValue({ text: "real answer", sources: [] });
    const { kbAssistantApi } = await import("./kbAssistantApi");

    const reply = await kbAssistantApi.chat(request);

    expect(realChat).toHaveBeenCalledWith(request);
    expect(reply).toEqual({ text: "real answer", sources: [] });
  });
});

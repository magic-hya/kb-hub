import { describe, expect, it } from "vitest";
import { mockKbAssistantApi } from "./mockKbAssistantApi";

describe("mockKbAssistantApi", () => {
  it("returns sources for matching chat requests", async () => {
    const reply = await mockKbAssistantApi.chat({
      language: "en",
      role: "distributor",
      message: "How does obesity affect type 2 diabetes risk?",
    });

    expect(reply.text).toContain("Obesity");
    expect(reply.sources.length).toBeGreaterThan(0);
  });

  it("returns the localized no-match text for unmatched chat requests", async () => {
    const reply = await mockKbAssistantApi.chat({
      language: "en",
      role: "distributor",
      message: "quantum forklift warranty",
    });

    expect(reply.text).toContain("No strong match");
    expect(reply.sources).toHaveLength(0);
  });
});

import { describe, expect, it } from "vitest";
import { nextCharDelay } from "./useChatStream";

describe("nextCharDelay", () => {
  it("uses slower delays for punctuation than regular Latin characters", () => {
    expect(nextCharDelay("a.", 1)).toBeGreaterThan(nextCharDelay("ab", 1));
  });

  it("uses a fast delay for whitespace", () => {
    expect(nextCharDelay("a b", 1)).toBeLessThan(nextCharDelay("ab", 1));
  });
});

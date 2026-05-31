// @vitest-environment node

import { describe, expect, it } from "vitest";
import { loadClientEnv } from "../../vite.config";

describe("vite env config", () => {
  it("loads dev mode values from .env.dev", () => {
    const env = loadClientEnv("dev", process.cwd());

    expect(env.VITE_KB_ASSISTANT_API_MODE).toBe("real");
    expect(env.VITE_API_BASE_URL).toBe("http://localhost:8000");
  });
});

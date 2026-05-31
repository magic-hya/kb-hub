import { fileURLToPath, URL } from "node:url";
import vue from "@vitejs/plugin-vue";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";

export function loadClientEnv(mode: string, cwd = process.cwd()) {
  const env = loadEnv(mode, cwd, "");
  return {
    VITE_API_BASE_URL: env.VITE_API_BASE_URL ?? "",
    VITE_KB_ASSISTANT_API_MODE: env.VITE_KB_ASSISTANT_API_MODE ?? "mock",
  };
}

export default defineConfig(({ mode }) => {
  const env = loadClientEnv(mode);

  return {
    plugins: [vue()],
    define:
      mode === "test"
        ? {}
        : {
            "import.meta.env.VITE_API_BASE_URL": JSON.stringify(env.VITE_API_BASE_URL),
            "import.meta.env.VITE_KB_ASSISTANT_API_MODE": JSON.stringify(env.VITE_KB_ASSISTANT_API_MODE),
          },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      host: "0.0.0.0",
      port: 5173,
    },
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/test/setup.ts"],
    },
  };
});

import { createPinia } from "pinia";
import { router } from "./router";

export function createAppProviders() {
  return {
    pinia: createPinia(),
    router,
  };
}

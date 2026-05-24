import { createRouter, createWebHistory } from "vue-router";
import KbAssistantPage from "@/features/kb-assistant/pages/KbAssistantPage.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "kb-assistant",
      component: KbAssistantPage,
    },
  ],
});

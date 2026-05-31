import { createBrowserRouter } from "react-router";
import { KbAssistantPage } from "@/features/kb-assistant/pages/KbAssistantPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: KbAssistantPage,
  },
]);

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router/dom";
import "@/i18n";
import "@/assets/styles/tailwind.css";
import "@/assets/styles/legacy-mrml.css";
import "@/assets/styles/base.css";
import { queryClient } from "./providers";
import { router } from "./router";

const container = document.getElementById("app");

if (!container) {
  throw new Error("Missing #app root element");
}

createRoot(container).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);

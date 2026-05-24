import type { LoginRequest, LoginSession } from "@/features/kb-assistant/types";
import { requestJson } from "./httpClient";

export function login(request: LoginRequest): Promise<LoginSession> {
  return requestJson<LoginSession, LoginRequest>("/api/login", {
    method: "POST",
    body: request,
  });
}

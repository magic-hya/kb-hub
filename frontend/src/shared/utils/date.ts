import type { LanguageId } from "@/features/kb-assistant/types";

export function formatUpdateDate(iso: string, language: LanguageId): string {
  const date = new Date(`${iso}T12:00:00`);
  const locale = language === "zh" ? "zh-CN" : language === "es" ? "es" : "en-GB";

  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { I18N } from "@/features/kb-assistant/data/i18n";
import { DEFAULT_LANGUAGE, LANGUAGES, LANGUAGE_STORAGE_KEY } from "@/features/kb-assistant/data/options";
import type { LanguageId } from "@/features/kb-assistant/types";

export function getStoredLanguage(): LanguageId {
  if (typeof localStorage === "undefined") return DEFAULT_LANGUAGE;
  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return LANGUAGES.some((language) => language.id === stored) ? (stored as LanguageId) : DEFAULT_LANGUAGE;
}

function htmlLanguage(language: LanguageId): string {
  return language === "zh" ? "zh-CN" : language;
}

function updateDocumentLanguage(language: LanguageId): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = htmlLanguage(language);
  }
}

const initialLanguage = getStoredLanguage();

void i18n.use(initReactI18next).init({
  resources: {
    zh: { kbAssistant: I18N.zh },
    en: { kbAssistant: I18N.en },
    es: { kbAssistant: I18N.es },
  },
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE,
  defaultNS: "kbAssistant",
  interpolation: {
    escapeValue: false,
  },
  initAsync: false,
});

updateDocumentLanguage(initialLanguage);

export async function setAppLanguage(language: LanguageId): Promise<void> {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }
  updateDocumentLanguage(language);
  await i18n.changeLanguage(language);
}

export { i18n };

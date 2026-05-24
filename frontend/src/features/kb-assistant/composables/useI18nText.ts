import { I18N } from "../data/i18n";
import type { I18nKey, LanguageId } from "../types";

export function createI18nText(language: LanguageId) {
  function t(key: I18nKey | string): string {
    const current = I18N[language];
    const english = I18N.en;
    if (key in current) return current[key as I18nKey];
    if (key in english) return english[key as I18nKey];
    return key;
  }

  return { t };
}

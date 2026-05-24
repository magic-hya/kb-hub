import type { LanguageOption, RoleOption } from "../types";

export const ROLES: RoleOption[] = [
  { id: "distributor", labelKey: "roleDistributor" },
  { id: "end_user", labelKey: "roleEndUser" },
  { id: "customer_service", labelKey: "roleCS" },
];

export const LANGUAGES: LanguageOption[] = [
  { id: "zh", label: "中文" },
  { id: "en", label: "English" },
  { id: "es", label: "Español" },
];

export const DEFAULT_ROLE = "distributor" as const;
export const DEFAULT_LANGUAGE = "en" as const;
export const LANGUAGE_STORAGE_KEY = "mrml_kb_lang";

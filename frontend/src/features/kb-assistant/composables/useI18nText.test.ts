import { describe, expect, it } from "vitest";
import { createI18nText } from "./useI18nText";

describe("createI18nText", () => {
  it("returns requested language copy", () => {
    const i18n = createI18nText("zh");

    expect(i18n.t("btnSend")).toBe("发送");
  });

  it("falls back to English and then the key", () => {
    const i18n = createI18nText("es");

    expect(i18n.t("assistantKicker")).toBe("Respuesta basada en KB");
    expect(i18n.t("missing.key")).toBe("missing.key");
  });
});

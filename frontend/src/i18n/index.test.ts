import { beforeEach, describe, expect, it } from "vitest";
import { i18n, setAppLanguage } from "./index";

describe("i18next", () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage("en");
  });

  it("returns requested language copy", async () => {
    await setAppLanguage("zh");
    expect(i18n.t("btnSend", { ns: "kbAssistant" })).toBe("发送");
    expect(document.documentElement.lang).toBe("zh-CN");
  });

  it("falls back to English and then the key", async () => {
    await i18n.changeLanguage("es");
    expect(i18n.t("assistantKicker", { ns: "kbAssistant" })).toBe("Respuesta basada en KB");
    i18n.addResource("en", "kbAssistant", "fallbackProbe", "English fallback");
    expect(i18n.t("fallbackProbe", { ns: "kbAssistant" })).toBe("English fallback");
    expect(i18n.t("missing.key", { ns: "kbAssistant" })).toBe("missing.key");
  });
});

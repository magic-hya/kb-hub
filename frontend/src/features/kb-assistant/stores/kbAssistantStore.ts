import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { THINKING_MS, nextCharDelay, revealText } from "../composables/useChatStream";
import { createI18nText } from "../composables/useI18nText";
import { LANGUAGES, DEFAULT_LANGUAGE, DEFAULT_ROLE, LANGUAGE_STORAGE_KEY, ROLES } from "../data/options";
import { STARTERS, TOP_FAQ } from "../data/prompts";
import { RECENT_UPDATES } from "../data/updates";
import { mockKbAssistantApi } from "../services/mockKbAssistantApi";
import type { ChatMessage, LanguageId, LoginSession, RoleId } from "../types";

function getStoredLanguage(): LanguageId {
  if (typeof localStorage === "undefined") return DEFAULT_LANGUAGE;
  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return LANGUAGES.some((language) => language.id === stored) ? (stored as LanguageId) : DEFAULT_LANGUAGE;
}

function persistLanguage(language: LanguageId): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
}

function messageId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useKbAssistantStore = defineStore("kb-assistant", () => {
  const language = ref<LanguageId>(getStoredLanguage());
  const role = ref<RoleId>(DEFAULT_ROLE);
  const session = ref<LoginSession | null>(null);
  const messages = ref<ChatMessage[]>([]);
  const isThinking = ref(false);
  const isStreaming = ref(false);
  const streamTimer = ref<number | null>(null);
  const i18n = computed(() => createI18nText(language.value));

  const roleOptions = computed(() =>
    ROLES.map((item) => ({
      value: item.id,
      label: i18n.value.t(item.labelKey),
    })),
  );
  const languageOptions = computed(() => LANGUAGES.map((item) => ({ value: item.id, label: item.label })));
  const starters = computed(() => STARTERS[language.value] ?? STARTERS.en);
  const topFaq = computed(() => TOP_FAQ[language.value] ?? TOP_FAQ.en);
  const updates = computed(() => RECENT_UPDATES[language.value] ?? RECENT_UPDATES.en);
  const isLoggedIn = computed(() => session.value != null);
  const isBusy = computed(() => isThinking.value || isStreaming.value);
  const visibleMessages = computed(() =>
    messages.value.map((message) =>
      message.role === "assistant" && typeof message.streamReveal === "number"
        ? { ...message, text: revealText(message.text, message.streamReveal) }
        : message,
    ),
  );

  function clearStreamTimer() {
    if (streamTimer.value != null) {
      window.clearTimeout(streamTimer.value);
      streamTimer.value = null;
    }
  }

  function resetConversation() {
    clearStreamTimer();
    messages.value = [];
    isThinking.value = false;
    isStreaming.value = false;
  }

  async function signIn(username: string, password: string) {
    session.value = await mockKbAssistantApi.login({ username, password });
    resetConversation();
  }

  function signOut() {
    session.value = null;
    resetConversation();
  }

  function setRole(nextRole: RoleId) {
    role.value = nextRole;
    resetConversation();
  }

  function setLanguage(nextLanguage: LanguageId) {
    language.value = nextLanguage;
    persistLanguage(nextLanguage);
    resetConversation();
    document.documentElement.lang = nextLanguage === "zh" ? "zh-CN" : nextLanguage;
  }

  function scheduleStreaming(messageIdToReveal: string) {
    clearStreamTimer();
    const target = messages.value.find((message) => message.id === messageIdToReveal);
    if (!target || typeof target.streamReveal !== "number") return;
    if (target.streamReveal >= target.text.length) {
      delete target.streamReveal;
      isStreaming.value = false;
      return;
    }

    streamTimer.value = window.setTimeout(() => {
      const current = messages.value.find((message) => message.id === messageIdToReveal);
      if (!current || typeof current.streamReveal !== "number") return;
      current.streamReveal += 1;
      if (current.streamReveal >= current.text.length) {
        delete current.streamReveal;
        isStreaming.value = false;
        clearStreamTimer();
        return;
      }
      scheduleStreaming(messageIdToReveal);
    }, nextCharDelay(target.text, target.streamReveal));
  }

  async function sendMessage(raw: string) {
    const text = raw.trim();
    if (!text || isBusy.value) return;

    clearStreamTimer();
    messages.value.push({ id: messageId("user"), role: "user", text });
    isThinking.value = true;

    await new Promise((resolve) => window.setTimeout(resolve, THINKING_MS));
    const reply = await mockKbAssistantApi.chat({
      language: language.value,
      role: role.value,
      message: text,
    });

    isThinking.value = false;
    const assistantId = messageId("assistant");
    messages.value.push({
      id: assistantId,
      role: "assistant",
      text: reply.text,
      sources: reply.sources,
      streamReveal: reply.text ? 0 : undefined,
    });

    if (reply.text) {
      isStreaming.value = true;
      scheduleStreaming(assistantId);
    }
  }

  document.documentElement.lang = language.value === "zh" ? "zh-CN" : language.value;

  return {
    language,
    role,
    session,
    messages,
    visibleMessages,
    isThinking,
    isStreaming,
    isLoggedIn,
    isBusy,
    i18n,
    roleOptions,
    languageOptions,
    starters,
    topFaq,
    updates,
    signIn,
    signOut,
    setRole,
    setLanguage,
    sendMessage,
    resetConversation,
  };
});

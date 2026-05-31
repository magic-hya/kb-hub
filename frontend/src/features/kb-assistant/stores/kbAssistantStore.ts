import { create } from "zustand";
import { getStoredLanguage, setAppLanguage } from "@/i18n";
import { nextCharDelay, revealText } from "../composables/useChatStream";
import { DEFAULT_ROLE } from "../data/options";
import type { AssistantReply, ChatMessage, ChatRequest, LanguageId, LoginSession, RoleId } from "../types";

export interface PendingChatRequest extends ChatRequest {
  conversationVersion: number;
}

interface KbAssistantState {
  session: LoginSession | null;
  language: LanguageId;
  role: RoleId;
  messages: ChatMessage[];
  isThinking: boolean;
  isStreaming: boolean;
  conversationVersion: number;
  signIn: (session: LoginSession) => void;
  signOut: () => void;
  setRole: (role: RoleId) => void;
  setLanguage: (language: LanguageId) => Promise<void>;
  resetConversation: () => void;
  beginChat: (raw: string) => PendingChatRequest | null;
  resolveChat: (request: PendingChatRequest, reply: AssistantReply) => void;
  rejectChat: (request: PendingChatRequest, errorText: string) => void;
}

type Timer = ReturnType<typeof setTimeout>;
let streamTimer: Timer | null = null;

function clearStreamTimer(): void {
  if (streamTimer != null) {
    clearTimeout(streamTimer);
    streamTimer = null;
  }
}

function messageId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function conversationReset(state: KbAssistantState) {
  clearStreamTimer();
  return {
    messages: [],
    isThinking: false,
    isStreaming: false,
    conversationVersion: state.conversationVersion + 1,
  };
}

export const useKbAssistantStore = create<KbAssistantState>((set, get) => ({
  session: null,
  language: getStoredLanguage(),
  role: DEFAULT_ROLE,
  messages: [],
  isThinking: false,
  isStreaming: false,
  conversationVersion: 0,

  signIn(session) {
    set((state) => ({ session, ...conversationReset(state) }));
  },

  signOut() {
    set((state) => ({ session: null, ...conversationReset(state) }));
  },

  setRole(role) {
    set((state) => ({ role, ...conversationReset(state) }));
  },

  async setLanguage(language) {
    set((state) => ({ language, ...conversationReset(state) }));
    await setAppLanguage(language);
  },

  resetConversation() {
    set((state) => conversationReset(state));
  },

  beginChat(raw) {
    const text = raw.trim();
    const state = get();
    if (!text || state.isThinking || state.isStreaming) return null;

    clearStreamTimer();
    const request = {
      language: state.language,
      role: state.role,
      message: text,
      conversationVersion: state.conversationVersion,
    };
    set({
      messages: [...state.messages, { id: messageId("user"), role: "user", text }],
      isThinking: true,
    });
    return request;
  },

  resolveChat(request, reply) {
    const state = get();
    if (request.conversationVersion !== state.conversationVersion) return;

    const assistantId = messageId("assistant");
    set({
      messages: [
        ...state.messages,
        {
          id: assistantId,
          role: "assistant",
          text: reply.text,
          sources: reply.sources,
          streamReveal: reply.text ? 0 : undefined,
        },
      ],
      isThinking: false,
      isStreaming: Boolean(reply.text),
    });
    if (reply.text) scheduleStreaming(assistantId);
  },

  rejectChat(request, errorText) {
    const state = get();
    if (request.conversationVersion !== state.conversationVersion) return;

    set({
      messages: [...state.messages, { id: messageId("assistant"), role: "assistant", text: errorText, sources: [] }],
      isThinking: false,
      isStreaming: false,
    });
  },
}));

function scheduleStreaming(messageIdToReveal: string): void {
  clearStreamTimer();
  const target = useKbAssistantStore.getState().messages.find((message) => message.id === messageIdToReveal);
  if (!target || typeof target.streamReveal !== "number") return;
  if (target.streamReveal >= target.text.length) {
    useKbAssistantStore.setState({ isStreaming: false });
    return;
  }

  streamTimer = setTimeout(() => {
    const state = useKbAssistantStore.getState();
    const current = state.messages.find((message) => message.id === messageIdToReveal);
    if (!current || typeof current.streamReveal !== "number") return;

    const nextReveal = current.streamReveal + 1;
    const isComplete = nextReveal >= current.text.length;
    useKbAssistantStore.setState({
      messages: state.messages.map((message) =>
        message.id === messageIdToReveal
          ? { ...message, streamReveal: isComplete ? undefined : nextReveal }
          : message,
      ),
      isStreaming: !isComplete,
    });
    if (isComplete) {
      clearStreamTimer();
      return;
    }
    scheduleStreaming(messageIdToReveal);
  }, nextCharDelay(target.text, target.streamReveal));
}

export function visibleMessagesFor(messages: ChatMessage[]): ChatMessage[] {
  return messages.map((message) =>
    message.role === "assistant" && typeof message.streamReveal === "number"
      ? { ...message, text: revealText(message.text, message.streamReveal) }
      : message,
  );
}

export function selectVisibleMessages(state: KbAssistantState): ChatMessage[] {
  return visibleMessagesFor(state.messages);
}

export function resetKbAssistantStoreForTests(): void {
  clearStreamTimer();
  useKbAssistantStore.setState({
    session: null,
    language: getStoredLanguage(),
    role: DEFAULT_ROLE,
    messages: [],
    isThinking: false,
    isStreaming: false,
    conversationVersion: 0,
  });
}

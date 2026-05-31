import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AppShell } from "@/components/AppShell";
import { AppTopbar } from "@/components/AppTopbar";
import { LANGUAGES, ROLES } from "../data/options";
import { STARTERS, TOP_FAQ } from "../data/prompts";
import { RECENT_UPDATES } from "../data/updates";
import { useChatMutation, useLoginMutation } from "../hooks/useKbAssistantMutations";
import { useKbAssistantStore, visibleMessagesFor } from "../stores/kbAssistantStore";
import { ChatPanel } from "../components/ChatPanel";
import { LoginPanel } from "../components/LoginPanel";
import { TopFaqList } from "../components/TopFaqList";
import { UpdatesFeed } from "../components/UpdatesFeed";
export function KbAssistantPage() {
  const { t } = useTranslation("kbAssistant");
  const language = useKbAssistantStore((state) => state.language);
  const role = useKbAssistantStore((state) => state.role);
  const session = useKbAssistantStore((state) => state.session);
  const messages = useKbAssistantStore((state) => state.messages);
  const isThinking = useKbAssistantStore((state) => state.isThinking);
  const isStreaming = useKbAssistantStore((state) => state.isStreaming);
  const setRole = useKbAssistantStore((state) => state.setRole);
  const setLanguage = useKbAssistantStore((state) => state.setLanguage);
  const signOut = useKbAssistantStore((state) => state.signOut);
  const loginMutation = useLoginMutation();
  const chatMutation = useChatMutation();

  const roleOptions = useMemo(
    () => ROLES.map((item) => ({ value: item.id, label: t(item.labelKey) })),
    [t],
  );
  const languageOptions = useMemo(() => LANGUAGES.map((item) => ({ value: item.id, label: item.label })), []);
  const visibleMessages = useMemo(() => visibleMessagesFor(messages), [messages]);
  const roleName = roleOptions.find((item) => item.value === role)?.label ?? "";
  const languageName = languageOptions.find((item) => item.value === language)?.label ?? "";
  const heroBadge = t("heroBadgeTpl").replace("{role}", roleName);
  const isBusy = isThinking || isStreaming;
  const isLoggedIn = session != null;

  return (
    <AppShell>
      <AppTopbar
        isLoggedIn={isLoggedIn}
        brandName={t("brandName")}
        brandSub={t("brandSub")}
        role={role}
        language={language}
        roleLabel={t("labelRole")}
        languageLabel={t("labelLang")}
        roleOptions={roleOptions}
        languageOptions={languageOptions}
        userName={session?.displayName}
        userInitials={session?.initials}
        userHint={t("userPillHint")}
        onRoleChange={setRole}
        onLanguageChange={(nextLanguage) => void setLanguage(nextLanguage)}
        onSignOut={signOut}
      />

      {!isLoggedIn ? (
        <LoginPanel
          brandName={t("brandName")}
          brandSub={t("brandSub")}
          lead={t("loginLead")}
          foot={t("loginFoot")}
          usernameLabel={t("labelUsername")}
          passwordLabel={t("labelPassword")}
          buttonLabel={t("btnSignIn")}
          disabled={loginMutation.isPending}
          error={loginMutation.isError ? t("loginErrorText") : undefined}
          onSubmit={(username, password) => loginMutation.mutate({ username, password })}
        />
      ) : (
        <div className="app-root">
          <main className="page-main">
            <div className="page-body">
              <div className="layout">
                <ChatPanel
                  title={t("cardChatTitle")}
                  heroBadge={heroBadge}
                  messages={visibleMessages}
                  isThinking={isThinking}
                  isBusy={isBusy}
                  emptyHint={t("chatEmptyHint")}
                  starterPrompts={STARTERS[language] ?? STARTERS.en}
                  composerLabel={t("labelComposer")}
                  composerPlaceholder={t("placeholderComposer")}
                  sendLabel={t("btnSend")}
                  assistantKicker={t("assistantKicker")}
                  sourcesLabel={t("sourcesLabel")}
                  sourceToggleHint={t("sourceToggleHint")}
                  sourceOpenLabel={t("sourceOpenFull")}
                  disclaimer={t("disclaimerText")}
                  thinkingTitle={t("thinkingTitle")}
                  thinkingSteps={[t("thinkingStep1"), t("thinkingStep2"), t("thinkingStep3")]}
                  metaItems={[
                    { label: t("metaChipRole"), value: roleName },
                    { label: t("metaChipLang"), value: languageName },
                    { label: t("metaChipFilters"), value: t("metaChipFiltersOn") },
                  ]}
                  onSend={chatMutation.sendMessage}
                />

                <aside className="side-stack" aria-label={t("ariaSideStack")}>
                  <TopFaqList title={t("topFaqTitle")} items={TOP_FAQ[language] ?? TOP_FAQ.en} onSelect={chatMutation.sendMessage} />
                  <UpdatesFeed
                    title={t("updatesTitle")}
                    items={RECENT_UPDATES[language] ?? RECENT_UPDATES.en}
                    language={language}
                    legacyLabel={t("linkLegacyHelp")}
                  />
                </aside>
              </div>
              <footer className="note">{t("footerNote")}</footer>
            </div>
          </main>
        </div>
      )}
    </AppShell>
  );
}

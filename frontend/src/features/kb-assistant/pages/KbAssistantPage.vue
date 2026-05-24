<script setup lang="ts">
import { computed } from "vue";
import { storeToRefs } from "pinia";
import AppShell from "@/components/AppShell.vue";
import AppTopbar from "@/components/AppTopbar.vue";
import LoginPanel from "../components/LoginPanel.vue";
import ChatPanel from "../components/ChatPanel.vue";
import TopFaqList from "../components/TopFaqList.vue";
import UpdatesFeed from "../components/UpdatesFeed.vue";
import { useKbAssistantStore } from "../stores/kbAssistantStore";
import type { LanguageId, RoleId } from "../types";

const store = useKbAssistantStore();
const {
  language,
  role,
  session,
  isLoggedIn,
  i18n,
  roleOptions,
  languageOptions,
  visibleMessages,
  isThinking,
  isBusy,
  starters,
  topFaq,
  updates,
} = storeToRefs(store);

const roleName = computed(() => roleOptions.value.find((item) => item.value === role.value)?.label ?? "");
const languageName = computed(() => languageOptions.value.find((item) => item.value === language.value)?.label ?? "");
const heroBadge = computed(() => i18n.value.t("heroBadgeTpl").replace("{role}", roleName.value));
</script>

<template>
  <AppShell>
    <AppTopbar
      :is-logged-in="isLoggedIn"
      :brand-name="i18n.t('brandName')"
      :brand-sub="i18n.t('brandSub')"
      :role="role"
      :language="language"
      :role-label="i18n.t('labelRole')"
      :language-label="i18n.t('labelLang')"
      :role-options="roleOptions"
      :language-options="languageOptions"
      :user-name="session?.displayName"
      :user-initials="session?.initials"
      :user-hint="i18n.t('userPillHint')"
      @update:role="store.setRole($event as RoleId)"
      @update:language="store.setLanguage($event as LanguageId)"
      @sign-out="store.signOut"
    />

    <LoginPanel
      v-if="!isLoggedIn"
      :brand-name="i18n.t('brandName')"
      :brand-sub="i18n.t('brandSub')"
      :lead="i18n.t('loginLead')"
      :foot="i18n.t('loginFoot')"
      :username-label="i18n.t('labelUsername')"
      :password-label="i18n.t('labelPassword')"
      :button-label="i18n.t('btnSignIn')"
      @submit="store.signIn"
    />

    <div v-else class="app-root">
      <main class="page-main">
        <div class="page-body">
          <div class="layout">
        <ChatPanel
          :title="i18n.t('cardChatTitle')"
          :hero-badge="heroBadge"
          :messages="visibleMessages"
          :is-thinking="isThinking"
          :is-busy="isBusy"
          :empty-hint="i18n.t('chatEmptyHint')"
          :starter-prompts="starters"
          :composer-label="i18n.t('labelComposer')"
          :composer-placeholder="i18n.t('placeholderComposer')"
          :send-label="i18n.t('btnSend')"
          :assistant-kicker="i18n.t('assistantKicker')"
          :sources-label="i18n.t('sourcesLabel')"
          :source-toggle-hint="i18n.t('sourceToggleHint')"
          :source-open-label="i18n.t('sourceOpenFull')"
          :disclaimer="i18n.t('disclaimerText')"
          :thinking-title="i18n.t('thinkingTitle')"
          :thinking-steps="[i18n.t('thinkingStep1'), i18n.t('thinkingStep2'), i18n.t('thinkingStep3')]"
          :meta-items="[
            { label: i18n.t('metaChipRole'), value: roleName },
            { label: i18n.t('metaChipLang'), value: languageName },
            { label: i18n.t('metaChipFilters'), value: i18n.t('metaChipFiltersOn') },
          ]"
          @send="store.sendMessage"
        />

        <aside class="side-stack" :aria-label="i18n.t('ariaSideStack')">
          <TopFaqList :title="i18n.t('topFaqTitle')" :items="topFaq" @select="store.sendMessage" />
          <UpdatesFeed
            :title="i18n.t('updatesTitle')"
            :items="updates"
            :language="language"
            :legacy-label="i18n.t('linkLegacyHelp')"
          />
        </aside>
          </div>
          <footer class="note">
            {{ i18n.t("footerNote") }}
          </footer>
        </div>
      </main>
    </div>
  </AppShell>
</template>

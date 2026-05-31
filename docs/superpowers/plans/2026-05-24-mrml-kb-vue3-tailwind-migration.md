# MRML KB Vue3 Tailwind Migration Implementation Plan

> Historical record only. Superseded by the React modernization migration on 2026-05-31. Do not use this document as the current frontend architecture reference.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `frontend/docs/mrml_kb.html` as a Vue 3 + TypeScript + Tailwind CSS SPA under `frontend/`.

**Architecture:** Use a feature-first SPA: app bootstrap and shared shell at `src/app` and `src/components`, MRML KB business behavior under `src/features/kb-assistant`, and future backend boundaries under `src/services/api`. The first version uses typed local mock adapters while preserving the demo login, role/language preferences, KB search, source accordions, and streaming assistant response.

**Tech Stack:** Vue 3, Vite, TypeScript, Tailwind CSS, Pinia, Vue Router, Vitest, Vue Test Utils, jsdom.

---

## File Map

- Create `frontend/package.json`: scripts and dependencies.
- Create `frontend/index.html`, `frontend/vite.config.ts`, `frontend/tailwind.config.ts`, `frontend/postcss.config.js`, `frontend/tsconfig*.json`: build system.
- Create `frontend/src/app/*`: app root, bootstrap, router, provider setup.
- Create `frontend/src/assets/styles/*`: Tailwind entry plus base variables/animations.
- Create `frontend/src/components/*`: shell, topbar, base controls.
- Create `frontend/src/features/kb-assistant/types.ts`: typed contracts.
- Create `frontend/src/features/kb-assistant/data/*`: roles, languages, i18n, prompts, articles, updates.
- Create `frontend/src/features/kb-assistant/composables/*`: testable search, i18n, streaming helpers.
- Create `frontend/src/features/kb-assistant/services/mockKbAssistantApi.ts`: mock API implementing future endpoint contracts.
- Create `frontend/src/features/kb-assistant/stores/kbAssistantStore.ts`: Pinia state/actions.
- Create `frontend/src/features/kb-assistant/components/*`: page UI pieces.
- Create `frontend/src/features/kb-assistant/pages/KbAssistantPage.vue`: feature composition.
- Create `frontend/src/services/api/*`: typed future HTTP client wrappers.
- Create `frontend/src/shared/utils/*`: date/text helpers.
- Create `frontend/src/**/*.test.ts`: behavior tests for search, i18n, stream helpers, mock API/store contracts.

## Tasks

### Task 1: Project Scaffold And Test Harness

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/index.html`
- Create: `frontend/vite.config.ts`
- Create: `frontend/tailwind.config.ts`
- Create: `frontend/postcss.config.js`
- Create: `frontend/tsconfig.json`
- Create: `frontend/tsconfig.app.json`
- Create: `frontend/tsconfig.node.json`
- Create: `frontend/src/vite-env.d.ts`
- Create: `frontend/src/test/setup.ts`

- [ ] Add package scripts: `dev`, `build`, `preview`, `test`, `typecheck`.
- [ ] Configure Vite with Vue, alias `@`, Vitest globals, jsdom, and setup file.
- [ ] Configure Tailwind content paths for `index.html` and `src/**/*.{vue,ts}`.
- [ ] Run `npm install` in `frontend/`.
- [ ] Run `npm test -- --run`; expected initial result is no test files or later RED tests once Task 2 starts.

### Task 2: Write Core RED Tests

**Files:**
- Create: `frontend/src/features/kb-assistant/composables/useKnowledgeSearch.test.ts`
- Create: `frontend/src/features/kb-assistant/composables/useI18nText.test.ts`
- Create: `frontend/src/features/kb-assistant/composables/useChatStream.test.ts`
- Create: `frontend/src/features/kb-assistant/services/mockKbAssistantApi.test.ts`

- [ ] Test that Chinese title/body matching ranks the obesity article for the distributor role.
- [ ] Test that distributor-only rebate content is hidden from end-user searches.
- [ ] Test that i18n returns requested language copy and falls back to English/key.
- [ ] Test that character delay is slower for punctuation than normal Latin characters.
- [ ] Test that mock chat returns top sources and no-match text for unmatched questions.
- [ ] Run `npm test -- --run`; expected: tests fail because modules are not implemented.

### Task 3: Implement Typed Contracts, Data, And Utilities

**Files:**
- Create: `frontend/src/features/kb-assistant/types.ts`
- Create: `frontend/src/features/kb-assistant/data/options.ts`
- Create: `frontend/src/features/kb-assistant/data/i18n.ts`
- Create: `frontend/src/features/kb-assistant/data/articles.ts`
- Create: `frontend/src/features/kb-assistant/data/prompts.ts`
- Create: `frontend/src/features/kb-assistant/data/updates.ts`
- Create: `frontend/src/shared/utils/text.ts`
- Create: `frontend/src/shared/utils/date.ts`

- [ ] Define `RoleId`, `LanguageId`, `KnowledgeArticle`, `SourceCitation`, `ChatMessage`, `AssistantReply`, `LoginRequest`, and `LoginSession`.
- [ ] Move current HTML demo data into typed modules.
- [ ] Add text normalization/excerpt helpers.
- [ ] Add locale-aware update date formatting.
- [ ] Run `npm test -- --run`; expected: i18n and helper-dependent tests start moving from module-not-found to behavior failures.

### Task 4: Implement Search, I18n, Stream, And Mock API

**Files:**
- Create: `frontend/src/features/kb-assistant/composables/useKnowledgeSearch.ts`
- Create: `frontend/src/features/kb-assistant/composables/useI18nText.ts`
- Create: `frontend/src/features/kb-assistant/composables/useChatStream.ts`
- Create: `frontend/src/features/kb-assistant/services/mockKbAssistantApi.ts`
- Create: `frontend/src/services/api/types.ts`
- Create: `frontend/src/services/api/httpClient.ts`
- Create: `frontend/src/services/api/authClient.ts`
- Create: `frontend/src/services/api/chatClient.ts`
- Create: `frontend/src/services/api/knowledgeClient.ts`

- [ ] Implement scoring equivalent to the HTML demo: exact query bonus, title/body token bonuses, Chinese bigram matching, accent folding.
- [ ] Implement assistant reply construction and citation excerpting.
- [ ] Implement typed i18n lookup with fallback.
- [ ] Implement `nextCharDelay` and a cancellable stream helper.
- [ ] Implement mock login/search/chat methods with future-compatible request/response types.
- [ ] Run `npm test -- --run`; expected: all core tests pass.

### Task 5: Implement Store And App Bootstrap

**Files:**
- Create: `frontend/src/app/main.ts`
- Create: `frontend/src/app/App.vue`
- Create: `frontend/src/app/router.ts`
- Create: `frontend/src/app/providers.ts`
- Create: `frontend/src/features/kb-assistant/stores/kbAssistantStore.ts`

- [ ] Register Vue, Pinia, router, and global styles.
- [ ] Store session, preferences, chat state, thinking/streaming state.
- [ ] Persist language in `localStorage` with safe fallback.
- [ ] Store actions: `signIn`, `signOut`, `setRole`, `setLanguage`, `sendMessage`, `finishStreaming`.
- [ ] Run `npm test -- --run`; expected: core tests stay green.

### Task 6: Implement Vue Components

**Files:**
- Create: `frontend/src/components/BaseButton.vue`
- Create: `frontend/src/components/BaseSelect.vue`
- Create: `frontend/src/components/AppShell.vue`
- Create: `frontend/src/components/AppTopbar.vue`
- Create: `frontend/src/features/kb-assistant/pages/KbAssistantPage.vue`
- Create: `frontend/src/features/kb-assistant/components/LoginPanel.vue`
- Create: `frontend/src/features/kb-assistant/components/ChatPanel.vue`
- Create: `frontend/src/features/kb-assistant/components/ChatComposer.vue`
- Create: `frontend/src/features/kb-assistant/components/MessageBubble.vue`
- Create: `frontend/src/features/kb-assistant/components/SourceAccordion.vue`
- Create: `frontend/src/features/kb-assistant/components/StarterPrompts.vue`
- Create: `frontend/src/features/kb-assistant/components/TopFaqList.vue`
- Create: `frontend/src/features/kb-assistant/components/UpdatesFeed.vue`

- [ ] Build login first screen with prefilled demo credentials.
- [ ] Build topbar with brand, role select, language select, user pill, and sign-out.
- [ ] Build chat panel with empty state, starter prompts, messages, thinking block, streaming cursor, and composer.
- [ ] Build source accordions using native `<details>`.
- [ ] Build side stack with top FAQ and recent updates.
- [ ] Wire all interactions through store actions and typed props/emits.

### Task 7: Tailwind Visual Migration

**Files:**
- Create: `frontend/src/assets/styles/tailwind.css`
- Create: `frontend/src/assets/styles/base.css`
- Modify: component class attributes from Task 6.

- [ ] Add Tailwind layers, CSS variables, typography smoothing, ambient background keyframes, and scrollbar/focus affordances.
- [ ] Keep the light cyan-green MRML identity without recreating the original 1800-line style block.
- [ ] Ensure desktop two-column layout and mobile single-column flow.
- [ ] Ensure text does not overflow compact controls.

### Task 8: Verification And Preview

**Files:**
- Modify only if verification exposes issues.

- [ ] Run `npm test -- --run`; expected all tests pass.
- [ ] Run `npm run typecheck`; expected exit 0.
- [ ] Run `npm run build`; expected exit 0 and `dist/` output.
- [ ] Start `npm run dev -- --host 0.0.0.0`; provide the local URL.
- [ ] Manually verify login, sign-out, role switching, language switching, starter prompts, FAQ prompt, source accordions, and responsive layout.

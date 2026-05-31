# MRML KB Vue3 Tailwind Migration Design

> Historical record only. Superseded by the React modernization migration on 2026-05-31. Do not use this document as the current frontend architecture reference.

Date: 2026-05-24

## Goal

Convert `frontend/docs/mrml_kb.html` from a static HTML demo into a Vue 3, TypeScript, and Tailwind CSS frontend project rooted at `frontend/`.

The new project should preserve the current feature set and information architecture while making the implementation maintainable, typed, and ready for future backend APIs.

## Scope

In scope:

- Scaffold a Vite Vue 3 + TypeScript app under `frontend/`.
- Add Tailwind CSS and project-level configuration.
- Rebuild the MRML KB experience as a feature-first SPA.
- Preserve demo login, role selection, language selection, starter questions, top FAQ, recent updates, chat messages, simulated knowledge retrieval, source accordions, and assistant streaming behavior.
- Move static data and translations into typed feature data modules.
- Add typed API client boundaries for future login, chat, and knowledge search endpoints, backed by mock adapters for now.
- Keep the light cyan-green MRML visual identity, ambient background, chat-first layout, and side information stack.

Out of scope for this migration:

- Real backend implementation.
- Authentication security, token persistence, or authorization rules.
- Admin article management.
- Server-side rendering.
- End-to-end deployment configuration.

## Recommended Architecture

Use a feature-first SPA structure:

```text
frontend/
  index.html
  package.json
  vite.config.ts
  tailwind.config.ts
  postcss.config.js
  tsconfig.json
  src/
    app/
      App.vue
      main.ts
      router.ts
      providers.ts
    assets/
      styles/
        tailwind.css
        base.css
    components/
      AppShell.vue
      AppTopbar.vue
      BaseButton.vue
      BaseSelect.vue
    features/
      kb-assistant/
        pages/
          KbAssistantPage.vue
        components/
          LoginPanel.vue
          ChatPanel.vue
          ChatComposer.vue
          MessageBubble.vue
          SourceAccordion.vue
          StarterPrompts.vue
          TopFaqList.vue
          UpdatesFeed.vue
        composables/
          useChatStream.ts
          useKnowledgeSearch.ts
          useI18nText.ts
        data/
          articles.ts
          i18n.ts
          starters.ts
          updates.ts
        services/
          mockKbAssistantApi.ts
        stores/
          kbAssistantStore.ts
        types.ts
    services/
      api/
        httpClient.ts
        authClient.ts
        chatClient.ts
        knowledgeClient.ts
        types.ts
    shared/
      utils/
        text.ts
        date.ts
```

This keeps the current single business surface cohesive while leaving stable boundaries for later API integration.

## Data And API Boundaries

The feature uses typed interfaces for:

- `Role`
- `Language`
- `KnowledgeArticle`
- `KnowledgeSearchRequest`
- `KnowledgeSearchResult`
- `ChatMessage`
- `AssistantReply`
- `LoginRequest`
- `LoginSession`

For the first implementation, `mockKbAssistantApi.ts` implements those contracts with local data. Future real clients in `src/services/api` can target endpoints such as:

- `POST /api/login`
- `POST /api/chat`
- `POST /api/knowledge/search`

The Vue page should depend on contracts, not on hardcoded DOM selectors or static global variables.

## State Model

Use Pinia for app state:

- Session state: logged-in status, user email, display name, avatar initials.
- Preferences: selected role and language, with language persisted to local storage.
- Chat state: messages, current input, thinking state, streaming state.

Use composables for behavior that should stay testable outside components:

- `useKnowledgeSearch`: normalization, scoring, excerpt creation, and result ranking.
- `useChatStream`: controlled typewriter reveal and cancellation.
- `useI18nText`: typed translation lookup and locale-aware formatting.

## UI Design

The migrated UI should keep the existing MRML KB identity:

- Light neutral canvas with cyan-green accent.
- Ambient mesh/grid/wave background translated into maintainable CSS layers.
- Sticky topbar with brand, role selector, language selector, and user pill.
- Login panel as a first screen before entering the app.
- Chat panel as the primary workspace.
- Right-side stack for top questions and recent updates on desktop.
- Responsive single-column flow on smaller screens.

Tailwind should express common spacing, color, radius, shadow, and typography decisions through theme tokens and reusable utility groups. Large one-off CSS blocks should be reduced, but small custom CSS is acceptable for ambient background, animation keyframes, and typography smoothing.

## Accessibility And Interaction

The app should preserve and improve the existing interaction behavior:

- Keyboard submit with Enter and newline with Shift+Enter.
- Disabled composer while assistant is thinking or streaming.
- Accessible labels for role, language, composer, FAQ, updates, and sources.
- Semantic buttons for starter prompts and FAQ items.
- Source details rendered with native disclosure behavior or an equivalent accessible component.
- Visible focus states using the accent color.

## Testing And Verification

Verification should include:

- Type check.
- Production build.
- Unit tests for knowledge search scoring, language fallback, and streaming helpers if the test stack is added.
- Manual browser verification for login, sign-out, role switching, language switching, starter prompts, FAQ prompts, source accordions, and responsive layout.

If test dependencies are not installed yet, at minimum run TypeScript and Vite build checks after implementation.

## Implementation Notes

- Keep `frontend/docs/mrml_kb.html` as source reference unless the user asks to delete it.
- Avoid converting the HTML into one large Vue component.
- Do not use global DOM queries for app state.
- Keep mock data in the feature folder, not mixed into component files.
- Keep API clients typed even while they call local mocks.
- Prefer project-local patterns over adding heavy framework plugins unless they clearly remove complexity.

## Open Decisions

No open product decisions remain for this migration. The approved direction is a feature-first Vue3 SPA with typed mock API boundaries ready for later real endpoints.

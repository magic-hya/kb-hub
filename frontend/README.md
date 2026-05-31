# MRML KB Frontend

MRML KB Frontend is a React 19 + TypeScript + Tailwind CSS implementation of the original static demo page at `docs/mrml_kb.html`.

The app keeps the original demo's information architecture and visual language while moving the implementation into a maintainable frontend project: typed data, Zustand state, TanStack Query mutations, feature-scoped components, tests, and future-ready API client boundaries.

## What This App Does

- Shows a simulated MRML Knowledge Base login page.
- Supports role switching for distributor, end user, and customer service views.
- Supports Chinese, English, and Spanish UI/content.
- Provides starter questions, top FAQ, and recent update panels.
- Simulates KB retrieval with role and language filtering.
- Renders assistant answers with source citations and expandable excerpts.
- Simulates thinking and typewriter-style streaming output.
- Preserves the original `mrml_kb.html` look: cyan-green theme, fixed topbar, chat-first layout, ambient mesh/grid/wave background animation, and compact side cards.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- Zustand
- TanStack Query
- React Router
- i18next
- Vitest
- pnpm

The project is pinned to pnpm via:

```json
"packageManager": "pnpm@10.18.3"
```

## Getting Started

Install dependencies:

```bash
pnpm install
```

Start local development:

```bash
pnpm run dev
```

Open:

```text
http://localhost:5173/
```

For WSL, container, or LAN access:

```bash
pnpm run dev -- --host 0.0.0.0
```

## Available Scripts

```bash
pnpm run dev        # Start Vite dev server
pnpm run build      # Type-check and build production assets
pnpm run preview    # Preview the production build
pnpm run lint       # Run ESLint flat config
pnpm run typecheck  # Run TypeScript project references
pnpm run test -- --run
```

## Project Structure

```text
frontend/
  docs/
    mrml_kb.html              # Original static page reference
  src/
    app/                      # App bootstrap, router, providers
    assets/styles/            # Tailwind entry, base CSS, legacy MRML visual CSS
    components/               # Shared shell and base UI controls
    features/kb-assistant/    # Main MRML KB feature
      components/             # Login, chat, source, FAQ, updates UI
      composables/            # Search and streaming helpers
      hooks/                  # TanStack Query mutations
      lib/                    # Media parsing helpers
      data/                   # Mock articles, prompts, updates, translations
      pages/                  # Feature page composition
      services/               # Mock feature API adapter
      stores/                 # Zustand state and actions
      types.ts                # Feature contracts
    services/api/             # Future real backend API clients
    shared/utils/             # Shared text/date helpers
```

## Styling Notes

The file `src/assets/styles/legacy-mrml.css` is intentionally close to the original `docs/mrml_kb.html` stylesheet. It preserves the visual details that are hard to reproduce accurately with utility classes alone:

- background gradients, aurora mesh, grid, and wave animations
- fixed topbar and pill controls
- chat panel sizing and scroll behavior
- message bubble shapes, source accordions, and side card proportions
- typography, shadows, focus rings, and motion timing

Tailwind is still used for base setup and future component work, but the migrated page keeps the original class structure where visual fidelity matters.

## Data And API Boundary

The current app is still a frontend-only demo. Runtime data is local mock data under:

```text
src/features/kb-assistant/data/
```

The feature talks to:

```text
src/features/kb-assistant/services/kbAssistantApi.ts
```

The dev script follows Vite's mode-based env pattern with explicit short mode names: `pnpm run dev` reads `frontend/.env.dev`. Mock and staging use `.env.mock` and `.env.staging`.

| Command | Vite mode | Environment file | API behavior |
| --- | --- | --- | --- |
| `pnpm run dev` | `dev` | `.env.dev` | Real API at `http://localhost:8000` |
| `pnpm run dev:mock` | `mock` | `.env.mock` | Local frontend mock data |
| `pnpm run dev:staging` | `staging` | `.env.staging` | Real API through the deployed same-origin proxy |
| `pnpm run build` | `prod` | `.env.prod` | Real API through the deployed same-origin proxy |

An empty `VITE_API_BASE_URL` intentionally uses relative `/api/*` URLs. Values prefixed with `VITE_` are included in the browser bundle, so they must never contain secrets.

For local real RAG chat, keep:

```text
VITE_KB_ASSISTANT_API_MODE=real
VITE_API_BASE_URL=http://localhost:8000
```

Then start:

```bash
pnpm run dev
```

For frontend-only mock debugging:

```bash
pnpm run dev:mock
```

The real chat path uses the typed client under:

```text
src/services/api/chatClient.ts
```

Prepared endpoint boundaries:

- `POST /api/login`
- `POST /api/chat`
- `POST /api/knowledge/search`

## Verification

Before handing off changes, run:

```bash
pnpm run test -- --run
pnpm run lint
pnpm run typecheck
pnpm run build
```

Current test coverage focuses on the business logic that should remain stable during UI work:

- i18next multilingual text fallback
- KB search scoring and role filtering
- streaming delay behavior
- stale response rejection after role or language changes
- request failure recovery without RAG retries
- mock chat responses and no-match behavior

## Development Notes

- Use pnpm only. Do not add `package-lock.json` or `yarn.lock`.
- Keep `docs/mrml_kb.html` as the source visual reference unless the team decides to remove it.
- Keep business logic in helpers/services/stores rather than React components.
- Keep mock data typed and separate from components.
- Do not replace the typed API boundary with direct `fetch` calls inside UI components.

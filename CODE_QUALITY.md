# Code Quality

This document explains how Carbon Autopilot keeps the codebase maintainable, testable, and safe to score in hackathon reviews. It complements [`JUDGING-EVIDENCE.md`](./JUDGING-EVIDENCE.md) with engineering detail.

---

## Architecture boundaries

| Layer | Location | Responsibility |
|-------|----------|----------------|
| UI | `src/features/`, `src/components/` | Render state, accessibility, user input — no carbon math |
| App hooks | `src/hooks/`, `src/features/*/use*.ts` | Orchestrate auth, saves, page data |
| Deterministic core | `src/lib/carbon/`, `src/lib/guardrails/`, `src/lib/scoring/`, `src/lib/planners/`, `shared/` | CO₂e, costs, ranking, guardrails — pure TypeScript |
| Providers | `src/lib/google/adapters/`, `src/lib/google/providerFactory.ts` | Live vs mock external data |
| Firebase client | `src/lib/firebase/` | Auth, callable wrappers, local persistence |
| Cloud Functions | `functions/src/` | Secrets, Google APIs, rate limits, AI proxy |

**Rule:** UI and hooks call lib modules; they do not embed business formulas or call Google APIs directly.

---

## Deterministic core vs AI boundary

**Deterministic (always local):**

- Commute and travel CO₂e (`src/lib/carbon/`, `shared/doorToDoorEmissions.ts`)
- Weather/AQI guardrails (`src/lib/guardrails/`)
- Action scoring and ranking (`src/lib/scoring/`)
- Door-to-door plan construction when live routes fail (`src/lib/planners/doorToDoor/`)
- Weekly report aggregation (`src/lib/reports/weeklyReport.ts`)

**AI (parse/explain only):**

- Natural-language onboarding parsing (`src/lib/ai/parseLifestyle.ts` → Functions Gemini)
- Footprint *explanation* copy, not calculation (`src/lib/ai/explainAIFootprint.ts`)
- Community/weekly narrative text

**AI must never:** compute CO₂e, route geometry, fares, bus numbers, or AQI reduction claims. Numbers shown in the UI come from deterministic modules or labeled Google Routes responses.

---

## Provider and fallback design

```
User request
    → liveDoorToDoorProvider (adapter)
        → fetchLiveDoorToDoorPlans (callable)
            ├─ success → enrich + rank (source: live)
            └─ failure → planDoorToDoorRoutes + markPlansAsFallback (source: fallback)
```

- **Live** — Google Routes via Cloud Function when `USE_MOCK_RESPONSES=false` and keys are configured. Badges include “Live Google route”.
- **Fallback** — Deterministic estimates when callable fails. Badges include “Fallback estimate”; assumptions include a safe `ROUTES_*` reason.
- **Demo** — Mock providers (`VITE_USE_MOCK_PROVIDERS`) for offline development. Never labeled as live.

Error categories (`shared/routeErrorCategories.ts`) map server failures to user-safe copy without leaking API keys or raw responses.

---

## Server / client API key boundary

| Secret | Location |
|--------|----------|
| `VITE_*` Firebase + Maps browser key | Root `.env` / `.env.example` only |
| `GOOGLE_ROUTES_API_KEY`, Places, AQI, Vertex | `functions/.env` / `functions/.env.example` only |

Client never reads server env vars. Maps JS uses a referrer-restricted browser key; Routes/Places server keys stay in Functions.

---

## Validation gates

1. **Zod** — `src/lib/validation/validators.ts` (client) and `functions/src/validators.ts` (server)
2. **Firestore rules** — `firestore.rules` with field enums, owner checks, create-only rejections
3. **ESLint** — strict TypeScript, `no-explicit-any: error`, Functions lint included in root config
4. **Zero explicit `any`** — verified in `src/lib/` and `functions/src/`: **0** occurrences of `: any` or `as any` (grep audit, strict `tsc`)
5. **Prettier** — format check in `npm run validate`
6. **Function length** — `scripts/check-function-length.mjs` (50 LOC on `function` declarations)
7. **Typecheck** — `tsc -b --noEmit`
8. **CI** — `.github/workflows/ci.yml` on every push/PR

---

## Logging policy

- **Client:** `src/lib/logging/logger.ts` (`logStructured`) — the only module that calls `console` in `src/`.
- **Functions:** `functions/src/logger.ts` — the only module that calls `console` in `functions/src/`.
- All other code logs through these utilities with structured `{ level, message, context }` payloads.

---

## Testing strategy

| Type | Location | Purpose |
|------|----------|---------|
| Unit | `tests/unit/` | Pure logic: carbon, guardrails, validators, route errors, geolocation |
| Integration-style | `tests/unit/fetchLiveRoutes.test.ts`, `liveDoorToDoorAdapter.test.ts` | Mocked callables and adapters |
| Accessibility | `tests/a11y/`, `tests/unit/modal.a11y.test.tsx` | jest-axe smoke |
| Firestore rules contract | `tests/firestore/firestore.rules.test.ts` | Rules source + Zod fixture alignment |
| E2E (smoke) | `tests/e2e/happy-path.spec.ts` | Single Playwright guest happy-path against the mock build |

**Coverage:** `npm run test:coverage` enforces thresholds on deterministic logic (`src/lib`, `shared`, `src/stores`). Firebase adapters, demo helpers, and thin integration wrappers are excluded because they require emulator/network setup.

**Firestore emulator tests:** Not used. `@firebase/rules-unit-testing` plus the Firestore emulator adds Java/runtime setup, port conflicts, and CI flakiness for marginal gain over contract tests + Zod validation that mirror write payloads. Revisit if the rules grow substantially more complex.

**Playwright E2E:** One intentionally narrow happy-path test (`tests/e2e/happy-path.spec.ts`): landing → load sample Bengaluru profile → dashboard weekly CO₂ figure → `/today` ranked action card. It runs only against the mock-provider build (`VITE_USE_MOCK_PROVIDERS=true`) — no live Google API calls and no real auth popups — using the local guest path only. It runs in a **separate, non-blocking `e2e` GitHub Actions job** (`continue-on-error: true`) so a flaky browser run cannot fail the main CI badge, which stays gated on the deterministic `validate` job. Scope is deliberately kept to one smoke flow; deeper journeys remain covered by unit, adapter-mock, and accessibility tests rather than more brittle browser coverage.

---

## Why live / fallback mode exists

Live Google Routes gives real transit legs and durations where data exists. It depends on billing, API enablement, auth, and optional App Check — not guaranteed in every judge environment.

Fallback mode is **intentional**: the app remains useful with deterministic estimates and explicit labeling. Judges and users can always tell which mode they are seeing (`source`, badges, assumptions).

---

## Known complexity and mitigation

| Area | Complexity | Mitigation |
|------|------------|------------|
| Travel planner page | Many flows (map, auth, save, live routes) | Split into `src/features/travel/*` hooks and subcomponents |
| Map picker | Maps JS lifecycle, markers, geolocation | Split into `useGoogleMapInstance`, `useCurrentLocation`, etc. |
| Door-to-door plan builder (Functions) | Mode-specific CO₂/cost logic | Split `buildPlans.ts` into mode modules under `functions/src/doorToDoor/` |
| Callable error paths | Many Google API failure modes | `ROUTES_*` categories + safe user messages |
| Auth + save resume | Guest → sign-in → complete save | `pendingAuthSave` in sessionStorage |

---

## Verify locally

```bash
npm run validate          # lint, format, typecheck, function length, tests, builds
npm run test:coverage     # coverage thresholds
npm run check:functions   # 50 LOC gate only
```

# Carbon Autopilot

![CI](https://github.com/sujitkumarkar14/Carbon-Buddy/actions/workflows/ci.yml/badge.svg)

**Carbon Autopilot** (also known as **Carbon Buddy**) is a context-aware carbon decision assistant. It helps people understand, track, and reduce emissions through **practical, pre-trip guidance** — not guilt, not after-the-fact calculators.

> *You won't be told to walk a mile on a 40°C summer day.*

**Live app:** [my-carbonbuddy.web.app](https://my-carbonbuddy.web.app)  
**Repository:** [github.com/sujitkumarkar14/Carbon-Buddy](https://github.com/sujitkumarkar14/Carbon-Buddy)  
**Judging evidence:** [JUDGING-EVIDENCE.md](JUDGING-EVIDENCE.md) · **Code quality:** [CODE_QUALITY.md](CODE_QUALITY.md)

---

## Problem

Most carbon tools tally emissions **after** choices are made. Real life needs trade-offs: heat, rain, air quality, time, cost, luggage, and personal constraints. Carbon Autopilot ranks **actionable alternatives before you leave**, using deterministic math plus live context where available.

## What makes it different

| Typical carbon app | Carbon Autopilot |
|--------------------|------------------|
| Post-hoc footprint totals | Pre-trip ranked recommendations |
| One-size-fits-all advice | Weather, AQI, and preference guardrails |
| Opaque “AI carbon scores” | Transparent ranges; AI explains, never calculates CO₂ |
| Hidden demo data | Clearly labeled **Demo estimate** vs **Live** badges |

---

## Feature map

| Route | Module | What it does |
|-------|--------|--------------|
| `/` | Landing | Value prop, sample profile entry, navigation |
| `/onboarding` | Carbon Twin | Structured form or natural-language lifestyle parsing |
| `/dashboard` | Home | Weekly footprint, avoidable emissions, live weather bar, AQI |
| `/today` | Today's Autopilot | Ranked action cards; accept / reject / alternative with learning |
| `/commute` | Commute planner | Compare car, metro, bus, cycle, walk+metro with CO₂ & cost |
| `/travel` | Door-to-door planner | Multimodal routes (walk → transit → walk), map picker, saved plans |
| `/weather` | Weather guardrails | Heat/rain windows; blocks unrealistic active travel |
| `/aqi` | Air quality | Outdoor exertion advice; community impact simulator |
| `/ai-footprint` | AI usage meter | Honest Wh / CO₂ **ranges** from transparent assumptions |
| `/report` | Weekly proof | Savings narrative, best decisions, next opportunity |
| `/profile` | Account & Twin | Auth, Carbon Twin summary, saved travel plans |
| `/privacy`, `/terms`, `/data-privacy` | Legal | MVP privacy, terms, and data guidelines |

**PWA:** installable via `manifest.webmanifest`, custom favicon, service worker (network-first for app shell).

---

## Architecture overview

```mermaid
flowchart TB
  subgraph Client["React 19 + Vite + Tailwind v4"]
    UI[Feature pages & AppShell]
    Store[carbonStore + localStorage]
    Engines[Deterministic engines]
    Adapters[Provider factory mock/live]
    UI --> Store
    UI --> Engines
    Engines --> Adapters
  end

  subgraph Firebase["Firebase (my-carbonbuddy)"]
    Auth[Auth: Anonymous · Email · Google]
    FS[(Firestore owner-scoped)]
    Host[Hosting + CSP headers]
    Fn[Callable Cloud Functions]
    AC[App Check reCAPTCHA v3]
  end

  subgraph External["External APIs via Functions"]
    Routes[Google Routes API]
    Places[Google Places API]
    AQI[Google Air Quality API]
    Vertex[Vertex AI Gemini]
    Meteo[Open-Meteo weather]
  end

  Client --> Auth
  Client --> FS
  Client --> Fn
  Client --> AC
  Adapters --> Meteo
  Fn --> Routes
  Fn --> Places
  Fn --> AQI
  Fn --> Vertex
  Host --> Client
```

### Layered design

1. **UI** — React feature pages, shared design system (warm cream + forest green), lazy-loaded routes.
2. **State** — Lightweight `carbonStore` pub/sub with `localStorage` persistence; Firestore sync after sign-in.
3. **Deterministic core** — Pure TypeScript: carbon math, scoring, guardrails, planners. **No LLM in the calculation path.**
4. **Adapters** — `providerFactory` switches mock vs live (Open-Meteo, Functions-backed Google APIs).
5. **Server boundary** — All secrets and Google server APIs live in **Firebase Callable Functions** with auth, rate limits, Zod validation, and optional App Check enforcement.

---

## Deterministic engines

| Engine | Location | Responsibility |
|--------|----------|----------------|
| Carbon calculator | `src/lib/carbon/` | Weekly footprint by category from Carbon Twin |
| Emission factors | `src/lib/carbon/emissionFactors.ts` | India grid **0.727 kg CO₂e/kWh**; mode-specific g/km |
| Action graph & scorer | `src/lib/scoring/` | Rank actions; rejection learning adjusts weights |
| Weather guardrails | `src/lib/guardrails/weatherGuardrails.ts` | Block/warn on heat, rain, feels-like |
| AQI guardrails | `src/lib/guardrails/aqiGuardrails.ts` | Outdoor exertion limits by AQI band |
| Commute comparator | `src/lib/planners/commuteComparator.ts` | Side-by-side mode comparison |
| Door-to-door planner | `src/lib/planners/doorToDoor/` | Multimodal legs, ranking, CO₂/cost/time totals |
| AI footprint estimator | `src/lib/ai-footprint/` | Range-based Wh and CO₂e — never false precision |
| Weekly report | `src/lib/reports/weeklyReport.ts` | Aggregated savings proof |

**AI boundaries:** Gemini (Vertex) may parse natural language (`parseLifestyle`) and **explain** deterministic outputs. It must **not** compute carbon values.

---

## Cloud Functions (callable API)

All functions require Firebase Auth. Rate limits are per-UID. App Check enforced when `ENFORCE_APP_CHECK=true`.

| Function | Purpose |
|----------|---------|
| `parseLifestyle` | NL → structured Carbon Twin fields (Gemini + Zod) |
| `explainRecommendationFn` | Plain-language “why” for an action |
| `getRoutes` | Commute route options (Google Routes) |
| `getDoorToDoorRoutes` | Multimodal door-to-door (`languageCode: en-US`) |
| `getAirQuality` | AQI snapshot at lat/lon |
| `getNearbyTransit` | Nearby transit stops (Places) |
| `resolvePlace` / `autocompletePlaces` / `getPlaceDetails` | Places search without exposing server keys |
| `explainAIFootprintFn` | Coaching copy for AI usage ranges |
| `generateWeeklyNarrativeFn` | Weekly report narrative |
| `communityInsightFn` | AQI community simulator insight |

Shared server utilities: `functions/src/security.ts` (auth, sanitization, injection patterns), `functions/src/rateLimit.ts`, `shared/` copied at build time.

---

## Data model (Firestore)

Owner-only rules with schema validation (`firestore.rules`):

| Path | Contents |
|------|----------|
| `users/{uid}/profile/main` | Carbon Twin: city, coords, commute, vehicle, diet, AI usage |
| `users/{uid}/rejections/{id}` | Action feedback (create-only) for learning |
| `users/{uid}/travelPlans/{id}` | Saved door-to-door plans |
| `users/{uid}/dailyPlans/{id}` | Recurring plan snapshots |
| `rateLimits/{doc}` | Server-only rate limit counters |

Local-first: profile and action records cache in `localStorage`; `syncLocalStateToFirestore` runs after Google/email sign-in.

---

## Authentication

| Method | Flow |
|--------|------|
| **Guest** | Firebase Anonymous Auth on bootstrap |
| **Google** | `linkWithPopup` when upgrading from anonymous |
| **Email/password** | Sign-up / sign-in on `/profile` |
| **Save plan** | Modal prompt: guest local save or account-linked Firestore |

---

## Door-to-door travel planner

The `/travel` page is the most integrated module:

- **Live-first** Google Routes `computeRoutes` when Functions keys are configured
- Leg types: walk, transit, drive; enriched with CO₂, cost, time vs cab baseline
- **Map picker** + Places Autocomplete + high-accuracy browser geolocation
- Route steps forced to **English** (API `languageCode` + parser script filter)
- **Fallback** plans labeled explicitly — never silent mock in live mode
- Demo shortcuts: Spectra Raaya → Google Ananta, Siddapura → Bellandur, Bengaluru → Mysuru

Browser geolocation cannot guarantee GPS-only fixes; the UI shows accuracy radius and allows manual pin adjustment.

---

## Mock vs live modes

| Mode | Client env | Behaviour |
|------|------------|-----------|
| **Demo** | `VITE_USE_MOCK_PROVIDERS=true` | Deterministic weather/AQI/routes; **Demo estimate** badges |
| **Live** | `VITE_USE_MOCK_PROVIDERS=false` + Firebase | Open-Meteo weather; Functions for AQI, routes, Places, Vertex |

Mock mode is intentional for demos and judging — always labeled in the UI.

---

## Security

- **No secrets in source** — `.env` / `functions/.env` gitignored; `.env.example` documents keys
- **Zod** validation on client and server payloads
- **Prompt injection** pattern blocking on NL inputs (shared patterns in `shared/`)
- **CSP** on Firebase Hosting (`firebase.json`): strict defaults + Maps, reCAPTCHA, Open-Meteo allowlists
- **App Check** (reCAPTCHA v3) on client; enforce on callables via `ENFORCE_APP_CHECK`
- **Firestore rules** — owner read/write with field validators; rejections append-only
- **Rate limiting** per UID per action in Functions
- **Safe errors** — structured server logs; user-facing messages never leak internals
- **npm audit** — root and functions clean (functions uses `uuid` override for transitive CVE)

Server Maps keys (Routes, Places, Air Quality) **must not** ship in the client bundle. Restrict browser key to HTTP referrers in GCP Console.

---

## Accessibility

- Semantic HTML, labels, keyboard navigation, visible focus rings
- Skip link to main content; `aria-live` on loading states
- Shared `Modal` — Escape to close, focus trap, scroll lock, focus restore
- Dark/light theme with `prefers-reduced-motion` support
- **jest-axe** smoke tests on all major screens (light + dark) — part of 138 automated tests
- Muted text tokens tuned for WCAG AA contrast

---

## Tech stack

| Layer | Choice |
|-------|--------|
| UI | React 19, React Router 7, Tailwind CSS v4 |
| Build | Vite 8, TypeScript 6 |
| Backend | Firebase Hosting, Auth, Firestore, Cloud Functions (Node 20) |
| AI | Vertex AI Gemini (asia-south1) — explanations & parsing only |
| Maps | Maps JavaScript API (client), Routes/Places/AQI (server) |
| Weather | Open-Meteo (client, no key) |
| Validation | Zod 4, ESLint 10, Prettier |
| Tests | Vitest, Testing Library, jest-axe, Playwright (E2E) |

---

## Project structure

```
carbon-buddy/
├── src/
│   ├── app/              # Router, lazy page imports
│   ├── components/       # UI, layout, cards, maps, travel, auth
│   ├── features/         # Page-level modules (dashboard, travel, …)
│   ├── hooks/            # Auth, weather, theme, carbon store
│   ├── lib/              # Engines, Firebase, Google adapters, guardrails
│   ├── stores/           # carbonStore
│   └── types/
├── functions/src/        # Callable Functions, Google proxy, Gemini tasks
├── shared/               # doorToDoorParse, promptInjectionPatterns (copied to functions)
├── tests/                # Unit + a11y tests
├── public/               # PWA manifest, sw.js, favicon, icons
├── firebase.json         # Hosting CSP, Auth providers, Functions predeploy
└── firestore.rules
```

---

## Environment setup

1. Clone and install:

   ```bash
   git clone https://github.com/sujitkumarkar14/Carbon-Buddy.git
   cd Carbon-Buddy
   npm install
   npm --prefix functions install
   ```

2. Copy env templates:

   ```bash
   cp .env.example .env.local
   cp functions/.env.example functions/.env
   ```

3. For local demo (no keys): keep `VITE_USE_MOCK_PROVIDERS=true`.

4. For live Google/Firebase: set client vars in `.env.local` only; set server keys in `functions/.env` only (see split below).

### Client vs server env split

| File | Contains |
|------|----------|
| **Root `.env.example`** | `VITE_*` only — safe for the browser bundle |
| **`functions/.env.example`** | `GOOGLE_*`, `USE_MOCK_RESPONSES`, `ENFORCE_APP_CHECK`, Vertex config |

Never put `GOOGLE_ROUTES_API_KEY` or other server secrets in the root Vite env.

### Key variables

| Variable | Where | Purpose |
|----------|-------|---------|
| `VITE_FIREBASE_*` | Client | Firebase web app config |
| `VITE_GOOGLE_MAPS_API_KEY` | Client | Maps JS (referrer-restricted) |
| `VITE_RECAPTCHA_SITE_KEY` | Client | App Check |
| `VITE_USE_MOCK_PROVIDERS` | Client | Demo vs live adapters |
| `GOOGLE_ROUTES_API_KEY` | Functions | Routes `computeRoutes` |
| `GOOGLE_PLACES_API_KEY` | Functions | Places / transit |
| `GOOGLE_AIR_QUALITY_API_KEY` | Functions | Air Quality API |
| `ENFORCE_APP_CHECK` | Functions | `true` to require App Check on callables |
| `USE_MOCK_RESPONSES` | Functions | `false` for live Google proxy |

Vertex AI uses Application Default Credentials in Cloud Functions — no client API key.

---

## Scripts

```bash
npm run dev              # Vite dev server
npm run build            # Production client build → dist/
npm run validate         # lint + format + typecheck + function-length + test + functions build + vite build
npm run test             # Vitest (unit + a11y) — 138 tests / 39 files
npm run test:coverage    # Coverage gate on src/lib, shared, stores
npm run test:e2e         # Playwright happy-path E2E (mock build)
npm run check:functions  # Max 50 LOC per function declaration
npm run lint             # ESLint (client + functions/src)
npm run format           # Prettier write
```

### How to verify score criteria

```bash
npm run validate
npm run test:coverage
npm run check:functions
```

CI runs the same pipeline on every push in the `validate` job, plus a separate non-blocking `e2e` job for the Playwright happy-path smoke — see [.github/workflows/ci.yml](.github/workflows/ci.yml).

### Production live / fallback status

| Capability | Live when | Otherwise |
|------------|-----------|-----------|
| Maps JS | `VITE_GOOGLE_MAPS_API_KEY` configured | Address search works; map shows status message |
| Location picker | Browser grants geolocation | Manual pin / search; accuracy radius shown |
| Google Routes | `USE_MOCK_RESPONSES=false`, valid Routes key, billing, auth/App Check | **Fallback estimate** with safe category label |
| Weather | Open-Meteo or demo mocks | Labeled in UI |

Geolocation cannot guarantee GPS-only. Location is not saved unless the user saves a plan or profile. See [JUDGING-EVIDENCE.md](JUDGING-EVIDENCE.md).

Deploy:

```bash
npm run validate
npx firebase deploy --only hosting,functions,firestore
```

---

## 2-minute demo flow

1. Open [my-carbonbuddy.web.app](https://my-carbonbuddy.web.app) → **Try sample Bengaluru profile**.
2. **Dashboard** — weekly CO₂, biggest avoidable source, **Live local weather** bar.
3. **Today** — ranked cards; tap **Not practical** to log a reason (centered modal).
4. **Commute** — HSR Layout → MG Road; compare metro vs cab.
5. **Travel** — door-to-door multimodal plan with English route steps.
6. **Weather / AQI** — guardrails that block bad outdoor advice.
7. **AI Footprint** — honest ranges + Vertex coaching.
8. **Weekly Report** — proof of savings.

---

## Testing

**138 automated tests across 39 files** — 86.6% statements / 67.5% branches / 84.3% functions / 89.4% lines on deterministic logic (above the enforced 70/65/70/70 thresholds).

- **Unit:** calculators, guardrails, scoring, validators, prompt injection, rejection learning, door-to-door parsing, weekly reports, geolocation, route errors
- **Integration-style:** mocked callables + adapters, save hooks, map picker status
- **A11y:** jest-axe on landing, onboarding, dashboard, today, commute, travel, weather, AQI, AI footprint, report, profile, privacy, Modal (light + dark)
- **E2E:** one Playwright happy-path smoke (landing → sample profile → dashboard weekly CO₂ → `/today` ranked action), mock build only, in a separate non-blocking CI job

```bash
npm run test                 # unit + a11y
npx vitest run tests/a11y    # a11y only
npm run test:e2e             # Playwright happy-path (builds + serves mock app)
```

---

## Known limitations

- Mock mode uses labeled demo estimates
- AQI community simulator does not claim exact point reductions
- AI footprint shows ranges, not meter readings
- Full Google Routes requires billing-enabled API keys
- Push notifications for daily travel plans not implemented (FCM future work)
- Node 20 Functions runtime — plan upgrade before Oct 2026 deprecation

---

## Roadmap

- [ ] Firestore App Check enforcement in Console
- [ ] GCP API key restriction hardening (split server keys per API)
- [ ] Firebase Cloud Messaging for saved plan reminders
- [ ] Regional emission factor profiles
- [ ] Node 22 + firebase-functions v7 upgrade

A single Playwright happy-path E2E test now guards the core guest flow (landing → load sample Bengaluru profile → dashboard weekly CO₂ figure → `/today` ranked actions). It runs only against the mock-provider build (`VITE_USE_MOCK_PROVIDERS=true`) with no live Google calls or auth popups, in a **separate, non-blocking `e2e` CI job** so flakiness never blocks the main CI badge. Run locally with `npm run test:e2e`; see [CODE_QUALITY.md](CODE_QUALITY.md#testing-strategy) for the broader testing strategy.

---

## License

Apache-2.0 — see [LICENSE](LICENSE).

---

## Judging rubric alignment

| Criterion | How we address it |
|-----------|-------------------|
| **Code quality** | Strict TypeScript, modular engines, ESLint + Prettier, `npm run validate` gate |
| **Security** | OWASP-minded validation, injection guard, App Check, CSP, Firestore rules, rate limits |
| **Efficiency** | AI only for parse/explain; deterministic math; mock-first adapters |
| **Testing** | 138 automated tests (unit, integration-style, jest-axe on all major screens) + a Playwright happy-path E2E in a non-blocking CI job; 86%+ statement coverage |
| **Accessibility** | WCAG-minded UI, keyboard, focus, contrast, Modal a11y |
| **Problem fit** | Practical pre-trip decisions across commute, travel, home, weather, AQI, and AI usage |

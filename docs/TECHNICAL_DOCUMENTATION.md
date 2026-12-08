# Technical Documentation: உயிர் வேலிகள் (Uyir Veli)

> **Scope & Grounding Notice:** This documentation is derived strictly from the source code, JSON datasets, JSON Schema, tests, and build/CI configurations present in the repository at `f:/Projects/uyir-veli`. Items that cannot be verified from repository files alone are explicitly tagged with `[Needs Verification / Missing Info]`.

---

## 1. Executive Summary & Project Overview

### 1.1 Purpose & Problem Solved
**உயிர் வேலிகள் (Uyir Veli)** is a bilingual (Tamil-first, English-supported), offline-first Progressive Web App (PWA) and open botanical knowledge base for designing living agricultural boundaries (**bio-fences**) across Tamil Nadu.

It addresses the high capital cost and ecological limitations of barbed wire, chain-link, and electric fencing by mapping **31 verified, non-invasive botanical species** (`data/plants.json`) to Tamil Nadu's five traditional Sangam **Ainthinai (ஐந்திணை)** ecological landscapes (`data/rules.json`):
- **Kurinji (குறிஞ்சி):** Hills, foothills, and forest corridors
- **Mullai (முல்லை):** Woodland pastures and red loamy soil
- **Marutham (மருதம்):** Riverine plains, paddy bunds, and alluvial clay tracts
- **Neithal (நெய்தல்):** Coastal dunes, estuaries, and saline soils
- **Paalai (பாலை):** Semi-arid rainfed plains and black cotton soil

### 1.2 Primary Use Cases
1. **Guided Bio-Fence Blueprinting:** Farmers or extension workers select a *Thinai* (or choose `"Unknown"` for automatic soil/water inference), customize soil type, water availability, target threats, desired secondary benefits, and plot perimeter (`feet` or `meters`), and receive a deterministic **3-Tier Bio-Fence Plan** (`Outer_Layer`, `Core_Layer`, `Inner_Layer`).
2. **Bill of Materials (BOM) Estimation:** Computes exact planting material counts (`Cuttings`, `Offsets / Slips`, `Cladode Pads`, `Seed Nuts`, `Seed Stations`, or `Saplings`) using species spacing and recommended row counts.
3. **Agronomic Safety & Conflict Mitigation:** Enforces hard survival exclusions (preventing root rot in waterlogged bunds, desiccation in rainfed drylands, and salt injury in coastal sands) and injects contextual alerts (e.g., Bee-Fencing for elephants, *Euphorbia*/*Jatropha* latex eye safety, *Prosopis juliflora* invasive warning).
4. **Offline Field Execution & A4 Print/PDF Export:** Caches application assets via Workbox service worker for zero-connectivity rural usage and renders an ink-saving monochrome A4 nursery checklist via browser `@media print`, plus raw JSON export for researchers.

### 1.3 Project Maturity & Status
Based on the repository structure and code inspection, **Uyir Veli (`v1.0.0`)** is a **functional MVP / Release-Candidate client application** with:
- Complete React UI (`HomeScreen`, 2-step `WizardScreen`, `DashboardScreen`, `PrintReport`, `CrossSectionDiagram`, `SpeciesCard`).
- Pure, zero-DOM TypeScript recommendation engine (`src/engine/*`) with 7 invariant tests in `tests/engine/recommend.test.ts`.
- Strict Draft-07 JSON Schema (`schemas/plant.schema.json`) and validation script (`scripts/validate-data.ts`) covering all 31 species (`BF_001`–`BF_031`).
- GitHub Actions CI workflow (`.github/workflows/ci.yml`).

However, several **pre-production and hygiene gaps** prevent immediate production sign-off without cleanup:
- `node_modules/` is absent locally and no `package-lock.json` exists (only `bun.lock`), while CI invokes `npm ci`.
- Unused server/AI template dependencies (`express`, `@google/genai`, `dotenv`, `motion`) and legacy pre-development docs (`docs/*.md` containing `[TBD]` placeholders) remain in the repository.
- No UI component tests, E2E tests, or deployment workflows exist.

---

## 2. Tech Stack & Dependencies

### 2.1 Core Stack & Tooling
| Category | Technology | Declared Version (`package.json`) | Notes / Role |
| :--- | :--- | :--- | :--- |
| **UI Library** | React / React DOM | `^19.0.1` | SPA rendering with `StrictMode` (`src/main.tsx`, `src/App.tsx`) |
| **Language** | TypeScript | `^7.0.2` | Strict mode (`"strict": true`, `"noEmit": true`) in `tsconfig.json` |
| **Build Tool** | Vite | `^8.3.0` | Dev server (port `3000`), module bundling, static build (`vite.config.ts`) |
| **React Plugin** | `@vitejs/plugin-react` | `^6.1.1` | Fast Refresh & JSX transform (`react-jsx`) |
| **Styling** | Tailwind CSS + `@tailwindcss/vite` | `^4.3.3` | Utility CSS with `@import "tailwindcss"` in `src/index.css` (`autoprefixer` `^10.4.21` also in `devDependencies`) |
| **PWA / Offline** | `vite-plugin-pwa` | `^2.0.0` | Workbox service worker (`registerType: 'autoUpdate'`), Web App Manifest, dev SW (`devOptions.enabled: true`) |
| **Icons** | `lucide-react` | `^0.546.0` | UI iconography across `Header`, `WizardScreen`, `DashboardScreen`, `SpeciesCard`, `PWAInstallButton` |
| **Testing** | Vitest | `^5.1.2` | Unit test runner for `tests/engine/recommend.test.ts` |
| **Data Validation** | AJV + `tsx` | `^8.20.0` / `^4.21.0` | Draft-07 JSON Schema compilation & execution of `scripts/validate-data.ts` |
| **Type Definitions** | `@types/node`, `@types/react`, `@types/react-dom` | `^22.14.0`, `^19.3.0`, `^19.3.0` | Typechecking support for Node scripts, Vite config, and React 19 |
| **Bundler Transpiler** | `esbuild` | `^0.25.0` | Listed in `devDependencies` |
| **Package Managers** | Bun (`bun.lock`) / npm (`.github/workflows/ci.yml`) | `[Needs Verification / Missing Info]` | `bun.lock` is checked in (`lockfileVersion: 2`, workspace name `"react-example"`), while CI runs `npm ci` without `package-lock.json` |

### 2.2 Declared but Unused Dependencies
Workspace-wide text searches across `src/`, `scripts/`, `tests/`, and `vite.config.ts` confirm the following `package.json` entries are **never imported or executed**:
- `@google/genai` (`^2.4.0`) — Listed in `dependencies`; zero references in source code.
- `express` (`^4.21.2`) and `@types/express` (`^4.17.21`) — Listed in `dependencies` / `devDependencies`; no Express server exists (`server.js` is absent, though referenced in `npm run clean`).
- `dotenv` (`^17.2.3`) — Listed in `dependencies`; zero references in source code.
- `motion` (`^12.23.24`) — Listed in `dependencies`; zero imports in `src/`.

### 2.3 External Services, APIs & Caching
- **Backend / Database:** **None.** All botanical data (`data/plants.json`) and rules (`data/rules.json`) are statically imported at build time in `src/App.tsx`.
- **Third-Party Runtime APIs:** **None** active. (Note: `metadata.json` declares `"majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]` as template metadata, which is unused in the application.)
- **External Static CDN (Fonts):** `index.html` links Google Fonts (`https://fonts.googleapis.com` and `https://fonts.gstatic.com`) for `Inter` and `Noto Sans Tamil`.
- **Client Caching Layer:** `vite-plugin-pwa` generates a Workbox Service Worker that:
  - Precaches `**/*.{js,css,html,ico,png,svg,json,woff,woff2}` plus `includeAssets` (`icon.svg`, `apple-touch-icon.png`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`).
  - Applies a `CacheFirst` runtime caching strategy (365-day expiration, statuses `[0, 200]`) for `fonts.googleapis.com` (`maxEntries: 10`) and `fonts.gstatic.com` (`maxEntries: 20`).

---

## 3. System Architecture & Data Flow

### 3.1 Architectural Pattern
Uyir Veli uses a **Zero-Backend, Offline-First Client SPA/PWA Architecture** with strict separation between:
1. **Static Knowledge Base (`data/`, `schemas/`):** Git-versioned JSON datasets validated at build/CI time.
2. **Pure Domain Engine (`src/engine/`):** Deterministic, side-effect-free TypeScript functions with **zero React, DOM, or browser global imports**.
3. **Presentation & Print Layer (`src/ui/`, `src/hooks/`, `src/i18n/`, `src/utils/`):** React 19 state-driven 3-screen workflow (`home` -> `wizard` -> `dashboard`) plus a hidden `print-only` DOM tree (`PrintReport.tsx`) formatted by `@media print` CSS rules (`src/index.css`).

### 3.2 System Architecture Diagram
```mermaid
flowchart TD
    subgraph DataLayer ["Static Knowledge Base & Validation"]
        Plants["data/plants.json (31 Species)"]
        Rules["data/rules.json (5 Thinais, 5 Alerts, Mitigations)"]
        Schema["schemas/plant.schema.json (Draft-07)"]
        Validator["scripts/validate-data.ts (AJV + Invariants)"]
        Plants --> Validator
        Rules --> Validator
        Schema --> Validator
    end

    subgraph BuildLayer ["Build & PWA Layer (vite.config.ts)"]
        Vite["Vite 8 + React + Tailwind v4"]
        PWA["vite-plugin-pwa (Workbox SW + Manifest)"]
        Plants -->|Static JSON Import| Vite
        Rules -->|Static JSON Import| Vite
        Vite --> PWA
    end

    subgraph BrowserRuntime ["Client Browser / Offline PWA"]
        App["src/App.tsx (In-Memory State: lang, screen, userInput, plan)"]
        I18n["src/i18n/ (ta.json | en.json)"]
        UI["UI Screens (HomeScreen, WizardScreen, DashboardScreen)"]
        Engine["Pure TS Engine (src/engine/)"]
        Print["PrintReport.tsx + window.print()"]
        SW["Workbox Service Worker (Precache + Font CacheFirst)"]

        App --> I18n
        App --> UI
        UI -->|UserInput| Engine
        Engine -->|RecommendationResult| UI
        App --> Print
        PWA -.->|Caches Bundle & Fonts| SW
    end
```

### 3.3 End-to-End Request / Data Flow
There are no HTTP endpoints; a complete user workflow executes synchronously in memory:

```mermaid
sequenceDiagram
    actor Farmer as User (Browser / PWA)
    participant Home as HomeScreen.tsx
    participant App as App.tsx
    participant Wizard as WizardScreen.tsx
    participant Engine as recommend.ts (src/engine)
    participant Dash as DashboardScreen.tsx
    participant Print as PrintReport.tsx

    Farmer->>Home: Select Thinai card or "Unknown"
    Home->>App: onSelectThinai(thinai)
    App->>App: Pre-fill default_soil & default_water from data/rules.json (or Red_Soil / Low for Unknown)
    App->>Wizard: Transition screen = 'wizard'
    Farmer->>Wizard: Step 1 (Soil, Water) & Step 2 (Threats >= 1, Benefits, Perimeter > 0)
    Wizard->>App: onChange(UserInput) -> onGenerate()
    App->>Engine: generateBioFencePlan(userInput, CANONICAL_PLANTS, CANONICAL_RULES)
    Engine->>Engine: 1. Resolve Thinai (inferThinai if 'Unknown')
    Engine->>Engine: 2. convertPerimeterToFeet(value, unit)
    Engine->>Engine: 3. filterSurvivingPlants(plants, {soil, water})
    Engine->>Engine: 4. scorePlant(...) & deterministic sort
    Engine->>Engine: 5. Partition top 2 per layer + calculatePlantBOM()
    Engine->>Engine: 6. Inject contextual RegionalAlerts
    Engine-->>App: Return RecommendationResult
    App->>Dash: Transition screen = 'dashboard' (render Diagram, Cards, BOM, Calendar)
    App->>Print: Render hidden print-only A4 layout
    Farmer->>Dash: Click "Download / Print Report"
    Dash->>Print: triggerPrintBlueprint() -> window.print()
```

**Fast-path Entry (`?autostart=1`):** On mount, `src/App.tsx` checks `new URLSearchParams(window.location.search).get('autostart') === '1'`. If present, it initializes `screen` directly to `'dashboard'` and immediately computes `plan` using `DEFAULT_INPUT` (`Kurinji`, `Gravelly`, `Moderate`, `['Elephants', 'Wild_Boar']`, `['Medicinal']`, `835 feet`).

### 3.4 Security, Privacy & Data Integrity Model
- **Authentication / Authorization:** None. The application has no user accounts, sessions, roles, or protected routes.
- **Data Persistence & Privacy:** Zero external telemetry, cookies, `localStorage`, or backend API transmission. User farm inputs exist solely in React component state (`useState`) and reset on page reload.
- **XSS / Injection Posture:** React JSX auto-escapes rendered strings. All botanical strings originate from static repository JSON bundled at build time (`data/plants.json`, `data/rules.json`, `src/i18n/*.json`).
- **Botanical Safety Guardrails:** Ecological bans (*Prosopis juliflora*, *Lantana camara*) are enforced both by JSON Schema (`not.pattern`) and `scripts/validate-data.ts`. Human safety warnings (e.g., *Euphorbia*/*Jatropha* toxic latex) are enforced deterministically in `src/engine/recommend.ts`.

---

## 4. Directory & File Structure

```text
uyir-veli/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   └── new-plant-proposal.md      # Non-coder GitHub Issue form for proposing species
│   └── workflows/
│       └── ci.yml                     # GitHub Actions CI: validate:data, test, lint, build
├── data/
│   ├── plants.json                    # 31 schema-validated species (BF_001..BF_031)
│   └── rules.json                     # 5 Thinai metadata blocks, 5 RegionalAlerts, 2 general mitigations
├── dev-dist/                          # Generated PWA dev service worker artifacts (sw.js, workbox-*.js)
├── docs/                              # Documentation files (pre-development specs + this file)
│   ├── DEV_SETUP_AND_WORKFLOW.md      # Setup commands, invariants & PR checklist
│   ├── TECHNICAL_DOCUMENTATION.md     # Complete codebase-grounded technical documentation
│   ├── contributing_guide.md          # Track A (Botanical Data) & Track B (Code) guide
│   ├── data_model_and_engine_contract.md # Pre-dev ER model & engine contract
│   ├── product_requirements_document_prd.md # Pre-dev PRD
│   ├── project.md                     # Tamil + English domain research & spec
│   ├── project_readme.md              # Pre-dev README draft (contains [TBD] markers)
│   ├── system_and_technical_architecture.md # Pre-dev architecture draft (contains [TBD] markers)
│   └── ui_ux_and_localization_specification.md # Pre-dev UI/UX spec
├── public/
│   ├── assets/aistudio/               # Hashed duplicate copies of docs/*.md [Needs Verification / Missing Info]
│   ├── apple-touch-icon.png           # iOS home screen icon
│   ├── icon.svg                       # Vector app icon
│   ├── pwa-192x192.png                # Manifest icon (192x192)
│   ├── pwa-512x512.png                # Manifest icon (512x512)
│   └── pwa-maskable-512x512.png       # Maskable manifest icon (512x512)
├── schemas/
│   └── plant.schema.json              # Draft-07 JSON Schema enforcing enum, ID, and invasive rules
├── scripts/
│   └── validate-data.ts               # AJV + uniqueness + Thinai/Layer coverage + invasive validator
├── src/
│   ├── engine/                        # Pure TypeScript engine (zero UI/DOM dependencies)
│   │   ├── calculator.ts              # Feet/meter conversion & BOM calculation
│   │   ├── filter.ts                  # Hard agronomic survival filters
│   │   ├── recommend.ts               # Main orchestrator, Thinai inference & alert injection
│   │   └── scorer.ts                  # Deterministic 0–100 weighted suitability scorer
│   ├── hooks/
│   │   ├── useOnlineStatus.ts         # Tracks navigator.onLine via window online/offline events
│   │   └── usePWAInstall.ts           # Handles beforeinstallprompt, standalone & iOS detection
│   ├── i18n/
│   │   ├── en.json                    # English UI dictionary
│   │   ├── index.ts                   # Dictionary lookup (getDictionary)
│   │   └── ta.json                    # Tamil UI dictionary (canonical Dictionary type)
│   ├── types/
│   │   └── index.ts                   # Canonical strict TypeScript domain & engine contracts
│   ├── ui/
│   │   ├── components/
│   │   │   ├── CrossSectionDiagram.tsx # Interactive SVG 3-tier elevation transect + tier cards
│   │   │   ├── Header.tsx             # Sticky top bar, nav, offline badge, language toggle
│   │   │   ├── PWAInstallButton.tsx   # Install CTA (Chromium prompt / iOS instruction modal)
│   │   │   ├── PrintReport.tsx        # Hidden on screen, rendered for A4 @media print output
│   │   │   ├── SpeciesCard.tsx        # Collapsible species care, pruning, warning & reference card
│   │   │   └── ThinaiIcons.tsx        # Custom inline SVG illustrations for all 5 Thinais
│   │   └── screens/
│   │       ├── DashboardScreen.tsx    # Blueprint banner, alerts, diagram, cards, BOM, calendar, JSON modal
│   │       ├── HomeScreen.tsx         # Hero, 3 value pillars, 5 Thinai cards + Unknown card
│   │       └── WizardScreen.tsx       # 2-step form (Step 1: Soil/Water; Step 2: Threats/Benefits/Perimeter)
│   ├── utils/
│   │   └── printExport.ts             # window.print(), JSON serializer & localized date formatter
│   ├── App.tsx                        # Root state container & screen router
│   ├── index.css                      # Tailwind v4 import, CSS custom properties, @media print rules
│   └── main.tsx                       # React root mount + virtual:pwa-register registration
├── tests/
│   └── engine/
│       └── recommend.test.ts          # Vitest suite (7 tests covering invariants & edge cases)
├── .env.example                       # Template env file (GEMINI_API_KEY, APP_URL — unused in app)
├── .gitignore                         # Ignores node_modules, build, dist, coverage, .env*, etc.
├── bun.lock                           # Bun lockfile (lockfileVersion: 2)
├── index.html                         # HTML shell (lang="ta", Google Fonts, PWA meta tags)
├── metadata.json                      # AI Studio applet metadata
├── package.json                       # Scripts & dependencies (name: "uyir-veli", v1.0.0)
├── README.md                          # Repository overview & quick start
├── tsconfig.json                      # Strict TypeScript compiler options
└── vite.config.ts                     # Vite, React, Tailwind v4, VitePWA, asset copy plugin
```

---

## 5. Developer Setup & Local Environment

### 5.1 Prerequisites
- **Node.js:** v22 recommended (`.github/workflows/ci.yml` uses `node-version: 22`; `docs/DEV_SETUP_AND_WORKFLOW.md` states v20+).
- **Package Manager:** `npm` (used in `README.md` and `.github/workflows/ci.yml`) or `bun` (`bun.lock` is present in the root).
- **OS Notes:** Compatible with Linux/macOS/Windows for dev, lint, test, validate, and build; however, `npm run clean` uses POSIX `rm -rf` (`package.json`), which fails in default Windows `cmd.exe`/PowerShell without a POSIX shell.

### 5.2 Installation & Execution Commands
Defined in `package.json`:

```bash
# 1. Install dependencies (if using npm; note bun.lock is currently the only lockfile present)
npm install

# 2. Start local development server on http://0.0.0.0:3000 (with PWA dev SW enabled)
npm run dev

# 3. Validate data/plants.json and data/rules.json against schemas/plant.schema.json
npm run validate:data

# 4. Run pure TypeScript recommendation engine unit tests
npm run test

# 5. Type-check TypeScript in strict mode (tsc --noEmit)
npm run lint

# 6. Build production static PWA bundle into dist/
npm run build

# 7. Preview production build locally
npm run preview

# 8. Clean build artifacts (POSIX shells only)
npm run clean
```

### 5.3 Environment Variables Table
| Variable | Required? | Where Referenced | Purpose | Safe Dummy Example |
| :--- | :--- | :--- | :--- | :--- |
| `DISABLE_HMR` | Optional | `vite.config.ts` (lines 120, 122) | When `'true'`, disables Vite HMR and file watching (`watch: null`) to prevent flickering/CPU load during agent edits. | `DISABLE_HMR=true` |
| `GEMINI_API_KEY` | `[Needs Verification / Missing Info]` (Unused) | `.env.example` (line 4) | Documented in `.env.example` for AI Studio server-side Gemini API injection, **but never read anywhere in `src/` or `vite.config.ts`**. | `GEMINI_API_KEY="MY_GEMINI_API_KEY"` |
| `APP_URL` | `[Needs Verification / Missing Info]` (Unused) | `.env.example` (line 9) | Documented in `.env.example` for Cloud Run service URL self-links/callbacks, **but never read anywhere in `src/` or `vite.config.ts`**. | `APP_URL="http://localhost:3000"` |

---

## 6. Core Modules & Business Logic

### 6.1 Engine Pipeline (`src/engine/`)
All business logic resides in four pure TypeScript modules orchestrated by `generateBioFencePlan(input, plants, rules)` in `src/engine/recommend.ts`.

#### Stage 0: Thinai Resolution (`inferThinai` in `src/engine/recommend.ts`)
When `input.thinai === 'Unknown'`, `inferThinai(soil, water)` evaluates a deterministic priority chain:
1. `soil === 'Sandy_Saline'` -> `'Neithal'`
2. `water === 'Zero_Rainfed'` and `soil` in `['Black_Soil', 'Gravelly']` -> `'Paalai'`
3. `soil === 'Alluvial_Clay'` and `water` in `['High_Waterlogged', 'Moderate']` -> `'Marutham'`
4. `soil === 'Gravelly'` and `water` in `['Moderate', 'High_Waterlogged']` -> `'Kurinji'`
5. Fallbacks by soil: `'Black_Soil'` -> `'Paalai'`; `'Alluvial_Clay'` -> `'Marutham'`; `'Gravelly'` -> `'Kurinji'`; default (`'Red_Soil'`) -> `'Mullai'`.

#### Stage 1: Hard Agronomic Survival Filtering (`src/engine/filter.ts`)
`passesAgronomicFilters(plant, input)` excludes any species that fails any of 5 survival rules:
1. **Waterlogging Guardrail:** `input.water === 'High_Waterlogged' && plant.waterlogging_tolerance === false` -> `false`.
2. **Rainfed Drought Guardrail:** `input.water === 'Zero_Rainfed' && plant.water_requirement !== 'Zero_to_Low'` -> `false`.
3. **Low-Water Guardrail:** `input.water === 'Low' && plant.water_requirement === 'High'` -> `false`. *(Note: currently 0 species in `data/plants.json` have `water_requirement === 'High'`.)*
4. **Salinity Guardrail:** `input.soil === 'Sandy_Saline' && plant.salinity_tolerance === 'None'` -> `false`. *(Note: currently 0 species in `data/plants.json` have `salinity_tolerance === 'None'`.)*
5. **Soil Compatibility:** `!plant.soil_types.includes(input.soil)` -> `false`.

#### Stage 2: Weighted Suitability Scoring & Deterministic Sorting (`src/engine/scorer.ts` & `recommend.ts`)
`scorePlant(plant, resolvedThinai, threats, benefits)` computes a clamped integer score (`0`–`100`):
- **Primary Threats (`0–40` pts):** `threats.length > 0 ? Math.round((matched_threats.length / threats.length) * 40) : 0`.
- **Thinai Affinity (`0 | 24 | 30` pts):** `indexOf(resolvedThinai) === 0` gives `30` (primary flagship Thinai); `> 0` gives `24` (secondary Thinai); `-1` gives `0`.
- **Secondary Benefits (`0–20` pts):** If `benefits.length > 0`: `Math.round((matched_benefits.length / benefits.length) * 20)`. If `benefits.length === 0`: fallback bonus `Math.min(10, plant.secondary_benefits.length * 3)`.
- **Maintenance Ease (`0 | 4 | 6 | 10` pts):** `10` if `'Zero_Maintenance'` in `secondary_benefits`; else `6` if `water_requirement === 'Zero_to_Low'`; else `4` if `challenges_and_care.maturity_months <= 12`; else `0`.

`recommend.ts` sorts candidates deterministically by:
1. `score` descending
2. `matched_threats.length` descending
3. `plant.plant_id` ascending (`localeCompare`)

#### Stage 3: 3-Tier Partitioning & BOM Calculation (`src/engine/recommend.ts` & `calculator.ts`)
- Selects at most `MAX_SPECIES_PER_TIER = 2` top-ranked species per `FenceLayer`: `'Outer_Layer'`, `'Core_Layer'`, `'Inner_Layer'`.
- If a tier has 0 surviving candidates, `buildTierResult` sets `is_empty: true` and populates bilingual physical bund-preparation fallback text (`empty_fallback_ta`, `empty_fallback_en`).
- Perimeter normalization (`convertPerimeterToFeet`): converts `'meters'` via `FEET_PER_METER = 3.28084`, rounded to 2 decimal places (`Math.round(rawFeet * 100) / 100`). Non-finite or `<= 0` inputs return `0`.
- BOM calculation (`calculatePlantBOM`):
  $$\text{total\_units\_needed} = \left\lceil \left(\frac{\text{perimeter\_ft}}{\text{spacing\_ft}}\right) \times \text{rows\_recommended} \right\rceil$$
- Unit label inference (`inferUnitLabels`) inspects `plant.planting_method.propagation_en.toLowerCase()` in order:
  - `'cladode'` or `'pad'` -> `கள்ளி மடல்கள்` / `Cladode Pads`
  - `'cutting'` or `'stake'` -> `குச்சிகள்` / `Cuttings`
  - `'sucker'`, `'offset'`, or `'slip'` -> `பக்கக் கன்றுகள்` / `Offsets / Slips`
  - `'nut'` and `'seed'` -> `பனங்கொட்டைகள்` / `Seed Nuts`
  - `'seed'` (without `'sapling'` or `'seedling'`) -> `விதைப் புள்ளிகள்` / `Seed Stations`
  - Default fallback -> `கன்றுகள்` / `Saplings`

#### Stage 4: Contextual Safety & Ecological Alerts (`src/engine/recommend.ts`)
`generateBioFencePlan` appends alerts from `rules.alerts` based on independent conditions:
1. **Elephant Conflict (`ALERT_ELEPHANT_BEE_FENCE`, `critical`):** Triggered when `input.threats.includes('Elephants')`.
2. **Invasive *Prosopis* Warning (`ALERT_INVASIVE_PROSOPIS`, `critical`):** Triggered when `resolved_thinai === 'Paalai' || resolved_thinai === 'Mullai' || input.water === 'Zero_Rainfed'`.
3. **Toxic Latex Safety (`ALERT_LATEX_SAFETY`, `warning`):** Triggered when any recommended species across the 3 tiers has `botanical_name` matching `/^(Euphorbia|Jatropha)\b/i`.
4. **Waterlogged Bund Prep (`ALERT_WATERLOGGED_BUND`, `warning`):** Triggered when `input.water === 'High_Waterlogged'`.
5. **Coastal/Saline Enrichment (`ALERT_SALINE_PIT_PREP`, `info`):** Triggered when `input.soil === 'Sandy_Saline' || resolved_thinai === 'Neithal'`.

### 6.2 UI State, Localization & Print Workflow
- **State Management (`src/App.tsx`):** Single-component React `useState` holds `lang` (default `'ta'`), `screen` (`'home' | 'wizard' | 'dashboard'`), `userInput` (`DEFAULT_INPUT`), and `plan` (`RecommendationResult | null`). Changing `lang` syncs `document.documentElement.lang`.
- **Wizard Validation (`src/ui/screens/WizardScreen.tsx`):** Step 2 requires `value.perimeter.value > 0` and `value.threats.length > 0` before enabling the generate CTA (`canSubmit`). Acreage presets convert `835 ft` (1 acre), `1180 ft` (2 acres), and `1867 ft` (5 acres) when unit is `'meters'` via `Math.round(feet / 3.28084)`.
- **Interactive Cross-Section (`CrossSectionDiagram.tsx`):** Renders a responsive SVG transect (`viewBox="0 0 860 234"`) showing Outer Defense -> Core Structural -> Inner Functional -> Trench -> Main Crop, paired with clickable tier summary buttons that highlight and smooth-scroll to `#tier-${layer}`.
- **Print & JSON Export (`PrintReport.tsx`, `src/utils/printExport.ts`):** `DashboardScreen` is wrapped in `.no-print`, while `PrintReport` uses `.hidden.print-only` (`src/index.css` sets `@page { size: A4 portrait; margin: 12mm; }`, forces `#FFFFFF` background / `#000000` ink, and hides `.no-print`).

---

## 7. API Reference / Public Interfaces

> **Note:** Despite `express` being listed in `package.json`, **this repository has no HTTP server or REST API**. All interfaces are synchronous TypeScript modules, React hooks, CLI scripts, and one URL query parameter.

### 7.1 Pure Engine Functions (`src/engine/`)
| Symbol | Module | Signature | Returns |
| :--- | :--- | :--- | :--- |
| `generateBioFencePlan` | `src/engine/recommend.ts` | `(input: UserInput, plants: PlantSpecies[], rules: RulesConfig) => RecommendationResult` | Complete 3-tier blueprint, BOM, alerts, mitigations |
| `inferThinai` | `src/engine/recommend.ts` | `(soil: SoilType, water: WaterAvailability) => ThinaiId` | Deterministic Thinai classification |
| `passesAgronomicFilters` | `src/engine/filter.ts` | `(plant: PlantSpecies, input: Pick<UserInput, 'soil' \| 'water'>) => boolean` | Survival eligibility |
| `filterSurvivingPlants` | `src/engine/filter.ts` | `(plants: PlantSpecies[], input: Pick<UserInput, 'soil' \| 'water'>) => PlantSpecies[]` | Filtered array of surviving species |
| `scorePlant` | `src/engine/scorer.ts` | `(plant: PlantSpecies, resolvedThinai: ThinaiId, threats: ThreatType[], benefits: SecondaryBenefit[]) => ScoredPlant` | Score (`0–100`) and matched tags |
| `convertPerimeterToFeet` | `src/engine/calculator.ts` | `(value: number, unit: PerimeterUnit) => number` | Length in feet (rounded to 2 decimals; `0` if invalid) |
| `inferUnitLabels` | `src/engine/calculator.ts` | `(plant: PlantSpecies) => { unit_label_ta: string; unit_label_en: string }` | Localized planting unit labels |
| `calculatePlantBOM` | `src/engine/calculator.ts` | `(plant: PlantSpecies, perimeterFt: number) => PlantBOM` | Spacing, rows, unit count, localized labels |

**Programmatic Usage Example:**
```ts
import plantsData from './data/plants.json';
import rulesData from './data/rules.json';
import { generateBioFencePlan } from './src/engine/recommend.ts';
import type { PlantSpecies, RulesConfig, UserInput } from './src/types/index.ts';

const input: UserInput = {
  thinai: 'Unknown',
  soil: 'Black_Soil',
  water: 'Zero_Rainfed',
  threats: ['Cattle_Goats', 'Fire'],
  benefits: ['Medicinal'],
  perimeter: { value: 300, unit: 'meters' },
};

const result = generateBioFencePlan(
  input,
  plantsData as PlantSpecies[],
  rulesData as RulesConfig
);
```

### 7.2 Hooks, i18n & Export Utilities
- `useOnlineStatus()` (`src/hooks/useOnlineStatus.ts`): Returns `boolean` synced with `navigator.onLine` and `window` `online`/`offline` listeners.
- `usePWAInstall()` (`src/hooks/usePWAInstall.ts`): Returns `{ isInstallable, isInstalled, isIOS, swReady, install }`.
- `getDictionary(lang: Language)` (`src/i18n/index.ts`): Returns typed `Dictionary` (`typeof ta`).
- `triggerPrintBlueprint()` (`src/utils/printExport.ts`): Invokes `window.print()`.
- `formatPlanAsJson(input, result)` (`src/utils/printExport.ts`): Returns pretty-printed JSON with `{ schema_version: '1.0', generated_at, input, recommendation }`.
- `formatReportDate(lang)` (`src/utils/printExport.ts`): Formats current date using `Intl.DateTimeFormat` (`'ta-IN'` or `'en-IN'`).

### 7.3 URL Query Parameter & CLI Script
- **URL Parameter:** `/?autostart=1` (`src/App.tsx`) — Boots directly into the `dashboard` screen using `DEFAULT_INPUT`.
- **Dataset Validator CLI:** `npx tsx scripts/validate-data.ts` (invoked via `npm run validate:data`) — Exits `0` on success or `1` with stderr diagnostics on schema, duplicate, invasive, Thinai, layer, or rules errors.

---

## 8. Database Schema & Data Models

Uyir Veli stores its domain data in static JSON files (`data/plants.json`, `data/rules.json`) validated against `schemas/plant.schema.json` (Draft-07) and mirrored in `src/types/index.ts`.

### 8.1 Entity Relationship & Domain Model Diagram
```mermaid
erDiagram
    THINAI_METADATA ||--o{ PLANT_SPECIES : "thinai_suitability (M:N)"
    PLANT_SPECIES ||--|| PLANTING_METHOD : "embeds"
    PLANT_SPECIES ||--|| CARE_GUIDE : "embeds"
    USER_INPUT }o--|| THINAI_METADATA : "resolves_to"
    RECOMMENDATION_RESULT ||--|| TIER_RESULT : "outer / core / inner"
    TIER_RESULT ||--o{ PLANT_RECOMMENDATION : "contains (0..2)"
    PLANT_RECOMMENDATION }o--|| PLANT_SPECIES : "references"
    PLANT_RECOMMENDATION ||--|| PLANT_BOM : "computes"
    RECOMMENDATION_RESULT ||--o{ REGIONAL_ALERT : "triggers (0..5)"

    THINAI_METADATA {
        ThinaiId id PK
        string tamil_name
        string english_name
        SoilType_array typical_soils
        SoilType default_soil
        WaterAvailability default_water
    }

    PLANT_SPECIES {
        string plant_id PK "Pattern: BF_001..BF_999"
        string tamil_name
        string english_name
        string botanical_name "Excludes Prosopis juliflora & Lantana camara"
        string family
        ThinaiId_array thinai_suitability
        SoilType_array soil_types
        WaterRequirement water_requirement
        boolean waterlogging_tolerance
        SalinityTolerance salinity_tolerance
        FenceLayer fence_layer
        ThreatType_array protection_against
        SecondaryBenefit_array secondary_benefits
        string_array references
    }

    PLANTING_METHOD {
        string propagation_ta
        string propagation_en
        number spacing_ft
        integer rows_recommended "1..5"
        string_array best_seasons
    }

    CARE_GUIDE {
        integer maturity_months
        string pruning_frequency_ta
        string pruning_frequency_en
        string warning_ta
        string warning_en
    }

    REGIONAL_ALERT {
        string alert_id PK
        string severity "info | warning | critical"
        string title_ta
        string title_en
        string description_ta
        string description_en
    }
```

### 8.2 Dataset Breakdown & Validation Rules
#### `data/plants.json` (Observed Snapshot: 31 Records, `BF_001`–`BF_031`)
| Dimension | Observed Distribution in `data/plants.json` |
| :--- | :--- |
| **Fence Layers** | `Outer_Layer`: 12 · `Core_Layer`: 11 · `Inner_Layer`: 8 |
| **Thinai Suitability** | `Mullai`: 27 · `Paalai`: 17 · `Marutham`: 16 · `Kurinji`: 14 · `Neithal`: 12 |
| **Soil Compatibility** | `Red_Soil`: 30 · `Black_Soil`: 23 · `Gravelly`: 22 · `Alluvial_Clay`: 17 · `Sandy_Saline`: 13 |
| **Water Requirement** | `Zero_to_Low`: 19 · `Moderate`: 12 · `High`: 0 |
| **Waterlogging Tolerance** | `true`: 10 · `false`: 21 |
| **Salinity Tolerance** | `Low`: 13 · `Moderate`: 13 · `High`: 5 · `None`: 0 |

#### `schemas/plant.schema.json` & `scripts/validate-data.ts` Constraints
- Root array must contain `minItems: 25`.
- `additionalProperties: false` on root plant objects, `planting_method`, and `challenges_and_care`.
- `plant_id` must match `^BF_[0-9]{3}$` and be unique across the file.
- `botanical_name` must be unique (case-insensitive trimmed) and fail JSON Schema `not.pattern` (`[Pp]rosopis\s+[Jj]uliflora|[Ll]antana\s+[Cc]amara`) plus script-level `forbiddenInvasives` check.
- `spacing_ft > 0`, `rows_recommended` integer `1..5`, `maturity_months` integer `>= 1`.
- `scripts/validate-data.ts` verifies at least 1 species covers each of the 5 `ThinaiId` values and each of the 3 `FenceLayer` values, and confirms `data/rules.json` defines exactly 5 `thinais` keys. *(Note: `data/rules.json` itself does not have a dedicated JSON Schema file; only the key count of `rules.thinais` is checked.)*

---

## 9. Testing, CI/CD & Deployment

### 9.1 Automated Test Suite (`tests/engine/recommend.test.ts`)
Vitest runs 7 deterministic tests against the real `data/plants.json` and `data/rules.json` datasets:
1. **Invariant 1 (Waterlogging Safety):** Confirms `High_Waterlogged` returns only `waterlogging_tolerance === true`, excludes *Euphorbia antiquorum*, *Lawsonia inermis*, *Commiphora berryi*, and emits `ALERT_WATERLOGGED_BUND`.
2. **Invariant 2 (Drought Survival):** Confirms `Zero_Rainfed` returns only `Zero_to_Low` water species, excludes *Prosopis juliflora*, and emits `ALERT_INVASIVE_PROSOPIS`.
3. **Invariant 3 (Salinity Filter):** Confirms `Sandy_Saline` excludes `salinity_tolerance === 'None'` and includes `'Sandy_Saline'` in `soil_types`.
4. **Invariant 4 (Elephant Conflict Add-on):** Confirms `Elephants` injects critical `ALERT_ELEPHANT_BEE_FENCE` and surfaces elephant-deterrent outer species (*Bambusa bambos*, *Agave americana*, or *Cylindropuntia ramosissima*).
5. **Invariant 5 (Feet/Meters BOM Math):** Verifies `FEET_PER_METER = 3.28084` conversion and `Math.ceil((perimeter_ft / spacing_ft) * rows)` on `BF_001` and an end-to-end 300 m plan.
6. **Graceful Empty Tier Fallback:** Verifies `Sandy_Saline` + `High_Waterlogged` infers `'Neithal'`, marks `inner.is_empty === true` with bilingual fallback text, and populates `outer` and `core`.
7. **Unknown Thinai Inference & Determinism:** Verifies all 5 `inferThinai` branches, deep equality across repeated runs, and `ALERT_LATEX_SAFETY` injection.

**Coverage Gaps:** Zero automated tests exist for `src/ui/*`, `src/hooks/*`, `src/utils/printExport.ts`, `src/i18n/index.ts`, or `scripts/validate-data.ts`.

**Local Verification Status:** `[Needs Verification / Missing Info]` — In the inspected workspace, `node_modules/` is not installed. Running `npm run validate:data`, `npm run test`, and `npm run lint` locally failed because `tsx`, `vitest`, and type definitions (`node`, `vite/client`, `vite-plugin-pwa/client`) were not present on disk.

### 9.2 CI/CD Pipeline (`.github/workflows/ci.yml`)
Triggered on `push` and `pull_request` targeting `main` (`ubuntu-latest`, Node.js `22`, `cache: npm`):
1. `actions/checkout@v4`
2. `actions/setup-node@v4` (`node-version: 22`, `cache: npm`)
3. `npm ci`
4. `npm run validate:data`
5. `npm run test`
6. `npm run lint`
7. `npm run build`

### 9.3 Build & Deployment
- **Build Output:** `vite build` produces static assets in `dist/` (ignored in `.gitignore`) with Workbox service worker and `manifest.webmanifest`.
- **Deployment / IaC:** `[Needs Verification / Missing Info]` — No `Dockerfile`, hosting config (`vercel.json`, `netlify.toml`, `wrangler.toml`), or CD deploy job exists in `.github/workflows/`. Static hosting (GitHub Pages / Cloudflare Pages / Netlify / Cloud Run) is mentioned as `[TBD]` in `docs/system_and_technical_architecture.md`.

---

## 10. Troubleshooting & Common Pitfalls

| Issue / Pitfall | Root Cause in Codebase | Mitigation / Fix |
| :--- | :--- | :--- |
| **`npm ci` fails in CI or clean environments** | `.github/workflows/ci.yml` executes `npm ci`, which requires `package-lock.json`, but only `bun.lock` is present in the repository. | Commit a generated `package-lock.json` or update CI to use `oven-sh/setup-bun` + `bun install --frozen-lockfile`. |
| **Missing CLI tools (`tsx`, `vitest`, `TS2688`) locally** | Workspace checked out without `node_modules/`. | Run `npm install` (or `bun install`) before running `validate:data`, `test`, `lint`, or `build`. |
| **`npm run clean` fails on Windows** | `package.json` defines `"clean": "rm -rf dist server.js"`, which uses POSIX `rm`. | Run inside Git Bash/WSL or replace with cross-platform Node `fs.rmSync` script. |
| **File changes do not hot-reload in Vite** | `vite.config.ts` disables `hmr` and sets `watch: null` whenever `DISABLE_HMR === 'true'`. | Unset `DISABLE_HMR` (or set to `'false'`) during local interactive development. |
| **Dead build hook & `dev-dist/` residue** | `vite.config.ts` runs `copy-unbundled-src-assets` targeting `src/assets`, which does not exist. `devOptions.enabled: true` in `VitePWA` also generates `dev-dist/`, which is not in `.gitignore`. | Remove `copy-unbundled-src-assets` if unused and add `dev-dist/` to `.gitignore`. |
| **Tamil / Inter fonts missing on first offline launch** | Fonts are loaded from `fonts.googleapis.com` in `index.html` and cached at runtime (`CacheFirst`), not bundled locally in `public/`. | Device must visit online once before going offline, or self-host WOFF2 font files locally. |
| **No PWA install button on iOS Safari or already-installed browsers** | `usePWAInstall.ts` listens for `beforeinstallprompt` (Chromium-only); iOS falls back to a manual instruction modal (`isIOS`), and `PWAInstallButton` returns `null` when `isInstalled === true`. | Expected platform behavior—test install prompt on Chromium desktop/Android over HTTPS/localhost. |

---

## 11. Technical Audit & Recommendations

### 11.1 Architectural Strengths
- **Strict Separation of Concerns:** `src/engine/` is 100% pure TypeScript with zero UI/DOM imports, enabling fast Vitest execution and deterministic outputs.
- **High-Integrity Botanical Governance:** Dual-layer validation (`schemas/plant.schema.json` + `scripts/validate-data.ts`) enforces ID uniqueness, enum integrity, ecological coverage across all 5 Thinais and 3 layers, and invasive species bans.
- **Safety-First Agronomic Logic:** Hard exclusion guardrails (`filter.ts`) prevent catastrophic recommendations (e.g., succulents in waterlogged clay), and graceful empty-tier fallbacks (`is_empty`) turn zero-match extremes into actionable physical bund instructions.
- **Thoughtful Rural UX & Print Engineering:** Tamil-first defaults, `tabular-nums` BOM alignment, `44px+` touch targets, and native `@media print` A4 formatting avoid fragile client-side PDF font-subsetting bugs.

### 11.2 Risks & Technical Debt
1. **CI Lockfile Mismatch (High):** `.github/workflows/ci.yml` runs `npm ci` (`cache: npm`) despite `package-lock.json` being absent and `bun.lock` being present (`bun.lock` even retains `"name": "react-example"`).
2. **Dead Dependencies & Misleading Template Metadata (Medium):** `package.json` bundles/declares `@google/genai`, `express`, `@types/express`, `dotenv`, and `motion` with zero code usage; `metadata.json` claims `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`; `.env.example` advertises unused `GEMINI_API_KEY` and `APP_URL`; `clean` references non-existent `server.js`.
3. **Stale & Duplicated Documentation (Medium):** `docs/project_readme.md`, `docs/system_and_technical_architecture.md`, `docs/contributing_guide.md`, and `docs/ui_ux_and_localization_specification.md` contain pre-development `[TBD]` markers, unchecked roadmap items, and an outdated BOM formula (`Math.ceil(perimeter_ft / spacing_ft)` missing `* rows`). Additionally, `public/assets/aistudio/` ships 7 hashed duplicate markdown files inside the public static folder.
4. **Missing `LICENSE` File & Hardcoded Footer Domain (Low-Medium):** `README.md`, `src/App.tsx`, and `PrintReport.tsx` declare MIT + CC BY-SA 4.0 and `uyir-veli.org`, yet no `LICENSE` file exists in the repository root.
5. **Untested UI, Print & Validation Layers (Medium):** Only `src/engine/` has unit tests. `scripts/validate-data.ts`, `data/rules.json` schema structure, `i18n` key parity (`ta.json` vs `en.json`), and React UI flows (`WizardScreen`, `DashboardScreen`, `PrintReport`) lack automated checks.
6. **Dormant Filter Branches & Empty-State Edge Cases (Low):** `filter.ts` checks `water_requirement === 'High'` and `salinity_tolerance === 'None'`, neither of which appears in the current 31 species (`data/plants.json`). Also, `DEFAULT_INPUT` and `WizardScreen` presets are hardcoded around `835 ft`.

### 11.3 Prioritized Actionable Roadmap
| Priority | Action Item | Target Files | Outcome |
| :--- | :--- | :--- | :--- |
| **P0** | Align lockfile and CI runner: generate `package-lock.json` (or switch CI to Bun) and run full CI verification. | `.github/workflows/ci.yml`, `package-lock.json` / `bun.lock` | Reproducible CI builds without `npm ci` failures |
| **P0** | Remove unused template dependencies (`@google/genai`, `express`, `@types/express`, `dotenv`, `motion`), clean stale `.env.example` / `metadata.json`, and remove `server.js` from `clean`. | `package.json`, `.env.example`, `metadata.json` | Eliminates supply-chain bloat and developer confusion |
| **P1** | Clean up stale pre-development docs, remove duplicate `public/assets/aistudio/` files from public serving, add `dev-dist/` to `.gitignore`, and add a root `LICENSE` file. | `docs/*.md`, `public/assets/aistudio/`, `.gitignore`, `LICENSE` | Accurate repo docs and clean `dist/` static output |
| **P1** | Add automated `i18n` parity test (`ta.json` vs `en.json` keys) and a JSON Schema for `data/rules.json` validated inside `scripts/validate-data.ts`. | `tests/`, `schemas/`, `scripts/validate-data.ts` | Prevents missing translations or malformed alert/Thinai configs |
| **P2** | Add React Testing Library component tests for `WizardScreen`, `DashboardScreen`, and `?autostart=1`, plus a static hosting CD job (e.g., GitHub Pages / Cloudflare Pages). | `tests/ui/`, `.github/workflows/` | End-to-end UI regression safety and automated deployment |
| **P2** | Self-host `Noto Sans Tamil` and `Inter` WOFF2 fonts if guaranteed zero-online-first-visit offline rendering is required. | `public/fonts/`, `src/index.css`, `index.html` | Removes external Google Fonts dependency |

# Uyir Veli (உயிர் வேலிகள்) — Complete User & Developer Guide

Welcome to **Uyir Veli**! Whether you are a **farmer or agricultural field worker** designing a living fence for your land, or a **developer or botanist** looking to understand and extend the codebase, this guide walks you through everything step by step.

---

## 1. Welcome & Big Picture

### What Is Uyir Veli?
Farmers across Tamil Nadu lose crops every season to elephants, wild boars, stray goats, strong coastal winds, and soil erosion. Metal barbed wire and solar electric fences are expensive to install, require frequent repair, and give back nothing to the soil.

**Uyir Veli (உயிர் வேலிகள்)** solves this by combining **Sangam-era Tamil Ainthinai (ஐந்திணை) ecological wisdom** with modern agroforestry data. Instead of a single row of metal wire, it designs a **3-tier living bio-fence** tailored to your exact soil, water supply, wildlife threats, and boundary length—all inside a fast, **100% offline-capable web app (PWA)** with zero servers or accounts.

### Who Is This Guide For?
| Audience | What You Can Do |
| :--- | :--- |
| **End-Users (Farmers, Permaculturists, Agri-Extension Officers)** | Pick your *Thinai* (or let the app detect it from soil and water), enter your farm perimeter, inspect a 3-layer blueprint with exact sapling/cutting quantities, switch freely between Tamil and English, share a plan link, or print an ink-saving A4 Tamil/English checklist. |
| **Developers & Botanists** | Run the React + TypeScript app locally, add verified native plant species to `data/plants.json` with automated schema checks, inspect or tune the pure TypeScript recommendation engine (`src/engine/`), and run Vitest invariant tests. |

### How Everything Connects
```mermaid
flowchart LR
    Home["1. Home Screen\nPick Thinai or 'I Don't Know'"]
    Wizard["2. 2-Step Wizard\nSoil, Water, Threats, Benefits, Perimeter"]
    Engine["3. Pure TS Engine\nFilter -> Score -> 3 Tiers -> BOM -> Alerts"]
    Dash["4. Blueprint Dashboard\nDiagram, Care Cards, BOM Table, Calendar"]
    Export["5. Field Actions\nA4 Print/PDF, Copy Link, Download JSON"]

    Home --> Wizard --> Engine --> Dash --> Export
```

---

## 2. End-User Guide: How to Use Every Feature

### Feature 1: Selecting Your Thinai Landscape (or Auto-Detecting It)
- **What it does:** Pre-fills typical soil and water settings for Tamil Nadu's five ecological zones: **Kurinji** (hills), **Mullai** (red-soil woodland), **Marutham** (irrigated delta/paddy), **Neithal** (coastal/saline), and **Paalai** (arid black-soil plains).
- **How to use it:**
  1. Open the app (`தமிழ்` is the default; tap **English** in the top-right pill anytime to switch).
  2. Tap the card matching your region, **or** tap **"I Don't Know My Thinai"** (*எனக்குத் திணை தெரியாது*) if you are unsure.
- **Tip:** Choosing **"I Don't Know My Thinai"** shows a live **"Auto-detected landscape"** badge on the next screen as you change soil and water!

### Feature 2: 2-Step Land & Threat Assessment Wizard
- **What it does:** Captures the real physical conditions of your boundary so the app never recommends a plant that will rot in standing water or dry out in rainfed soil.
- **How to use it:**
  1. **Step 1 (Soil & Water):** Pick your primary soil (*Red Loamy, Black Cotton, Alluvial/Clay, Sandy/Saline, Gravelly*) and water regime (*Zero/Rainfed, Low, Moderate, High/Waterlogged*), then tap **Next Step**.
  2. **Step 2 (Threats, Benefits & Perimeter):**
     - Select **at least 1 threat** (e.g., *Elephants, Wild Boar, Cattle & Goats, Wildfire, Crop Insect Pests*).
     - Optionally pick secondary benefits (*Livestock Fodder, Timber Income, Medicinal, Bee Forage*, etc.).
     - Enter your boundary length in **Feet** or **Meters** (or tap quick presets like **1 Acre ≈ 835 ft**).
     - Tap **Generate Bio-Fence Plan**.
- **Tips & Common Mistakes:**
  - Switching between **Feet** and **Meters** automatically converts your typed number so your field size never shrinks by mistake.
  - If you forget to pick a threat or enter `0` perimeter, tapping **Generate** scrolls directly to the missing section and shows a clear red hint.

### Feature 3: 3-Tier Cross-Section, Species Cards & BOM Calculator
- **What it does:** Shows how to plant your fence from the outside boundary inward—**Tier 1 (Outer Defense)** → **Tier 2 (Core Windbreak/Timber)** → **Tier 3 (Inner Pest-Repellent/Fodder)**—plus exact counts of cuttings or saplings needed.
- **Real Example (Kurinji · Gravelly Soil · Moderate Water · Elephants & Wild Boar · Medicinal · 835 ft):**
  - **Outer Defense:** *Sisal Agave (யானைக் கற்றாழை)* → **835 Offsets / Slips** (`2 ft` spacing × `2` rows, `80%` match) and *Diamond Cholla Cactus* → **1,114 Saplings** (`1.5 ft` × `2` rows, `80%` match).
  - **Core Structural:** *Neem / Vembu (வேம்பு)* → **84 Saplings** (`10 ft` × `1` row) and *Manila Tamarind* → **140 Saplings** (`6 ft` × `1` row).
  - **Inner Functional:** *Lemongrass (எலுமிச்சைப் புல்)* → **1,114 Offsets / Slips** (`1.5 ft` × `2` rows, `94%` match) and *Nochi (நொச்சி)* → **418 Cuttings** (`2 ft` × `1` row).
  - **Critical Alert Injected:** **Bee-Fencing (தேனீ வேலி) + Trench & Agave Buffer** (`ALERT_ELEPHANT_BEE_FENCE`).
- **How to use it:**
  - Tap any zone directly inside the **Cross-Section Diagram** (or the tier summary cards below it) to jump to and highlight that layer's care cards. On narrow phones, swipe the diagram sideways to inspect all three layers.
  - Expand any **Species Card** to see propagation instructions, best Tamil planting seasons (*Aadi, Aippasi*), pruning schedule, safety warnings, and which of your threats/benefits it matched.

### Feature 4: Safety Alerts, A4 Print/PDF, Link Sharing & Offline Mode
- **What it does:** Highlights toxic sap warnings (*Euphorbia* / *Jatropha*), invasive species bans (*Prosopis juliflora*), raised-bund instructions for waterlogged fields, and lets you take your plan offline to the nursery.
- **How to use it:**
  - Tap **Download / Print Report** to open your browser's A4 monochrome print view (with nursery checkboxes `☐`).
  - Tap **Copy Link** to copy a shareable URL containing your exact inputs, or **Raw JSON** to copy/download the structured data file.
  - Your language and last entered farm details are saved automatically in your browser (`localStorage`), and the mobile step bar + phone Back button let you jump smoothly between steps even without internet.

---

## 3. Developer Guide: Setup & Running Locally

### Prerequisites
- **Node.js v22 LTS** (matching `.github/workflows/ci.yml`; v20+ works)
- **npm** (or **Bun**, as `bun.lock` is present in the repo)
- **Git**

### Zero-to-Running Setup
```bash
# 1. Clone the repository
git clone https://github.com/azhagu-swe/uyir-veli.git
cd uyir-veli

# 2. Install dependencies (--legacy-peer-deps avoids the esbuild@^0.25.0 vs vite@8.x peer warning)
npm install --legacy-peer-deps

# 3. Start the local dev server at http://localhost:3000
npm run dev

# 4. Validate botanical dataset against JSON Schema
npm run validate:data

# 5. Run engine unit tests (use --configLoader native under Vite 8.4 / Vitest 5.1)
npx vitest run --configLoader native

# 6. Run strict TypeScript check
npm run lint

# 7. Build production offline PWA into dist/
npm run build
```

### Environment Variables Explained Simply
Uyir Veli has **no backend server, no database, and no secret API keys**. You do **not** need a `.env` file to run or build the app.

| Variable | Required? | Plain-Language Purpose | Safe Example | Where Used |
| :--- | :--- | :--- | :--- | :--- |
| `DISABLE_HMR` | Optional | Set to `'true'` only if an automated tool is editing files and you want to stop Vite from hot-reloading on every save. | `DISABLE_HMR=true` | `vite.config.ts` |

### Folder Structure Tour (*Where to look when you want to change X*)
| Path | What Lives Here / When to Edit |
| :--- | :--- |
| `data/plants.json` | All 31 bio-fencing species (`BF_001`–`BF_031`). Edit to add or update plant agronomy data. |
| `data/rules.json` | Metadata for the 5 *Thinais*, 5 safety alerts, and Year-1/shade mitigations. |
| `schemas/plant.schema.json` | Strict Draft-07 JSON Schema enforcing valid fields, IDs, and invasive species bans. |
| `scripts/validate-data.ts` | CLI script run by `npm run validate:data` using AJV. |
| `src/engine/` | Pure TypeScript recommendation brain (`filter.ts`, `scorer.ts`, `calculator.ts`, `recommend.ts`). **Zero React/DOM imports allowed.** |
| `src/types/index.ts` | Canonical TypeScript interfaces shared between the dataset, engine, and UI. |
| `src/ui/screens/` | Main pages: `HomeScreen.tsx`, `WizardScreen.tsx`, `DashboardScreen.tsx`. |
| `src/ui/components/` | Reusable pieces: `Header.tsx`, `BrandLogo.tsx`, `Modal.tsx`, `CrossSectionDiagram.tsx`, `SpeciesCard.tsx`, `PrintReport.tsx`, `PWAInstallButton.tsx`, `ThinaiIcons.tsx`. |
| `src/i18n/` | Tamil (`ta.json`) and English (`en.json`) UI text dictionaries (`ta.json` defines the `Dictionary` TypeScript type). |
| `src/utils/printExport.ts` | Browser print trigger, JSON formatter, and localized date helper. |
| `tests/engine/recommend.test.ts` | Automated Vitest tests verifying all agronomic safety invariants. |

---

## 4. Deep Dive: Features — Theory + Practical Implementation

### A. Pure Agronomic Recommendation Engine (`src/engine/`)

#### Theory (How It Works Under the Hood)
Think of the recommendation engine like an experienced **agronomy filter funnel**:
1. **Safety First (Filter):** Before ranking anything pretty or profitable, `filter.ts` acts as a strict bouncer—if a field gets waterlogged, every plant with `waterlogging_tolerance: false` is thrown out immediately. If a field has zero irrigation, only `Zero_to_Low` drought-hardy plants survive.
2. **Smart Matching (Score):** Surviving plants are scored from `0` to `100` (`scorer.ts`): up to `+40` for stopping the user's selected threats, `+30` (primary) or `+24` (secondary) for matching the *Thinai*, up to `+20` for secondary benefits (or a `min(10, count × 3)` bonus when no benefits are selected), and up to `+10` for low maintenance.
3. **Layered Architecture (Partition & Math):** `recommend.ts` picks at most `2` top-scoring species per layer (`Outer_Layer`, `Core_Layer`, `Inner_Layer`), ties broken by matched threat count then `plant_id`. If extreme rules wipe out a layer, it returns `is_empty: true` with raised-bund advice instead of crashing.
4. **Why Pure TypeScript?** Keeping `src/engine/` completely free of React, `window`, or `document` means the exact same logic runs in Node/Vitest in ~30ms and offline in any browser with deterministic results.

#### Practical Walkthrough & Code Example
Look at `src/engine/recommend.ts` (`generateBioFencePlan`) and `src/engine/calculator.ts` (`calculatePlantBOM`):
- Meters convert using `FEET_PER_METER = 3.28084` (`convertPerimeterToFeet`).
- Material quantity uses `Math.ceil((perimeterFt / spacing_ft) * rows_recommended)`.

You can run the engine directly from the terminal with `tsx`:
```bash
npx tsx -e "
import plants from './data/plants.json';
import rules from './data/rules.json';
import { generateBioFencePlan } from './src/engine/recommend.ts';

const plan = generateBioFencePlan(
  {
    thinai: 'Unknown',
    soil: 'Black_Soil',
    water: 'Zero_Rainfed',
    threats: ['Cattle_Goats', 'Fire'],
    benefits: ['Medicinal'],
    perimeter: { value: 300, unit: 'meters' },
  },
  plants as any,
  rules as any
);
console.log({
  thinai: plan.resolved_thinai,
  perimeter_ft: plan.perimeter_ft,
  outer_top: plan.tiers.outer.recommendations[0]?.plant.english_name,
  outer_qty: plan.tiers.outer.recommendations[0]?.bom,
  alerts: plan.alerts.map((a) => a.alert_id),
});
"
```
This infers `'Paalai'`, converts `300 m` to `984.25 ft`, enforces `Zero_to_Low` drought survival, and returns `ALERT_INVASIVE_PROSOPIS` and `ALERT_LATEX_SAFETY`.

#### How to Customize Scoring Weights
Open `src/engine/scorer.ts` and adjust the point multipliers inside `scorePlant` (keeping the final `Math.min(100, ...)` clamp intact), then re-run `npx vitest run --configLoader native` to confirm all 7 safety invariants still pass.

---

### B. Schema-Validated Botanical Dataset (`data/plants.json` & `scripts/validate-data.ts`)

#### Theory
When farmers rely on planting advice, bad data (like a typo in `waterlogging_tolerance` or accidentally suggesting invasive *Prosopis juliflora*) causes real crop and soil damage. Instead of trusting manual edits, every change to `data/plants.json` is checked by AJV against `schemas/plant.schema.json` (Draft-07) and custom uniqueness/coverage checks in `scripts/validate-data.ts`.

#### Practical Mini-Tutorial: Adding a 32nd Plant Species
1. Open `data/plants.json` and append a new object with the next sequential ID (`"plant_id": "BF_032"`), ensuring all 16 required fields match `schemas/plant.schema.json` enums.
2. Include at least one credible reference in `"references"` (e.g., TNAU Agritech Portal or ICAR).
3. Run the validator:
   ```bash
   npm run validate:data
   ```
   Expected output: `Validation passed: 32 verified species, 0 schema errors, 0 duplicate IDs, all 5 Thinais and 3 layers covered.`

---

### C. Bilingual UI, State Persistence & Print/PWA Layer (`src/App.tsx`, `src/ui/`, `vite.config.ts`)

#### Theory
- **State & History (`src/App.tsx`):** Instead of a heavy router library, `App.tsx` manages `'home' | 'wizard' | 'dashboard'`, persists `lang` (`uyir-veli:lang`) and `userInput` (`uyir-veli:input`) in `localStorage`, and syncs screen transitions with `window.history.pushState` / `popstate` so the phone Back button works naturally.
- **Native Print vs. JS PDF (`src/ui/components/PrintReport.tsx`, `src/index.css`):** Browser PDF libraries often break complex Tamil Unicode ligatures or bloat the offline bundle. Instead, `PrintReport` stays hidden on screen (`hidden print-only`) and takes over in `@media print` with crisp black-on-white styling and a monochrome `<BrandLogo compact monochrome />`.
- **Offline PWA (`vite.config.ts`):** `VitePWA` precaches JS, CSS, HTML, SVGs, and icons, and uses `CacheFirst` runtime caching for Google Fonts (`Noto Sans Tamil` & `Inter`).

#### How to Add a New UI Text Key
1. Add the key to `src/i18n/ta.json` (this file defines the TypeScript `Dictionary` shape in `src/i18n/index.ts`).
2. Add the matching English translation to `src/i18n/en.json`.
3. Verify parity with `npm run lint` (`tsc --noEmit` immediately flags any missing key in `en.json`).

---

## 5. Troubleshooting & FAQ

| Problem | Why It Happens | Exact Fix |
| :--- | :--- | :--- |
| **`npm install` fails with `ERESOLVE` (`esbuild@^0.25.0` vs `vite@8.x`)** | `package.json` pins `esbuild@^0.25.0` while Vite 8 lists `peerOptional esbuild@^0.27.0 \|\| ^0.28.0`. | Run `npm install --legacy-peer-deps`. |
| **`npm run test` crashes with `TypeError: Cannot read properties of undefined (reading 'config')`** | Vitest `5.1.2` + Vite `8.4.2` default runner config loader hits an internal config mismatch. | Run `npx vitest run --configLoader native`. |
| **`npm run clean` fails on Windows (`'rm' is not recognized`)** | `package.json` uses POSIX `rm -rf dist server.js`. | Run in Git Bash, or in PowerShell run `Remove-Item -Recurse -Force dist -ErrorAction SilentlyContinue`. |
| **Browser stops hot-reloading code changes** | `DISABLE_HMR=true` is set in your terminal environment (`vite.config.ts` disables HMR & file watching). | Unset `DISABLE_HMR` (or set it to `false`) and restart `npm run dev`. |
| **Tamil font looks different offline on a brand-new phone** | Google Fonts (`Noto Sans Tamil`) are cached at runtime on the first online load. | Open the app once while online so the service worker caches the fonts before going into the field. |
| **Want to jump straight to the Dashboard during dev/QA?** | Typing wizard inputs repeatedly slows down UI testing. | Open `http://localhost:3000/?autostart=1` to boot straight into the Dashboard with sample Kurinji inputs. |

# Architecture & Data Flow

## End-to-End Flow
```text
URL Boot (?autostart=1 | ?thinai=... | localStorage)
  -> src/main.tsx (registerSW immediate) -> src/App.tsx
  -> HomeScreen (5 Thinai cards | 'Unknown')
  -> WizardScreen (Step 1: Soil, Water, live inferThinai | Step 2: Threats>=1, Benefits, Perimeter>0)
  -> src/engine/recommend.ts:generateBioFencePlan(input, CANONICAL_PLANTS, CANONICAL_RULES)
     1. inferThinai(soil, water) [if thinai==='Unknown']
     2. calculator.ts:convertPerimeterToFeet(value, unit) [3.28084 ft/m]
     3. filter.ts:filterSurvivingPlants(plants, {soil, water})
     4. scorer.ts:scorePlant(plant, resolvedThinai, threats, benefits) -> sort(score desc, matched_threats desc, plant_id asc)
     5. Partition top 2/layer (Outer_Layer, Core_Layer, Inner_Layer) + calculator.ts:calculatePlantBOM
     6. Inject RegionalAlerts (Elephants, Paalai/Mullai/Zero_Rainfed, Euphorbia/Jatropha latex, High_Waterlogged, Sandy_Saline/Neithal)
  -> DashboardScreen (Alerts, interactive CrossSectionDiagram, SpeciesCard, BOM table, Calendar, JSON Modal)
  -> PrintReport (.hidden.print-only A4 layout) -> window.print()
```

## Key Abstractions & Entrypoints
- `src/App.tsx:App` -> Owns `lang`, `screen` (`home`|`wizard`|`dashboard`), `wizardStep` (`1`|`2`), `userInput`, `plan`; imports `data/plants.json` & `data/rules.json` statically.
- `src/engine/recommend.ts:generateBioFencePlan(input, plants, rules) -> RecommendationResult` -> Pure orchestrator; sets `TierResult.is_empty=true` + bund-prep fallback if a tier has 0 survivors.
- `src/engine/recommend.ts:inferThinai(soil, water) -> ThinaiId` -> Priority chain: `Sandy_Saline->Neithal`, `Zero_Rainfed+(Black_Soil|Gravelly)->Paalai`, `Alluvial_Clay+(High_Waterlogged|Moderate)->Marutham`, `Gravelly+(Moderate|High_Waterlogged)->Kurinji`, soil fallbacks, default `Mullai`.
- `src/engine/filter.ts:passesAgronomicFilters(plant, input) -> boolean` -> 5 hard survival gates (waterlogging, zero-rainfed, low-water, salinity, soil inclusion).
- `src/engine/scorer.ts:scorePlant(plant, resolvedThinai, threats, benefits) -> ScoredPlant` -> Deterministic `0..100` score: threats (`0..40`) + Thinai (`30|24|0`) + benefits (`0..20`, fallback `min(10, count*3)`) + maintenance (`10|6|4|0`).
- `src/engine/calculator.ts:calculatePlantBOM(plant, perimeterFt) -> PlantBOM` -> `Math.ceil((perimeterFt / spacing_ft) * rows_recommended)` + `inferUnitLabels`.
- `src/ui/components/BrandLogo.tsx:BrandLogo` -> Inline SVG (`useId()`-scoped `<defs>`); supports `compact` (navbar/print) and `monochrome` (A4 ink-saving).
- `src/ui/components/Modal.tsx:Modal` -> Accessible dialog (`Escape`, backdrop click, body scroll lock, focus restore).
- `src/ui/components/CrossSectionDiagram.tsx:CrossSectionDiagram` -> Interactive SVG transect (`role="button"`, `tabIndex={0}` on tier `<g>` zones) + tier selector cards.
- `src/ui/components/SpeciesCard.tsx:SpeciesCard` -> Collapsible card surfacing `matched_threats`, `matched_benefits`, propagation, pruning, warnings, references.
- `src/ui/components/PrintReport.tsx:PrintReport` -> Monochrome A4 print checklist rendered only in `@media print`.

## State, Persistence & Offline Model
- **Auth / Roles:** None (zero accounts, zero network APIs, zero backend).
- **Local Persistence:** `src/App.tsx` stores `uyir-veli:lang` and `uyir-veli:input` in `window.localStorage` (`try/catch` guarded).
- **History Routing:** `src/App.tsx:navigateWithHistory` calls `window.history.pushState({screen}, '')`; `popstate` listener restores `home`/`wizard`/`dashboard` (guards `dashboard` via `hasPlanRef`).
- **PWA Caching (`vite.config.ts`):** `VitePWA` (`registerType: 'autoUpdate'`, `devOptions.enabled: true`) precaches `**/*.{js,css,html,ico,png,svg,json,woff,woff2}` + icons, and runtime-caches `fonts.googleapis.com` / `fonts.gstatic.com` (`CacheFirst`, 365d).

# Development Setup & Contribution Workflow: உயிர் வேலிகள் (Uyir Veli)

This document defines the exact local development setup, automated validation scripts, testing invariants, and pull request workflow for **Uyir Veli**.

---

## 1. Prerequisites

- **Node.js:** v20+ (v22 LTS recommended, matching `.github/workflows/ci.yml`)
- **npm:** v10+

---

## 2. Local Setup & npm Scripts

```bash
# Install all project dependencies
npm install

# Start Vite dev server (http://localhost:3000) with PWA dev service worker enabled
npm run dev

# Validate data/plants.json against schemas/plant.schema.json and check for duplicate IDs/invasives
npm run validate:data

# Run pure TypeScript recommendation engine unit tests via Vitest
npm run test

# Run strict TypeScript type-checking (tsc --noEmit)
npm run lint

# Build production static PWA bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

---

## 3. Architectural Separation Rules

1. **Zero UI Dependencies in `src/engine/`:**
   - Modules under `src/engine/` (`filter.ts`, `scorer.ts`, `calculator.ts`, `recommend.ts`) must never import `react`, `window`, `document`, or browser globals.
   - All functions must remain pure and deterministic so identical `UserInput` + `PlantSpecies[]` + `RulesConfig` always produce deep-equal `RecommendationResult` output.
2. **Strict TypeScript (`"strict": true`):**
   - Shared interfaces live in `src/types/index.ts` and mirror `schemas/plant.schema.json`.
3. **Dataset Governance (`data/plants.json`):**
   - Every species must include credible references (TNAU Agritech Portal, ICAR, FCRI, MSSRF, or peer-reviewed ethnobotany).
   - Ecologically destructive invasives (*Prosopis juliflora*, *Lantana camara*) are rejected both by `schemas/plant.schema.json` and `scripts/validate-data.ts`.

---

## 4. Mandatory Automated Test Invariants (`tests/engine/recommend.test.ts`)

Every PR touching `data/` or `src/engine/` must keep all 5 core agronomic invariants green:

1. **Waterlogging Safety:** When `water === "High_Waterlogged"`, zero species with `waterlogging_tolerance === false` may be recommended.
2. **Drought Survival:** When `water === "Zero_Rainfed"`, only species with `water_requirement === "Zero_to_Low"` may be recommended.
3. **Salinity Filter:** When `soil === "Sandy_Saline"`, zero species with `salinity_tolerance === "None"` may be recommended.
4. **Elephant Conflict Add-On:** When `threats` includes `"Elephants"`, the critical **Bee-Fencing (தேனீ வேலி)** + trench/agave alert (`ALERT_ELEPHANT_BEE_FENCE`) must be injected.
5. **Perimeter BOM Math:** Meters convert accurately using `1 meter = 3.28084 feet` and material counts strictly follow `Math.ceil((perimeter_ft / spacing_ft) * rows)`.
6. **Zero-Match Tier Resilience:** Extreme constraint combinations (e.g., `Sandy_Saline` + `High_Waterlogged`) must set `TierResult.is_empty = true` and return actionable bilingual bund-preparation guidance instead of crashing.

---

## 5. Pre-PR Verification Checklist

Before submitting a Pull Request, run the complete CI verification pipeline locally:

```bash
npm run validate:data && npm run test && npm run lint && npm run build
```

All four stages must exit with status code `0` before merging.

# AGENTS.md — Uyir Veli (`உயிர் வேலிகள்`)

Zero-backend, offline-first, Tamil-first (`ta`|`en`) PWA for Ainthinai bio-fencing design & Bill of Materials (BOM) calculation.
Stack: `React ^19.0.1` · `Vite ^8.3.0` · `TypeScript ^7.0.2` (`strict`) · `Tailwind CSS ^4.3.3` · `vite-plugin-pwa ^2.0.0` · `Vitest ^5.1.2` · `AJV ^8.20.0`.

## Command Matrix
| Action | Command | Notes |
| :--- | :--- | :--- |
| Install | `npm install --legacy-peer-deps` | `esbuild@^0.25.0` vs `vite@^8.3.0` peer conflict; `bun.lock` exists |
| Dev Server | `npm run dev` | `http://0.0.0.0:3000` with PWA dev SW enabled |
| Validate Data | `npm run validate:data` | `tsx scripts/validate-data.ts` (AJV + uniqueness + coverage) |
| Unit Tests | `npx vitest run --configLoader native` | `npm run test` fails under Vite 8.4 runner loader |
| Typecheck | `npm run lint` | `tsc --noEmit` (`strict: true`, `noEmit: true`) |
| Build | `npm run build` | Static bundle + Workbox SW in `dist/` |
| Preview | `npm run preview` | Serves `dist/` locally |
| Clean | `npm run clean` | POSIX `rm -rf dist server.js` (fails on native Windows shell) |

## Repo Map
- `src/engine/` -> Pure TS recommendation engine (`filter.ts`, `scorer.ts`, `calculator.ts`, `recommend.ts`)
- `src/types/index.ts` -> Canonical TS domain & engine contracts
- `src/App.tsx` -> Root state, `localStorage` persistence, URL boot, `popstate` history routing
- `src/ui/screens/` -> `HomeScreen.tsx`, `WizardScreen.tsx`, `DashboardScreen.tsx`
- `src/ui/components/` -> `Header.tsx`, `SettingsModal.tsx`, `BrandLogo.tsx`, `Modal.tsx`, `CrossSectionDiagram.tsx`, `SpeciesCard.tsx`, `PrintReport.tsx`, `PWAInstallButton.tsx`, `ThinaiIcons.tsx`
- `src/hooks/` -> `useOnlineStatus.ts`, `usePWAInstall.ts`
- `src/i18n/` -> `en.json` (canonical fallback base), `ta.json`, `index.ts`, `I18nContext.tsx`
- `src/utils/printExport.ts` -> `window.print()`, JSON export, localized date
- `src/index.css` -> Tailwind v4 `@theme` semantic tokens, `.tactile-press`, `@media print`
- `data/` -> `plants.json` (31 species, `BF_001`–`BF_031`), `rules.json` (5 Thinais, 5 alerts, mitigations)
- `schemas/plant.schema.json` -> Draft-07 JSON Schema enforced by `scripts/validate-data.ts`
- `tests/` -> `engine/recommend.test.ts` (7 invariant tests), `i18n/i18n.test.ts` (4 i18n parity/fallback tests)

## Strict Invariants & Conventions
- **Pure Engine:** `src/engine/*` must NEVER import React, DOM, `window`, or `document`; keep all outputs deterministic.
- **Agronomic Guardrails:** `High_Waterlogged` rejects `waterlogging_tolerance===false`; `Zero_Rainfed` allows only `water_requirement==='Zero_to_Low'`; `Sandy_Saline` checks `salinity_tolerance!=='None'`; *Prosopis juliflora* & *Lantana camara* are schema-banned.
- **Design Tokens & Primitives:** Use `@theme` classes (`bg-brand`, `text-earth`, `text-turmeric`, `bg-surface`) from `src/index.css`; wrap dialogs in `src/ui/components/Modal.tsx`; keep `src/ui/components/BrandLogo.tsx` gradient IDs `useId()`-scoped.
- **i18n Parity:** `src/i18n/index.ts:Dictionary` derives from `en.json` with `mergeWithFallback`; add every new key to both `en.json` and `ta.json` (`tests/i18n/i18n.test.ts` enforces parity).
- **Unused Template Deps:** `@google/genai`, `express`, `dotenv`, `motion` in `package.json` are unused in `src/`; do not wire backend/AI calls unless explicitly asked.
- **Pre-PR Gate:** Run `npm run validate:data`, `npx vitest run --configLoader native`, `npm run lint`, and `npm run build`.

## Context Routing
| Task / Domain | Read |
| :--- | :--- |
| App flow, engine pipeline, UI state, history, PWA caching | `docs/ai/architecture-and-flow.md` |
| JSON schemas, TS interfaces, engine/hook/URL/CLI contracts | `docs/ai/api-and-schemas.md` |
| Env vars, cross-file couplings, Windows/CI/Vite/Vitest gotchas | `docs/ai/gotchas-and-env.md` |

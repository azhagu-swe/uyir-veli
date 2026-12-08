# Pitfalls, Couplings & Environment Contract

## Environment Variables
| VAR | Required | Purpose | Source |
| :--- | :--- | :--- | :--- |
| `DISABLE_HMR` | Optional | When `'true'`, disables Vite HMR & sets `server.watch = null` | `vite.config.ts:120,122` |

## Cross-File Couplings & Ripple Effects
- **Enum Sync:** Adding/renaming `ThinaiId`, `SoilType`, `WaterRequirement`, `WaterAvailability`, `SalinityTolerance`, `FenceLayer`, `ThreatType`, or `SecondaryBenefit` in `src/types/index.ts` requires updating: `schemas/plant.schema.json`, `data/plants.json` / `data/rules.json`, `WizardScreen.tsx` option arrays (`SOIL_OPTIONS`, `WATER_OPTIONS`, `THREAT_OPTIONS`, `BENEFIT_OPTIONS`), `src/App.tsx` (`VALID_*` sets), and `src/i18n/{ta,en}.json`.
- **i18n Type Authority:** `src/i18n/index.ts` defines `Dictionary = typeof ta`. Adding a key to `ta.json` breaks `tsc --noEmit` until `en.json` matches; adding only to `en.json` fails strict lookups.
- **BrandLogo SVG Gradient Collisions:** `src/ui/components/BrandLogo.tsx` renders inline `<svg>` in `Header`, `HomeScreen`, and `PrintReport` simultaneously. Keep `useId()` prefixes on all `<defs>` IDs; moving to `<img src="/icon.svg">` breaks Google Fonts (`Noto Sans Tamil`, `Inter`) inside SVG `<text>`.
- **Unit Toggle Math:** `WizardScreen.tsx:handleUnitChange` converts `value.perimeter.value` using `FEET_PER_METER` (`src/engine/calculator.ts`). Keep `perimeterText` synced with `value.perimeter.value` (`useEffect`) to avoid `feet` <-> `meters` scale corruption.
- **Validation & `disabled` Buttons:** `WizardScreen.tsx` avoids `disabled={!canSubmit}` on the Generate button (`aria-disabled` instead) so clicking triggers `touchedSubmit` and scrolls to incomplete fields.

## Known Build, Test & Runtime Traps
- **`npm install` `ERESOLVE`:** `package.json` pins `esbuild@^0.25.0` while `vite@8.4.2` declares `peerOptional esbuild@^0.27.0 || ^0.28.0`. Use `npm install --legacy-peer-deps` unless `esbuild` is bumped.
- **CI Lockfile Mismatch:** `.github/workflows/ci.yml` runs `npm ci`, which requires `package-lock.json`, whereas only `bun.lock` is checked into the repo.
- **`vitest` Vite 8 Config Loader Failure:** Running bare `npm run test` (`vitest run`) fails at startup with `TypeError: Cannot read properties of undefined (reading 'config')` under Vite `8.4.2` + Vitest `5.1.2`. Run `npx vitest run --configLoader native` instead.
- **Windows `clean` Script:** `package.json:scripts.clean` uses `rm -rf dist server.js` (fails in Windows `cmd`/PowerShell).
- **Dead Vite Asset Hook:** `vite.config.ts:copy-unbundled-src-assets` copies `src/assets` (which does not exist). `VitePWA` `devOptions.enabled: true` writes `dev-dist/` (gitignored).
- **Dormant Filter Branches:** `src/engine/filter.ts` checks `water_requirement==='High'` and `salinity_tolerance==='None'`, both currently absent (`0` species) in `data/plants.json`.
- **Offline Fonts:** `index.html` loads `Noto Sans Tamil` & `Inter` from `fonts.googleapis.com`; requires one online visit for Workbox `CacheFirst` population before true offline font rendering.

# Data Models & Public Interfaces

> No HTTP/REST server or database exists in this repository (despite unused `express` in `package.json`). All interfaces are synchronous TypeScript modules, URL query parameters, static JSON schemas, and a CLI validator.

## Data Models (`data/`, `schemas/`, `src/types/index.ts`)
| Entity | Key Fields & Constraints | Relations / Source |
| :--- | :--- | :--- |
| `PlantSpecies` | `plant_id` (`^BF_[0-9]{3}$`, unique), `tamil_name`, `english_name`, `botanical_name` (unique, excludes `Prosopis juliflora`/`Lantana camara`), `family`, `thinai_suitability` (`ThinaiId[]`), `soil_types` (`SoilType[]`), `water_requirement`, `waterlogging_tolerance` (`boolean`), `salinity_tolerance`, `fence_layer`, `protection_against` (`ThreatType[]`), `secondary_benefits` (`SecondaryBenefit[]`), `references` (`string[]`) | `data/plants.json` (31 rows: `BF_001`–`BF_031`; `Outer_Layer`: 12, `Core_Layer`: 11, `Inner_Layer`: 8); validated by `schemas/plant.schema.json` (`Draft-07`, `minItems: 25`, `additionalProperties: false`) |
| `PlantingMethod` | `propagation_ta`, `propagation_en`, `spacing_ft` (`>0`), `rows_recommended` (`1..5`), `best_seasons` (`string[]`) | Embedded in `PlantSpecies` |
| `CareGuide` | `maturity_months` (`>=1`), `pruning_frequency_ta`, `pruning_frequency_en`, `warning_ta`, `warning_en` | Embedded in `PlantSpecies` |
| `RulesConfig` | `thinais` (`Record<ThinaiId, ThinaiMetadata>`), `alerts` (`invasive_prosopis`, `elephant_bee_fencing`, `latex_eye_safety`, `waterlogged_bund_prep`, `saline_soil_enrichment`), `general_mitigations` (`year_one_protection_*`, `shade_management_*`) | `data/rules.json` (only `Object.keys(rules.thinais).length === 5` validated in script) |
| `UserInput` | `thinai` (`ThinaiId \| 'Unknown'`), `soil` (`SoilType`), `water` (`WaterAvailability`), `threats` (`ThreatType[]`, UI requires `>=1`), `benefits` (`SecondaryBenefit[]`), `perimeter` (`{value > 0, unit: 'feet' \| 'meters'}`) | `src/types/index.ts:UserInput`; persisted in `localStorage` (`uyir-veli:input`) |
| `RecommendationResult` | `resolved_thinai`, `was_thinai_inferred`, `perimeter_ft`, `tiers` (`outer`, `core`, `inner`: `TierResult`), `alerts` (`RegionalAlert[]`), `general_mitigations` | Returned by `generateBioFencePlan`; `TierResult` holds `0..2` `PlantRecommendation` (`plant`, `score`, `matched_threats`, `matched_benefits`, `bom: PlantBOM`) |

**Canonical Enums (`src/types/index.ts`):**
- `ThinaiId`: `Kurinji` | `Mullai` | `Marutham` | `Neithal` | `Paalai`
- `SoilType`: `Red_Soil` | `Black_Soil` | `Alluvial_Clay` | `Sandy_Saline` | `Gravelly`
- `WaterRequirement`: `Zero_to_Low` | `Moderate` | `High` *(0 plants currently use `High`)*
- `WaterAvailability`: `Zero_Rainfed` | `Low` | `Moderate` | `High_Waterlogged`
- `SalinityTolerance`: `None` | `Low` | `Moderate` | `High` *(0 plants currently use `None`)*
- `FenceLayer`: `Outer_Layer` | `Core_Layer` | `Inner_Layer`
- `ThreatType`: `Elephants` | `Wild_Boar` | `Cattle_Goats` | `Small_Animals_Birds` | `Wind_Erosion` | `Fire` | `Insect_Pests` | `Trespassers`
- `SecondaryBenefit`: `Fodder` | `Timber_Income` | `Fruit_Edible` | `Green_Manure` | `Medicinal` | `Bee_Forage` | `Fuelwood` | `Zero_Maintenance`

## Public Interfaces
| Surface | Signature / Route | Input -> Output | Handler |
| :--- | :--- | :--- | :--- |
| Engine API | `generateBioFencePlan(input, plants, rules)` | `(UserInput, PlantSpecies[], RulesConfig) -> RecommendationResult` | `src/engine/recommend.ts` |
| Thinai Inference | `inferThinai(soil, water)` | `(SoilType, WaterAvailability) -> ThinaiId` | `src/engine/recommend.ts` |
| Survival Filter | `filterSurvivingPlants(plants, input)` / `passesAgronomicFilters` | `(PlantSpecies[], {soil, water}) -> PlantSpecies[] \| boolean` | `src/engine/filter.ts` |
| Scorer | `scorePlant(plant, resolvedThinai, threats, benefits)` | `-> {plant, score, matched_threats, matched_benefits}` | `src/engine/scorer.ts` |
| BOM Math | `calculatePlantBOM(plant, perimeterFt)` / `convertPerimeterToFeet` / `inferUnitLabels` | `-> PlantBOM \| number \| {unit_label_ta, unit_label_en}` | `src/engine/calculator.ts` |
| React Hooks | `useOnlineStatus()` / `usePWAInstall()` | `-> boolean` / `{isInstallable, isInstalled, isIOS, swReady, install}` | `src/hooks/use*.ts` |
| Export / Print | `triggerPrintBlueprint()` / `formatPlanAsJson(input, result)` / `formatReportDate(lang)` | `-> void` / JSON string (`schema_version: '1.0'`) / date string | `src/utils/printExport.ts` |
| i18n | `getDictionary(lang)` | `'ta' \| 'en' -> Dictionary` (`typeof ta`) | `src/i18n/index.ts` |
| URL Autostart | `/?autostart=1` | Boots directly to `dashboard` with `DEFAULT_INPUT` | `src/App.tsx` |
| URL Share Plan | `/?thinai=...&soil=...&water=...&threats=a,b&benefits=c&p=835&u=feet` | Validates enums & boots to `dashboard` | `src/App.tsx:parseSharedInputFromUrl` |
| CLI Validator | `npx tsx scripts/validate-data.ts` | Validates `plants.json`, `rules.json`, IDs, invasives, Thinai/Layer coverage; exits `0\|1` | `scripts/validate-data.ts` |

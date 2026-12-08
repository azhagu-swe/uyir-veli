# Uyir Veli (உயிர் வேலிகள்) — User & Developer Guide (Tanglish)

Vanakkam! Indha guide-la **Uyir Veli (உயிர் வேலிகள்)** app epdi work aagudhu, end-users (farmers & field officers) adha epdi use pannanum, aprom developers adha local-la run panni extend panradhu epdi-nu romba simple-aa paarkalam.

---

## 1. Welcome & Big Picture

### Indha project enna pannudhu?
Tamil Nadu farmers-ku yosichu paarunga—yaanai, kaattu panni, aadu-maadu, puyal kaathu, soil erosion-nu ovvoru season-layum crop loss aagudhu. Kambi veli (barbed wire) alladhu solar electric fence poda romba selavu aagum; adhu mannukku oru nalladhum seyyadhu.

Idhukku solution-aa dhaan **Uyir Veli** create pannirukkom. Namma Sangam kaala **Ainthinai (ஐந்திணை)** farming wisdom-ayum modern agroforestry science-ayum serthu, unga land-oda **mannu (soil), thanni (water), animal threats, and boundary length**-kku etha maari oru **3-Tier Living Bio-Fence Blueprint** design panni tharum. Idhu 100% **offline-first PWA**—oru server-um kedaiyadhu, login-um kedaiyadhu!

### Yaarukku ellam indha guide use aagum?
| User Type | Enna Panna Mudiyum? |
| :--- | :--- |
| **End-Users (Farmers, Organic Growers, Agri Officers)** | Ungaloda *Thinai* select pannalam (illai-na soil/water kudutha app-eh auto-detect pannum), perimeter-kku exact-aa ethana sapling/cutting venum-nu calculate pannalam, Tamil/English-la switch pannalam, link share pannalam, aprom A4 paper-la ink-saving Tamil checklist print edukkalam. |
| **Developers & Botanists** | React + TypeScript app-ah local-la run pannalam, `data/plants.json`-la puthu verified Tamil Nadu plants add pannalam, `src/engine/` recommendation rules tune pannalam, and Vitest automated tests run panni check pannalam. |

### Overall Flow Eppadi Connect Aagudhu?
```mermaid
flowchart LR
    Home["1. Home Screen\nThinai Select pannunga (illai 'Unknown')"]
    Wizard["2. 2-Step Wizard\nSoil, Water, Threats, Benefits, Perimeter"]
    Engine["3. Pure TS Engine\nFilter -> Score -> 3 Tiers -> BOM -> Alerts"]
    Dash["4. Blueprint Dashboard\nDiagram, Care Cards, BOM Table, Calendar"]
    Export["5. Field Actions\nA4 Print/PDF, Copy Link, Download JSON"]

    Home --> Wizard --> Engine --> Dash --> Export
```

---

## 2. End-User Guide: Ovvoru Feature-um Use Panradhu Epdi?

### Feature 1: Thinai Selection (illai Auto-Detect)
- **Idhu enna pannudhu:** Tamil Nadu-la ulla 5 landscape-kku (Kurinji, Mullai, Marutham, Neithal, Paalai) default soil & water cues pre-fill pannum.
- **Epdi use panradhu:**
  1. App open panna default-aa **தமிழ்** screen varum; top-right button-la **English** click panni eppo venumnaalum mathikkalam.
  2. Unga area-kku match aagura Thinai card click pannunga. Theriyala-na **"எனக்குத் திணை தெரியாது" (I Don't Know My Thinai)** card click pannunga.
- **Tip:** "Unknown" click panni next page-ku pona, neenga Soil & Water matha matha mela **"கண்டறியப்பட்ட திணை / Auto-detected landscape"** pill live-aa update aagum!

### Feature 2: 2-Step Land & Threat Wizard
- **Idhu enna pannudhu:** Unga boundary-la enna mannu irukku, thanni epdi irukku-nu vangittu, waterlogged land-la kalli azhugi pogama irukka safe plants mattum filter pannum.
- **Epdi use panradhu:**
  1. **Step 1 (Soil & Water):** 5 soil options-la onnu (*Red Soil, Black Soil, Alluvial/Clay, Sandy/Saline, Gravelly*) aprom 4 water levels-la onnu (*Zero/Rainfed, Low, Moderate, High/Waterlogged*) select pannitu **Next Step** click pannunga.
  2. **Step 2 (Threats, Benefits & Perimeter):**
     - Minimum **1 threat** select pannunga (e.g., *Elephants, Wild Boar, Cattle & Goats, Wildfire, Insect Pests*).
     - Venumna extra benefits select pannalam (*Fodder, Timber Income, Medicinal, Bee Forage*, etc.).
     - Boundary length **Feet** alladhu **Meters**-la type pannunga (illai-na **1 Acre ≈ 835 ft** preset tap pannunga).
     - **Generate Bio-Fence Plan** button click pannunga.
- **Tips & Common Mistakes:**
  - **Feet ↔ Meters** toggle panna unga typed number automatic-aa convert aagum, so alavu thappaga kuraivaagadhu.
  - Threat select pannama alladhu `0` perimeter vachittu Generate click panna, missing field-ku page automatic-aa scroll aagi red message kaattum.

### Feature 3: 3-Tier Diagram, Species Cards & BOM Calculator
- **Idhu enna pannudhu:** Veli-ya 3 layer-aa arrange panni kaattum—**Outer Defense** (முள் அரண்) → **Core Structural** (காற்றுத் தடுப்பான் மரம்) → **Inner Functional** (பூச்சி விரட்டி / தீவனம்)—plus exact-aa ethana kuchi/kandru vaanganum-nu kanakku podum.
- **Real Example (Kurinji · Gravelly Soil · Moderate Water · Elephants & Wild Boar · Medicinal · 835 ft):**
  - **Outer Layer:** *Sisal Agave (யானைக் கற்றாழை)* → **835 Offsets / Slips** (`2 ft` × `2 rows`, `80%` match) & *Diamond Cholla Cactus* → **1,114 Saplings** (`1.5 ft` × `2 rows`, `80%` match).
  - **Core Layer:** *Neem / Vembu (வேம்பு)* → **84 Saplings** (`10 ft` × `1 row`) & *Manila Tamarind (கொடுக்காப்புளி)* → **140 Saplings** (`6 ft` × `1 row`).
  - **Inner Layer:** *Lemongrass (எலுமிச்சைப் புல்)* → **1,114 Offsets / Slips** (`1.5 ft` × `2 rows`, `94%` match) & *Nochi (நொச்சி)* → **418 Cuttings** (`2 ft` × `1 row`).
  - **Critical Alert:** **Bee-Fencing (தேனீ வேலி) + Trench & Agave Buffer** (`ALERT_ELEPHANT_BEE_FENCE`) automatic-aa kaattum!
- **Epdi use panradhu:**
  - **Cross-Section Diagram** ulla irukkura tree/shrub zones mela direct-aa tap pannalam (phone-la sideways swipe panni 3 layers-um paarkalam).
  - **Species Card** open panna propagation method, best Tamil months (*Aadi, Aippasi*), pruning details, warning, aprom andha plant endha threat/benefit-kku match aachu-nu chips kaattum.

### Feature 4: Safety Alerts, A4 Print, Link Share & Offline Mode
- **Idhu enna pannudhu:** *Euphorbia*/*Jatropha* paal kannula patta aabathu-nu warning, *Prosopis juliflora* (சீமைக் கருவேலம்) ban warning, aprom nursery checklist A4 printout ellam tharum.
- **Epdi use panradhu:**
  - **Download / Print Report** click panna ink-saving black-and-white A4 sheet (`☐` checkbox oda) open aagum.
  - **Copy Link** click panni WhatsApp-la share pannalam, illai **Raw JSON** modal-la `.json` file download pannalam.
  - Neenga select panna language & inputs automatic-aa `localStorage`-la save aagum; phone-la Back button press panna app close aagama previous step-kku pogum.

---

## 3. Developer Guide: Setup & Local-la Run Panradhu

### Prerequisites
- **Node.js v22 LTS** (`.github/workflows/ci.yml`-la idhu dhaan use aagudhu; v20+ work aagum)
- **npm** (alladhu **Bun**, repo-la `bun.lock` irukku)
- **Git**

### Step-by-Step Local Setup
```bash
# 1. Repo clone pannunga
git clone https://github.com/azhagu-swe/uyir-veli.git
cd uyir-veli

# 2. Dependencies install pannunga (esbuild@^0.25.0 vs vite@8.x peer conflict avoid panna --legacy-peer-deps podunga)
npm install --legacy-peer-deps

# 3. Local dev server start pannunga (http://localhost:3000)
npm run dev

# 4. Plants JSON dataset schema check pannunga
npm run validate:data

# 5. Pure TS engine unit tests run pannunga (Vite 8.4 / Vitest 5.1-la --configLoader native use pannunga)
npx vitest run --configLoader native

# 6. Strict TypeScript check
npm run lint

# 7. Production offline PWA bundle build pannunga (dist/)
npm run build
```

### Environment Variables Explained Simply
Indha project-la **backend server, database, alladhu secret API keys edhuvum illa**. Run panna `.env` file-eh thevai illa!

| Variable | Required? | Simple Explanation | Safe Example | Where Used |
| :--- | :--- | :--- | :--- | :--- |
| `DISABLE_HMR` | Optional | Automated tool files edit panrapo Vite auto-refresh aagakoodadhu-na idha `'true'` set pannalam. Normal coding-kku thevai illa. | `DISABLE_HMR=true` | `vite.config.ts` |

### Folder Structure Tour (*Edha matha endha folder paakanum?*)
| Folder / File | Enna Irulku / Eppo Edit Pannanum |
| :--- | :--- |
| `data/plants.json` | 31 verified plant species (`BF_001`–`BF_031`). Puthu plant add panna inga edit pannunga. |
| `data/rules.json` | 5 *Thinai* info, 5 alerts, aprom general mitigations. |
| `schemas/plant.schema.json` | Strict Draft-07 JSON Schema—data rules & invasive ban check. |
| `scripts/validate-data.ts` | `npm run validate:data` run aagura AJV validator script. |
| `src/engine/` | Pure TypeScript logic (`filter.ts`, `scorer.ts`, `calculator.ts`, `recommend.ts`). Inga React/DOM imports **koodadhu**. |
| `src/types/index.ts` | Dataset, engine, UI ellathukkum common TypeScript interfaces. |
| `src/ui/screens/` | 3 main screens (`HomeScreen.tsx`, `WizardScreen.tsx`, `DashboardScreen.tsx`). |
| `src/ui/components/` | `Header.tsx`, `BrandLogo.tsx`, `Modal.tsx`, `CrossSectionDiagram.tsx`, `SpeciesCard.tsx`, `PrintReport.tsx`, `PWAInstallButton.tsx`, `ThinaiIcons.tsx`. |
| `src/i18n/` | `ta.json` & `en.json` UI translations (`ta.json` dhaan `Dictionary` type-kku base). |
| `tests/engine/recommend.test.ts` | Vitest suite—7 agronomic safety invariants test pannudhu. |

---

## 4. Deep Dive: Features — Theory + Practical Implementation

### A. Pure Recommendation Engine (`src/engine/`)

#### Theory (Ulla Epdi Work Aagudhu?)
Idha oru **3-stage filter funnel** maari yosichu paarunga:
1. **Hard Survival Filter (`filter.ts`):** First-eh safety check. Waterlogged land-na `waterlogging_tolerance: false` plants ellam out. Rainfed land-na `Zero_to_Low` plants mattum dhaan ulla varum. Idhula compromise-eh illa.
2. **Weighted Scoring (`scorer.ts`):** Survive aana plants-kku `0–100` score podum: selected threats match panna `+40` varaikkum, Thinai match-kku `+30` (primary) alladhu `+24` (secondary), benefits match panna `+20` varaikkum, low maintenance-kku `+10` varaikkum.
3. **3-Tier Selection + BOM (`recommend.ts`, `calculator.ts`):** Ovvoru layer-layum (`Outer_Layer`, `Core_Layer`, `Inner_Layer`) top `2` species eduthu, `Math.ceil((perimeter_ft / spacing_ft) * rows)` formula pottu exact count tharum. Oru layer-la zero plants vandhaalum crash aagama `is_empty: true` + bund advice kaattum.
4. **En React/DOM illama pure TS-la ezhudhirukkom?** Adhu dhaan indha engine-ah Node/Vitest-la 30ms-la test pannavum, browser-la offline-aa instant result tharavum help pannudhu.

#### Practical Example (Terminal-la Run Panni Paarkalam)
`src/engine/recommend.ts:generateBioFencePlan` direct-aa run panna indha command try pannunga:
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
Idhu `thinai: 'Paalai'`, `perimeter_ft: 984.25` (`300 × 3.28084`), drought-safe outer species, aprom `ALERT_INVASIVE_PROSOPIS` + `ALERT_LATEX_SAFETY` output tharum.

#### Extend Panradhu Epdi? (Scoring Tune Panna)
`src/engine/scorer.ts` file-la `scorePlant` ulla weights mathitu `npx vitest run --configLoader native` run pannunga—ella 7 invariants pass aagudha-nu confirm aagum.

---

### B. Schema-Validated Botanical Dataset (`data/plants.json`)

#### Theory
Botanical data-la oru chinna typo vandhaalum thappana plant recommend aagi crop loss aagalaam. Adhanaala AJV validator (`scripts/validate-data.ts`) `schemas/plant.schema.json` vechu ID format (`^BF_[0-9]{3}$`), duplicate names, invasive ban (*Prosopis juliflora*, *Lantana camara*), aprom ella 5 Thinais & 3 layers coverage irukka-nu check pannudhu.

#### Mini-Tutorial: Puthu Plant (`BF_032`) Add Panradhu Epdi?
1. `data/plants.json` last-la `"plant_id": "BF_032"`-nu puthu object add pannunga (`schemas/plant.schema.json`-la ulla enums & 16 required fields match aaganum).
2. `"references"` array-la TNAU / ICAR / peer-reviewed source podunga.
3. Terminal-la validate pannunga:
   ```bash
   npm run validate:data
   ```
   `Validation passed: 32 verified species...` vanthucha, data 100% clean!

---

### C. Bilingual UI, Persistence & Print/PWA (`src/App.tsx`, `src/ui/`, `vite.config.ts`)

#### Theory & Practice
- **Persistence & Back Button (`src/App.tsx`):** `localStorage` (`uyir-veli:lang`, `uyir-veli:input`) inputs-ah save pannudhu; `window.history.pushState` / `popstate` mobile Back button-ah handle pannudhu.
- **Print (`PrintReport.tsx`, `src/index.css`):** External JS PDF library Tamil letters-ah break pannum-nu `@media print` CSS + browser native print use pannirukkom.
- **Puthu UI Text Add Panna:** First `src/i18n/ta.json`-la key add pannunga (idhu dhaan TypeScript `Dictionary` schema), aprom `src/i18n/en.json`-la same key add pannitu `npm run lint` run pannunga.

---

## 5. Troubleshooting & FAQ

| Problem | Enna Kaaranam? | Exact Solution |
| :--- | :--- | :--- |
| **`npm install` pothu `ERESOLVE` error varudhu** | `package.json`-la `esbuild@^0.25.0` irukku, aana Vite 8 `^0.27.0 \|\| ^0.28.0` expect pannudhu. | `npm install --legacy-peer-deps` run pannunga. |
| **`npm run test` `Cannot read properties of undefined (reading 'config')` error tharudhu** | Vitest `5.1.2` + Vite `8.4.2` default runner config loader conflict. | `npx vitest run --configLoader native` run pannunga (all 7 tests pass aagum). |
| **Windows-la `npm run clean` work aagala** | `package.json`-la `rm -rf dist server.js` POSIX command irukku. | Git Bash use pannunga, illai PowerShell-la `Remove-Item -Recurse -Force dist -ErrorAction SilentlyContinue` run pannunga. |
| **Code save panna browser auto-refresh aagala** | Terminal-la `DISABLE_HMR=true` set aayirukku (`vite.config.ts` HMR stop pannum). | `DISABLE_HMR` unset pannitu `npm run dev` restart pannunga. |
| **Offline-la Tamil font load aagala** | `Noto Sans Tamil` font Google Fonts-la irundhu first online visit-la dhaan Workbox cache pannum. | First time internet irukkumpodhu app open pannitu aprom offline-la use pannunga. |
| **Testing-kku straight-aa Dashboard open pannanuma?** | Wizard ovvoru time click panna neram aagum. | Browser-la `http://localhost:3000/?autostart=1` open pannunga—Kurinji sample plan straight-aa load aagum. |

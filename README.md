# 🌿 உயிர் வேலிகள் (Uyir Veli)

**Ainthinai Bio-Fencing Knowledge Base & Recommendation Engine**

> *"வேரல் வேலி..."* — Bridging ancient Tamil **Ainthinai (ஐந்திணை)** ecological wisdom with modern agroforestry science to help farmers design resilient, low-cost, living boundaries.

---

## 🌱 What is Uyir Veli?

**Uyir Veli (உயிர் வேலிகள்)** is an open-source, offline-first civic-tech and agroecology application consisting of two core pillars:

1. **Canonical Botanical Knowledge Base (`data/plants.json` & `data/rules.json`):** A schema-validated dataset of **31 non-invasive Tamil Nadu bio-fencing species** mapped to all five *Thinai* landscapes—**Kurinji** (Hills), **Mullai** (Forest Edge/Red Soil), **Marutham** (Irrigated Fields), **Neithal** (Coastal/Saline), and **Paalai** (Arid Dryland).
2. **Deterministic 3-Tier Recommendation Engine & Offline PWA:** A zero-backend React + TypeScript Progressive Web App that evaluates soil, water regime, wildlife/livestock threats, and perimeter length to generate an actionable **3-Tier Bio-Fence Blueprint**, exact **Bill of Materials (BOM)** quantities, safety alerts, and an ink-saving **A4 Tamil/English Print & PDF Field Report**.

---

## ✨ Key Features

- **Bilingual Tamil-First Interface (`தமிழ் | English`):** Designed for bright-sunlight rural mobile legibility with `Noto Sans Tamil` and `Inter` typography.
- **5-Thinai Landscape Selector + Soil/Water Inference:** Choose your *Thinai* directly or let the engine infer it automatically from soil type and water availability.
- **Hard Agronomic Safety Guardrails:**
  - Automatically excludes root-rot-prone plants (`waterlogging_tolerance === false`) on waterlogged bunds.
  - Restricts zero-irrigation drylands strictly to `Zero_to_Low` drought-hardy species.
  - Filters out salt-intolerant species (`salinity_tolerance === "None"`) on coastal saline tracts.
  - Permanently excludes invasive *Prosopis juliflora* (சீமைக் கருவேலம்) and surfaces explicit warnings.
- **Interactive 3-Tier Cross-Section & BOM Calculator:** Converts feet/meters (`1m = 3.28084ft`) and calculates exact cuttings, offsets, or saplings via `Math.ceil((perimeter_ft / spacing_ft) * rows)`.
- **Elephant Conflict Add-On:** Automatically surfaces **Bee-Fencing (தேனீ வேலி)** + trench/agave buffer mitigation when elephants are selected.
- **A4 Tamil Print / PDF Export & 100% Offline PWA:** Works without mobile data in rural fields via `vite-plugin-pwa` service worker caching and prints clean monochrome nursery sourcing checklists.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start local development server on http://localhost:3000
npm run dev

# 3. Validate botanical dataset against schemas/plant.schema.json
npm run validate:data

# 4. Run pure TypeScript engine unit tests (Vitest)
npm run test

# 5. Type-check strict TypeScript
npm run lint

# 6. Build production offline-ready PWA bundle
npm run build
```

---

## 📂 Repository Structure

```text
├── .github/
│   ├── workflows/ci.yml                 # Automated schema validation, tests, lint & build
│   └── ISSUE_TEMPLATE/new-plant-proposal.md
├── data/
│   ├── plants.json                      # 31 verified non-invasive species (Single Source of Truth)
│   └── rules.json                       # Thinai metadata, Sangam quotes, alerts & mitigations
├── docs/
│   └── DEV_SETUP_AND_WORKFLOW.md        # Local setup, invariants & contribution workflow
├── schemas/
│   └── plant.schema.json                # Strict JSON Schema (Draft-07) enforced by AJV
├── scripts/
│   └── validate-data.ts                 # Schema, duplicate ID & invasive ban validator
├── src/
│   ├── engine/                          # Pure TypeScript recommendation engine (0 UI/DOM imports)
│   │   ├── filter.ts                    # Hard agronomic survival rules
│   │   ├── scorer.ts                    # Weighted suitability scoring (0–100)
│   │   ├── calculator.ts                # Feet/meters conversion & BOM math
│   │   └── recommend.ts                 # 3-Tier orchestrator & alert injection
│   ├── i18n/                            # Tamil (ta.json) & English (en.json) localization
│   ├── types/index.ts                   # Canonical strict TypeScript contracts
│   ├── ui/                              # Home, 2-Step Wizard, 3-Tier Dashboard & A4 Print Report
│   └── utils/printExport.ts             # Print trigger & raw JSON export helpers
└── tests/
    └── engine/recommend.test.ts         # Vitest suite verifying all agronomic invariants
```

---

## 🤝 Contributing

We welcome contributions from **both botanists/farmers and software developers**:

- **Propose a Plant (No Coding Required):** Open a GitHub Issue using the **New Bio-Fencing Plant Proposal** template with TNAU/ICAR/ethnobotanical references.
- **Submit Code or Dataset PRs:** Run `npm run validate:data && npm run test && npm run lint && npm run build` locally before opening a pull request. See [`docs/DEV_SETUP_AND_WORKFLOW.md`](docs/DEV_SETUP_AND_WORKFLOW.md) for full guidelines.

---

## 📜 License

- **Source Code (`src/`, `scripts/`, `tests/`):** MIT License
- **Botanical Dataset & Documentation (`data/`, `schemas/`, `docs/`):** Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)

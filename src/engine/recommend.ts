import type {
  FenceLayer,
  PlantRecommendation,
  PlantSpecies,
  RecommendationResult,
  RegionalAlert,
  RulesConfig,
  SoilType,
  ThinaiId,
  TierResult,
  UserInput,
  WaterAvailability,
} from '../types/index.ts';
import { calculatePlantBOM, convertPerimeterToFeet } from './calculator.ts';
import { passesAgronomicFilters } from './filter.ts';
import { scorePlant, type ScoredPlant } from './scorer.ts';

const MAX_SPECIES_PER_TIER = 2;
const PLAN_CACHE_MAX = 16;
const LATEX_PLANT_RE = /^(Euphorbia|Jatropha)\b/i;

const PLAN_CACHE = new WeakMap<
  PlantSpecies[],
  WeakMap<RulesConfig, Map<string, RecommendationResult>>
>();

function compareScored(a: ScoredPlant, b: ScoredPlant): number {
  if (b.score !== a.score) return b.score - a.score;
  if (b.matched_threats.length !== a.matched_threats.length) {
    return b.matched_threats.length - a.matched_threats.length;
  }
  return a.plant.plant_id.localeCompare(b.plant.plant_id);
}

function finalizeTier(
  scored: ScoredPlant[],
  perimeterFt: number
): PlantRecommendation[] {
  if (scored.length === 0) return [];
  if (scored.length > 1) scored.sort(compareScored);
  const limit = Math.min(MAX_SPECIES_PER_TIER, scored.length);
  const recs: PlantRecommendation[] = new Array(limit);
  for (let i = 0; i < limit; i++) {
    const item = scored[i];
    recs[i] = {
      plant: item.plant,
      score: item.score,
      matched_threats: item.matched_threats,
      matched_benefits: item.matched_benefits,
      bom: calculatePlantBOM(item.plant, perimeterFt),
    };
  }
  return recs;
}

function anyLatexPlant(recs: PlantRecommendation[]): boolean {
  for (let i = 0; i < recs.length; i++) {
    if (LATEX_PLANT_RE.test(recs[i].plant.botanical_name)) return true;
  }
  return false;
}

const TIER_METADATA: Record<
  FenceLayer,
  {
    title_ta: string;
    title_en: string;
    empty_fallback_ta: string;
    empty_fallback_en: string;
  }
> = {
  Outer_Layer: {
    title_ta: 'வெளிப்புற அடுக்கு (தடுப்பு அரண்)',
    title_en: 'Outer Defense Layer',
    empty_fallback_ta:
      'இந்தக் கடுமையான மண் மற்றும் நீர் நிலைக்கு நேரடி வெளிப்புற முள் தாவரங்கள் குறைவாக உள்ளன. முதலில் 1 அடி உயர மண் வரப்பு (Raised Bund) மற்றும் தற்காலிக மூங்கில் / காய்ந்த முள் வேலி அமைத்து மண்ணைச் சீரமைக்கவும்.',
    empty_fallback_en:
      'No direct outer thorny species matched these extreme soil/water constraints safely. Build a 1-ft raised earthen bund with temporary bamboo or dry brush fencing while conditioning the boundary soil.',
  },
  Core_Layer: {
    title_ta: 'நடு அடுக்கு (கட்டமைப்பு & காற்றுத் தடுப்பான்)',
    title_en: 'Core Structural Layer',
    empty_fallback_ta:
      'இந்த மண்/நீர் நிபந்தனையில் பெரிய மரங்கள் வளரக் கூடுதல் மண் தயாரிப்பு அவசியம். 1.5 அடி உயர மேடான வரப்பு அமைத்து தொழு உரம் மற்றும் வண்டல் மண் இட்ட பின் கன்றுகளை நடவும்.',
    empty_fallback_en:
      'Extreme soil or moisture constraints limit tall core tree survival directly. Construct a 1.5-ft raised bund amended with alluvial silt and organic compost before planting windbreak trees.',
  },
  Inner_Layer: {
    title_ta: 'உட்புற அடுக்கு (பூச்சி விரட்டி, தீவனம் & உரம்)',
    title_en: 'Inner Functional Layer',
    empty_fallback_ta:
      'அதிக உப்புத்தன்மை அல்லது தொடர் நீர் தேக்கத்தில் உட்புற மூலிகை/தீவனப் புதர்கள் வேர் அழுக வாய்ப்புள்ளது. 1 அடி உயர வடிகால் வரப்பு அமைத்து உப்பு/ஈரம் நீங்கிய பின் நொச்சி அல்லது துளசி நடவும்.',
    empty_fallback_en:
      'Prolonged waterlogging or extreme salinity limits delicate inner-tier shrubs. Build a well-drained 1-ft raised bund on the crop-facing edge before establishing pest-repellent or fodder strips.',
  },
};

/**
 * Deterministically infers the closest Ainthinai landscape when the user selects "Unknown".
 */
export function inferThinai(
  soil: SoilType,
  water: WaterAvailability
): ThinaiId {
  if (soil === 'Sandy_Saline') {
    return 'Neithal';
  }
  if (
    water === 'Zero_Rainfed' &&
    (soil === 'Black_Soil' || soil === 'Gravelly')
  ) {
    return 'Paalai';
  }
  if (
    soil === 'Alluvial_Clay' &&
    (water === 'High_Waterlogged' || water === 'Moderate')
  ) {
    return 'Marutham';
  }
  if (
    soil === 'Gravelly' &&
    (water === 'Moderate' || water === 'High_Waterlogged')
  ) {
    return 'Kurinji';
  }
  if (soil === 'Black_Soil') {
    return 'Paalai';
  }
  if (soil === 'Alluvial_Clay') {
    return 'Marutham';
  }
  if (soil === 'Gravelly') {
    return 'Kurinji';
  }
  return 'Mullai';
}

function buildTierResult(
  layer: FenceLayer,
  recommendations: PlantRecommendation[]
): TierResult {
  const meta = TIER_METADATA[layer];
  const is_empty = recommendations.length === 0;

  return {
    layer,
    title_ta: meta.title_ta,
    title_en: meta.title_en,
    recommendations,
    is_empty,
    ...(is_empty
      ? {
          empty_fallback_ta: meta.empty_fallback_ta,
          empty_fallback_en: meta.empty_fallback_en,
        }
      : {}),
  };
}

/**
 * Evaluates user land parameters against the canonical botanical dataset
 * and returns a deterministic 3-Tier Bio-Fence Blueprint with BOM and safety alerts.
 * Contains zero UI, React, or DOM dependencies.
 */
export function generateBioFencePlan(
  input: UserInput,
  plants: PlantSpecies[],
  rules: RulesConfig
): RecommendationResult {
  let rulesMap = PLAN_CACHE.get(plants);
  if (!rulesMap) {
    rulesMap = new WeakMap();
    PLAN_CACHE.set(plants, rulesMap);
  }
  let cache = rulesMap.get(rules);
  if (!cache) {
    cache = new Map();
    rulesMap.set(rules, cache);
  }

  const cacheKey = `${input.thinai}|${input.soil}|${input.water}|${input.threats.join(',')}|${input.benefits.join(',')}|${input.perimeter.value}|${input.perimeter.unit}`;
  const cached = cache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const was_thinai_inferred = input.thinai === 'Unknown';
  const resolved_thinai: ThinaiId =
    input.thinai === 'Unknown'
      ? inferThinai(input.soil, input.water)
      : input.thinai;

  const perimeter_ft = convertPerimeterToFeet(
    input.perimeter.value,
    input.perimeter.unit
  );

  // Stages 1–3 collapsed into a single pass: filter, score, and partition by fence layer
  const outerScored: ScoredPlant[] = [];
  const coreScored: ScoredPlant[] = [];
  const innerScored: ScoredPlant[] = [];
  const filterCriteria = { soil: input.soil, water: input.water };

  for (let i = 0; i < plants.length; i++) {
    const plant = plants[i];
    if (!passesAgronomicFilters(plant, filterCriteria)) continue;
    const scored = scorePlant(
      plant,
      resolved_thinai,
      input.threats,
      input.benefits
    );
    if (plant.fence_layer === 'Outer_Layer') outerScored.push(scored);
    else if (plant.fence_layer === 'Core_Layer') coreScored.push(scored);
    else innerScored.push(scored);
  }

  const outerRecs = finalizeTier(outerScored, perimeter_ft);
  const coreRecs = finalizeTier(coreScored, perimeter_ft);
  const innerRecs = finalizeTier(innerScored, perimeter_ft);

  // Stage 4: Contextual safety & ecological alerts
  const alerts: RegionalAlert[] = [];

  // Elephant conflict add-on: Bee-Fencing + Trench/Agave buffer
  if (input.threats.includes('Elephants')) {
    alerts.push(rules.alerts.elephant_bee_fencing);
  }

  // Invasive Prosopis juliflora warning in dryland/forest-edge landscapes
  if (
    resolved_thinai === 'Paalai' ||
    resolved_thinai === 'Mullai' ||
    input.water === 'Zero_Rainfed'
  ) {
    alerts.push(rules.alerts.invasive_prosopis);
  }

  // Latex/sap safety warning whenever Euphorbia or Jatropha species are recommended
  if (
    anyLatexPlant(outerRecs) ||
    anyLatexPlant(coreRecs) ||
    anyLatexPlant(innerRecs)
  ) {
    alerts.push(rules.alerts.latex_eye_safety);
  }

  // Waterlogged bund preparation warning
  if (input.water === 'High_Waterlogged') {
    alerts.push(rules.alerts.waterlogged_bund_prep);
  }

  // Saline / coastal pit enrichment info
  if (input.soil === 'Sandy_Saline' || resolved_thinai === 'Neithal') {
    alerts.push(rules.alerts.saline_soil_enrichment);
  }

  const result: RecommendationResult = {
    resolved_thinai,
    was_thinai_inferred,
    perimeter_ft,
    tiers: {
      outer: buildTierResult('Outer_Layer', outerRecs),
      core: buildTierResult('Core_Layer', coreRecs),
      inner: buildTierResult('Inner_Layer', innerRecs),
    },
    alerts,
    general_mitigations: { ...rules.general_mitigations },
  };

  if (cache.size >= PLAN_CACHE_MAX) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(cacheKey, result);

  return result;
}

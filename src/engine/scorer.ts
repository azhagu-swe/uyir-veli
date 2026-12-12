import type {
  PlantSpecies,
  SecondaryBenefit,
  ThinaiId,
  ThreatType,
} from '../types/index.ts';

export interface ScoredPlant {
  plant: PlantSpecies;
  score: number;
  matched_threats: ThreatType[];
  matched_benefits: SecondaryBenefit[];
}

interface PlantScoreIndex {
  protection: Set<ThreatType>;
  benefits: Set<SecondaryBenefit>;
  zeroMaint: boolean;
}

const PLANT_INDEX_CACHE = new WeakMap<PlantSpecies, PlantScoreIndex>();

function getPlantIndex(plant: PlantSpecies): PlantScoreIndex {
  let entry = PLANT_INDEX_CACHE.get(plant);
  if (!entry) {
    const benefits = new Set(plant.secondary_benefits);
    entry = {
      protection: new Set(plant.protection_against),
      benefits,
      zeroMaint: benefits.has('Zero_Maintenance'),
    };
    PLANT_INDEX_CACHE.set(plant, entry);
  }
  return entry;
}

/**
 * Computes a deterministic 0–100 suitability score for a surviving species:
 * - Primary Threats match: up to +40 points
 * - Thinai native affinity: +30 points
 * - Secondary Benefits match: up to +20 points
 * - Maintenance ease / resilience: up to +10 points
 */
export function scorePlant(
  plant: PlantSpecies,
  resolvedThinai: ThinaiId,
  threats: ThreatType[],
  benefits: SecondaryBenefit[]
): ScoredPlant {
  const idx = getPlantIndex(plant);

  const matched_threats: ThreatType[] = [];
  for (let i = 0; i < threats.length; i++) {
    const t = threats[i];
    if (idx.protection.has(t)) matched_threats.push(t);
  }

  const matched_benefits: SecondaryBenefit[] = [];
  for (let i = 0; i < benefits.length; i++) {
    const b = benefits[i];
    if (idx.benefits.has(b)) matched_benefits.push(b);
  }

  // Threats (+40)
  const threatScore =
    threats.length > 0
      ? Math.round((matched_threats.length / threats.length) * 40)
      : 0;

  // Thinai suitability (+30 for primary flagship landscape, +24 for secondary match)
  const thinaiScore =
    plant.thinai_suitability[0] === resolvedThinai
      ? 30
      : plant.thinai_suitability.includes(resolvedThinai)
        ? 24
        : 0;

  // Secondary benefits (+20)
  const benefitScore =
    benefits.length > 0
      ? Math.round((matched_benefits.length / benefits.length) * 20)
      : Math.min(10, plant.secondary_benefits.length * 3);

  // Low maintenance / establishment ease (+10)
  let maintenanceScore = 0;
  if (idx.zeroMaint) {
    maintenanceScore = 10;
  } else if (plant.water_requirement === 'Zero_to_Low') {
    maintenanceScore = 6;
  } else if (plant.challenges_and_care.maturity_months <= 12) {
    maintenanceScore = 4;
  }

  const totalScore = Math.max(
    0,
    Math.min(100, threatScore + thinaiScore + benefitScore + maintenanceScore)
  );

  return {
    plant,
    score: totalScore,
    matched_threats,
    matched_benefits,
  };
}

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
  const matched_threats = threats.filter((t) =>
    plant.protection_against.includes(t)
  );
  const matched_benefits = benefits.filter((b) =>
    plant.secondary_benefits.includes(b)
  );

  // Threats (+40)
  const threatScore =
    threats.length > 0
      ? Math.round((matched_threats.length / threats.length) * 40)
      : 0;

  // Thinai suitability (+30 for primary flagship landscape, +24 for secondary match)
  const thinaiIndex = plant.thinai_suitability.indexOf(resolvedThinai);
  const thinaiScore = thinaiIndex === 0 ? 30 : thinaiIndex > 0 ? 24 : 0;

  // Secondary benefits (+20)
  const benefitScore =
    benefits.length > 0
      ? Math.round((matched_benefits.length / benefits.length) * 20)
      : Math.min(10, plant.secondary_benefits.length * 3);

  // Low maintenance / establishment ease (+10)
  let maintenanceScore = 0;
  if (plant.secondary_benefits.includes('Zero_Maintenance')) {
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

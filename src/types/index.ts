export type ThinaiId = 'Kurinji' | 'Mullai' | 'Marutham' | 'Neithal' | 'Paalai';

export type ThinaiInput = ThinaiId | 'Unknown';

export type SoilType =
  | 'Red_Soil'
  | 'Black_Soil'
  | 'Alluvial_Clay'
  | 'Sandy_Saline'
  | 'Gravelly';

export type WaterRequirement = 'Zero_to_Low' | 'Moderate' | 'High';

export type WaterAvailability =
  | 'Zero_Rainfed'
  | 'Low'
  | 'Moderate'
  | 'High_Waterlogged';

export type SalinityTolerance = 'None' | 'Low' | 'Moderate' | 'High';

export type FenceLayer = 'Outer_Layer' | 'Core_Layer' | 'Inner_Layer';

export type ThreatType =
  | 'Elephants'
  | 'Wild_Boar'
  | 'Cattle_Goats'
  | 'Small_Animals_Birds'
  | 'Wind_Erosion'
  | 'Fire'
  | 'Insect_Pests'
  | 'Trespassers';

export type SecondaryBenefit =
  | 'Fodder'
  | 'Timber_Income'
  | 'Fruit_Edible'
  | 'Green_Manure'
  | 'Medicinal'
  | 'Bee_Forage'
  | 'Fuelwood'
  | 'Zero_Maintenance';

export type PerimeterUnit = 'feet' | 'meters';

export type Language = 'ta' | 'en';

export interface PlantingMethod {
  propagation_ta: string;
  propagation_en: string;
  spacing_ft: number;
  rows_recommended: number;
  best_seasons: string[];
}

export interface CareGuide {
  maturity_months: number;
  pruning_frequency_ta: string;
  pruning_frequency_en: string;
  warning_ta: string;
  warning_en: string;
}

export interface PlantSpecies {
  plant_id: string;
  tamil_name: string;
  english_name: string;
  botanical_name: string;
  family: string;
  thinai_suitability: ThinaiId[];
  soil_types: SoilType[];
  water_requirement: WaterRequirement;
  waterlogging_tolerance: boolean;
  salinity_tolerance: SalinityTolerance;
  fence_layer: FenceLayer;
  protection_against: ThreatType[];
  secondary_benefits: SecondaryBenefit[];
  planting_method: PlantingMethod;
  challenges_and_care: CareGuide;
  references: string[];
}

export interface RegionalAlert {
  alert_id: string;
  severity: 'info' | 'warning' | 'critical';
  title_ta: string;
  title_en: string;
  description_ta: string;
  description_en: string;
}

export interface ThinaiMetadata {
  id: ThinaiId;
  tamil_name: string;
  english_name: string;
  subtitle_ta: string;
  subtitle_en: string;
  literary_quote_ta: string;
  literary_quote_en: string;
  literary_note_ta: string;
  literary_note_en: string;
  typical_soils: SoilType[];
  default_soil: SoilType;
  default_water: WaterAvailability;
  soil_water_cue_ta: string;
  soil_water_cue_en: string;
}

export interface RulesConfig {
  thinais: Record<ThinaiId, ThinaiMetadata>;
  alerts: {
    invasive_prosopis: RegionalAlert;
    elephant_bee_fencing: RegionalAlert;
    latex_eye_safety: RegionalAlert;
    waterlogged_bund_prep: RegionalAlert;
    saline_soil_enrichment: RegionalAlert;
  };
  general_mitigations: {
    year_one_protection_ta: string;
    year_one_protection_en: string;
    shade_management_ta: string;
    shade_management_en: string;
  };
}

export interface UserInput {
  thinai: ThinaiInput;
  soil: SoilType;
  water: WaterAvailability;
  threats: ThreatType[];
  benefits: SecondaryBenefit[];
  perimeter: {
    value: number;
    unit: PerimeterUnit;
  };
}

export interface PlantBOM {
  spacing_ft: number;
  rows: number;
  total_units_needed: number;
  unit_label_ta: string;
  unit_label_en: string;
}

export interface PlantRecommendation {
  plant: PlantSpecies;
  score: number;
  matched_threats: ThreatType[];
  matched_benefits: SecondaryBenefit[];
  bom: PlantBOM;
}

export interface TierResult {
  layer: FenceLayer;
  title_ta: string;
  title_en: string;
  recommendations: PlantRecommendation[];
  is_empty: boolean;
  empty_fallback_ta?: string;
  empty_fallback_en?: string;
}

export interface RecommendationResult {
  resolved_thinai: ThinaiId;
  was_thinai_inferred: boolean;
  perimeter_ft: number;
  tiers: {
    outer: TierResult;
    core: TierResult;
    inner: TierResult;
  };
  alerts: RegionalAlert[];
  general_mitigations: {
    year_one_protection_ta: string;
    year_one_protection_en: string;
    shade_management_ta: string;
    shade_management_en: string;
  };
}

import type { PerimeterUnit, PlantBOM, PlantSpecies } from '../types/index.ts';

export const FEET_PER_METER = 3.28084;

/**
 * Converts a perimeter measurement in feet or meters into standardized feet.
 */
export function convertPerimeterToFeet(
  value: number,
  unit: PerimeterUnit
): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  const rawFeet = unit === 'meters' ? value * FEET_PER_METER : value;
  return Math.round(rawFeet * 100) / 100;
}

/**
 * Derives farmer-friendly bilingual planting material labels from propagation notes.
 */
export function inferUnitLabels(plant: PlantSpecies): {
  unit_label_ta: string;
  unit_label_en: string;
} {
  const en = plant.planting_method.propagation_en.toLowerCase();

  if (en.includes('cladode') || en.includes('pad')) {
    return { unit_label_ta: 'கள்ளி மடல்கள்', unit_label_en: 'Cladode Pads' };
  }
  if (en.includes('cutting') || en.includes('stake')) {
    return { unit_label_ta: 'குச்சிகள்', unit_label_en: 'Cuttings' };
  }
  if (en.includes('sucker') || en.includes('offset') || en.includes('slip')) {
    return { unit_label_ta: 'பக்கக் கன்றுகள்', unit_label_en: 'Offsets / Slips' };
  }
  if (en.includes('nut') && en.includes('seed')) {
    return { unit_label_ta: 'பனங்கொட்டைகள்', unit_label_en: 'Seed Nuts' };
  }
  if (en.includes('seed') && !en.includes('sapling') && !en.includes('seedling')) {
    return { unit_label_ta: 'விதைப் புள்ளிகள்', unit_label_en: 'Seed Stations' };
  }
  return { unit_label_ta: 'கன்றுகள்', unit_label_en: 'Saplings' };
}

/**
 * Computes Bill of Materials (BOM) quantities for a plant species given perimeter in feet.
 * Formula: total_units_needed = Math.ceil((perimeter_ft / spacing_ft) * rows)
 */
export function calculatePlantBOM(
  plant: PlantSpecies,
  perimeterFt: number
): PlantBOM {
  const spacing_ft = plant.planting_method.spacing_ft;
  const rows = plant.planting_method.rows_recommended;
  const total_units_needed =
    perimeterFt > 0 && spacing_ft > 0
      ? Math.ceil((perimeterFt / spacing_ft) * rows)
      : 0;
  const { unit_label_ta, unit_label_en } = inferUnitLabels(plant);

  return {
    spacing_ft,
    rows,
    total_units_needed,
    unit_label_ta,
    unit_label_en,
  };
}

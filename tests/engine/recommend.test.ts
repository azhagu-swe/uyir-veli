import { describe, expect, it } from 'vitest';
import plantsData from '../../data/plants.json';
import rulesData from '../../data/rules.json';
import {
  calculatePlantBOM,
  convertPerimeterToFeet,
  FEET_PER_METER,
} from '../../src/engine/calculator.ts';
import { generateBioFencePlan, inferThinai } from '../../src/engine/recommend.ts';
import type { PlantSpecies, RulesConfig, UserInput } from '../../src/types/index.ts';

const plants = plantsData as PlantSpecies[];
const rules = rulesData as RulesConfig;

describe('Uyir Veli Recommendation Engine Invariants', () => {
  it('Invariant 1 (Waterlogging Safety): never recommends waterlogging_tolerance === false when water is High_Waterlogged', () => {
    const input: UserInput = {
      thinai: 'Marutham',
      soil: 'Alluvial_Clay',
      water: 'High_Waterlogged',
      threats: ['Insect_Pests', 'Cattle_Goats'],
      benefits: ['Green_Manure', 'Medicinal'],
      perimeter: { value: 1000, unit: 'feet' },
    };

    const result = generateBioFencePlan(input, plants, rules);
    const allRecs = [
      ...result.tiers.outer.recommendations,
      ...result.tiers.core.recommendations,
      ...result.tiers.inner.recommendations,
    ];

    expect(allRecs.length).toBeGreaterThan(0);
    for (const rec of allRecs) {
      expect(rec.plant.waterlogging_tolerance).toBe(true);
    }

    // Must not contain root-rot-prone plants such as Euphorbia or Lawsonia
    const botanicalNames = allRecs.map((r) => r.plant.botanical_name);
    expect(botanicalNames).not.toContain('Euphorbia antiquorum');
    expect(botanicalNames).not.toContain('Lawsonia inermis');
    expect(botanicalNames).not.toContain('Commiphora berryi');

    // Waterlogged raised bund advisory must be surfaced
    expect(
      result.alerts.some((a) => a.alert_id === 'ALERT_WATERLOGGED_BUND')
    ).toBe(true);
  });

  it('Invariant 2 (Drought Survival): only allows Zero_to_Low water species when water is Zero_Rainfed', () => {
    const input: UserInput = {
      thinai: 'Paalai',
      soil: 'Black_Soil',
      water: 'Zero_Rainfed',
      threats: ['Cattle_Goats', 'Trespassers'],
      benefits: ['Zero_Maintenance'],
      perimeter: { value: 1200, unit: 'feet' },
    };

    const result = generateBioFencePlan(input, plants, rules);
    const allRecs = [
      ...result.tiers.outer.recommendations,
      ...result.tiers.core.recommendations,
      ...result.tiers.inner.recommendations,
    ];

    expect(allRecs.length).toBeGreaterThan(0);
    for (const rec of allRecs) {
      expect(rec.plant.water_requirement).toBe('Zero_to_Low');
    }

    // Invasive Prosopis juliflora warning must be active in Paalai
    expect(
      result.alerts.some((a) => a.alert_id === 'ALERT_INVASIVE_PROSOPIS')
    ).toBe(true);

    // Prosopis juliflora must never be recommended
    expect(
      allRecs.some((r) =>
        r.plant.botanical_name.toLowerCase().includes('prosopis juliflora')
      )
    ).toBe(false);
  });

  it('Invariant 3 (Salinity Filter): excludes salinity_tolerance === None on Sandy_Saline soil', () => {
    const input: UserInput = {
      thinai: 'Neithal',
      soil: 'Sandy_Saline',
      water: 'Moderate',
      threats: ['Wind_Erosion', 'Cattle_Goats'],
      benefits: ['Timber_Income'],
      perimeter: { value: 835, unit: 'feet' },
    };

    const result = generateBioFencePlan(input, plants, rules);
    const allRecs = [
      ...result.tiers.outer.recommendations,
      ...result.tiers.core.recommendations,
      ...result.tiers.inner.recommendations,
    ];

    expect(allRecs.length).toBeGreaterThan(0);
    for (const rec of allRecs) {
      expect(rec.plant.salinity_tolerance).not.toBe('None');
      expect(rec.plant.soil_types).toContain('Sandy_Saline');
    }
  });

  it('Invariant 4 (Elephant Conflict Add-on): injects Bee-Fencing + Trench alert when Elephants is selected', () => {
    const input: UserInput = {
      thinai: 'Kurinji',
      soil: 'Gravelly',
      water: 'Moderate',
      threats: ['Elephants', 'Wild_Boar'],
      benefits: ['Medicinal'],
      perimeter: { value: 1000, unit: 'feet' },
    };

    const result = generateBioFencePlan(input, plants, rules);
    const beeFenceAlert = result.alerts.find(
      (a) => a.alert_id === 'ALERT_ELEPHANT_BEE_FENCE'
    );

    expect(beeFenceAlert).toBeDefined();
    expect(beeFenceAlert?.severity).toBe('critical');
    expect(beeFenceAlert?.title_ta).toContain('தேனீ வேலி');
    expect(beeFenceAlert?.title_en).toContain('Bee-Fencing');

    // Outer layer should prioritize elephant-deterrent species
    const outerBotanicals = result.tiers.outer.recommendations.map(
      (r) => r.plant.botanical_name
    );
    expect(
      outerBotanicals.some((name) =>
        ['Bambusa bambos', 'Agave americana', 'Cylindropuntia ramosissima'].includes(
          name
        )
      )
    ).toBe(true);
  });

  it('Invariant 5 (Feet/Meters BOM Math): converts meters accurately and calculates Math.ceil((perimeter_ft / spacing_ft) * rows)', () => {
    // 100 meters => 328.084 ft -> rounded to 328.08 ft
    const feetFromMeters = convertPerimeterToFeet(100, 'meters');
    expect(feetFromMeters).toBeCloseTo(100 * FEET_PER_METER, 2);

    // Kiluvai (BF_001): spacing_ft = 0.5, rows_recommended = 2
    const kiluvai = plants.find((p) => p.plant_id === 'BF_001')!;
    const bom1200ft = calculatePlantBOM(kiluvai, 1200);
    expect(bom1200ft.total_units_needed).toBe(Math.ceil((1200 / 0.5) * 2));
    expect(bom1200ft.total_units_needed).toBe(4800);

    // Meter input end-to-end check
    const meterResult = generateBioFencePlan(
      {
        thinai: 'Mullai',
        soil: 'Red_Soil',
        water: 'Low',
        threats: ['Cattle_Goats'],
        benefits: [],
        perimeter: { value: 300, unit: 'meters' },
      },
      plants,
      rules
    );
    expect(meterResult.perimeter_ft).toBeCloseTo(300 * FEET_PER_METER, 2);
    for (const rec of meterResult.tiers.outer.recommendations) {
      expect(rec.bom.total_units_needed).toBe(
        Math.ceil(
          (meterResult.perimeter_ft / rec.plant.planting_method.spacing_ft) *
            rec.plant.planting_method.rows_recommended
        )
      );
    }
  });

  it('Graceful Empty Tier Fallback: sets is_empty=true with guidance instead of crashing under extreme constraints', () => {
    const extremeInput: UserInput = {
      thinai: 'Unknown',
      soil: 'Sandy_Saline',
      water: 'High_Waterlogged',
      threats: ['Wind_Erosion'],
      benefits: [],
      perimeter: { value: 500, unit: 'feet' },
    };

    const result = generateBioFencePlan(extremeInput, plants, rules);
    expect(result.was_thinai_inferred).toBe(true);
    expect(result.resolved_thinai).toBe('Neithal');

    // Inner tier has no saline + waterlogged shrubs in dataset -> graceful fallback
    expect(result.tiers.inner.is_empty).toBe(true);
    expect(result.tiers.inner.empty_fallback_ta).toBeTruthy();
    expect(result.tiers.inner.empty_fallback_en).toBeTruthy();

    // Outer & Core tiers still recommend valid waterlogged + saline tolerant species
    expect(result.tiers.outer.is_empty).toBe(false);
    expect(result.tiers.core.is_empty).toBe(false);
  });

  it('Unknown Thinai Inference & Determinism', () => {
    expect(inferThinai('Sandy_Saline', 'Moderate')).toBe('Neithal');
    expect(inferThinai('Black_Soil', 'Zero_Rainfed')).toBe('Paalai');
    expect(inferThinai('Alluvial_Clay', 'High_Waterlogged')).toBe('Marutham');
    expect(inferThinai('Gravelly', 'Moderate')).toBe('Kurinji');
    expect(inferThinai('Red_Soil', 'Low')).toBe('Mullai');

    const input: UserInput = {
      thinai: 'Unknown',
      soil: 'Black_Soil',
      water: 'Zero_Rainfed',
      threats: ['Cattle_Goats', 'Fire'],
      benefits: ['Medicinal'],
      perimeter: { value: 835, unit: 'feet' },
    };

    const runA = generateBioFencePlan(input, plants, rules);
    const runB = generateBioFencePlan(input, plants, rules);
    expect(runA).toEqual(runB);
    expect(runA.resolved_thinai).toBe('Paalai');
    expect(runA.alerts.some((a) => a.alert_id === 'ALERT_LATEX_SAFETY')).toBe(
      true
    );
  });
});

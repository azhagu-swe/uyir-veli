'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  Bird,
  Bug,
  Check,
  Droplet,
  Droplets,
  Flame,
  Footprints,
  PawPrint,
  ShieldAlert,
  Sparkles,
  Sun,
  Waves,
  Wind,
} from 'lucide-react';
import { FEET_PER_METER } from '../../engine/calculator.ts';
import { inferThinai } from '../../engine/recommend.ts';
import type { Dictionary } from '../../i18n/index.ts';
import type {
  Language,
  PerimeterUnit,
  RulesConfig,
  SecondaryBenefit,
  SoilType,
  ThreatType,
  UserInput,
  WaterAvailability,
} from '../../types/index.ts';

interface WizardScreenProps {
  lang: Language;
  rules: RulesConfig;
  t: Dictionary;
  step: 1 | 2;
  onStepChange: (next: 1 | 2) => void;
  value: UserInput;
  onChange: (next: UserInput) => void;
  onBackHome: () => void;
  onGenerate: () => void;
}

const SOIL_OPTIONS: Array<{ id: SoilType; swatch: string; isLight?: boolean }> = [
  { id: 'Red_Soil', swatch: '#A0522D' },
  { id: 'Black_Soil', swatch: '#3B3632' },
  { id: 'Alluvial_Clay', swatch: '#7C6A58' },
  { id: 'Sandy_Saline', swatch: '#D6C4A1', isLight: true },
  { id: 'Gravelly', swatch: '#8C7A6B' },
];

const WATER_OPTIONS: WaterAvailability[] = [
  'Zero_Rainfed',
  'Low',
  'Moderate',
  'High_Waterlogged',
];

const THREAT_OPTIONS: ThreatType[] = [
  'Elephants',
  'Wild_Boar',
  'Cattle_Goats',
  'Small_Animals_Birds',
  'Wind_Erosion',
  'Fire',
  'Insect_Pests',
  'Trespassers',
];

const BENEFIT_OPTIONS: SecondaryBenefit[] = [
  'Fodder',
  'Timber_Income',
  'Fruit_Edible',
  'Green_Manure',
  'Medicinal',
  'Bee_Forage',
  'Fuelwood',
  'Zero_Maintenance',
];

function renderWaterIcon(water: WaterAvailability) {
  switch (water) {
    case 'Zero_Rainfed':
      return <Sun className="w-5 h-5 text-turmeric" aria-hidden="true" />;
    case 'Low':
      return <Droplet className="w-5 h-5 text-amber-700" aria-hidden="true" />;
    case 'Moderate':
      return <Droplets className="w-5 h-5 text-brand" aria-hidden="true" />;
    case 'High_Waterlogged':
      return <Waves className="w-5 h-5 text-sky-700" aria-hidden="true" />;
  }
}

function renderThreatIcon(threat: ThreatType) {
  switch (threat) {
    case 'Elephants':
      return <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Wild_Boar':
      return <PawPrint className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Cattle_Goats':
      return <Footprints className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Small_Animals_Birds':
      return <Bird className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Wind_Erosion':
      return <Wind className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Fire':
      return <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Insect_Pests':
      return <Bug className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'Trespassers':
      return <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
}

export const WizardScreen: React.FC<WizardScreenProps> = ({
  lang,
  rules,
  t,
  step,
  onStepChange,
  value,
  onChange,
  onBackHome,
  onGenerate,
}) => {
  const [perimeterText, setPerimeterText] = useState<string>(
    value.perimeter.value > 0 ? String(value.perimeter.value) : ''
  );
  const [perimeterTouched, setPerimeterTouched] = useState(false);
  const [touchedSubmit, setTouchedSubmit] = useState(false);

  useEffect(() => {
    setPerimeterText((prev) => {
      if (value.perimeter.value <= 0 && prev === '') return prev;
      return value.perimeter.value > 0 ? String(value.perimeter.value) : '';
    });
  }, [value.perimeter.value]);

  const selectedThinaiMeta =
    value.thinai !== 'Unknown' ? rules.thinais[value.thinai] : null;
  const inferredThinaiMeta =
    value.thinai === 'Unknown'
      ? rules.thinais[inferThinai(value.soil, value.water)]
      : null;

  const isValidPerimeter =
    Number.isFinite(value.perimeter.value) && value.perimeter.value > 0;
  const hasThreats = value.threats.length > 0;
  const canSubmit = isValidPerimeter && hasThreats;

  const goToStep = (next: 1 | 2) => {
    onStepChange(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleThreat = (threat: ThreatType) => {
    const exists = value.threats.includes(threat);
    const nextThreats = exists
      ? value.threats.filter((item) => item !== threat)
      : [...value.threats, threat];
    onChange({ ...value, threats: nextThreats });
  };

  const toggleBenefit = (benefit: SecondaryBenefit) => {
    const exists = value.benefits.includes(benefit);
    const nextBenefits = exists
      ? value.benefits.filter((item) => item !== benefit)
      : [...value.benefits, benefit];
    onChange({ ...value, benefits: nextBenefits });
  };

  const handleUnitChange = (nextUnit: PerimeterUnit) => {
    if (nextUnit === value.perimeter.unit) return;
    const current = value.perimeter.value;
    const converted =
      current > 0
        ? nextUnit === 'meters'
          ? Math.round((current / FEET_PER_METER) * 10) / 10
          : Math.round(current * FEET_PER_METER)
        : 0;
    setPerimeterText(converted > 0 ? String(converted) : '');
    onChange({
      ...value,
      perimeter: { value: converted, unit: nextUnit },
    });
  };

  const handlePerimeterInput = (raw: string) => {
    setPerimeterText(raw);
    const parsed = Number(raw);
    onChange({
      ...value,
      perimeter: {
        ...value.perimeter,
        value: Number.isFinite(parsed) && parsed > 0 ? parsed : 0,
      },
    });
  };

  const applyPresetFeet = (feet: number) => {
    const targetVal =
      value.perimeter.unit === 'meters'
        ? Math.round(feet / FEET_PER_METER)
        : feet;
    setPerimeterText(String(targetVal));
    setPerimeterTouched(true);
    onChange({
      ...value,
      perimeter: {
        ...value.perimeter,
        value: targetVal,
      },
    });
  };

  const handleGenerateClick = () => {
    setTouchedSubmit(true);
    setPerimeterTouched(true);
    if (canSubmit) {
      onGenerate();
      return;
    }
    const targetId = !hasThreats ? 'threats-heading' : 'perimeter-heading';
    document.getElementById(targetId)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-10 pb-28 sm:pb-12">
      {/* Context Strip & Step Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="tactile-press inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-brand min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t.wizard.backToHome}</span>
          </button>
          <span className="text-stone-300" aria-hidden="true">
            /
          </span>
          <div className="text-sm">
            {selectedThinaiMeta ? (
              <span className="font-semibold text-stone-900">
                {lang === 'ta'
                  ? selectedThinaiMeta.tamil_name
                  : selectedThinaiMeta.english_name}
              </span>
            ) : (
              inferredThinaiMeta && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-earth/30 bg-earth/8 px-3 py-1 text-xs font-semibold text-earth">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {t.wizard.detectedThinaiLabel}:{' '}
                    {lang === 'ta'
                      ? inferredThinaiMeta.tamil_name
                      : inferredThinaiMeta.english_name}
                  </span>
                </span>
              )
            )}
          </div>
        </div>

        {/* Interactive 2-Step Segmented Tabs */}
        <div
          role="tablist"
          aria-label={t.wizard.wizardStepsAria}
          className="inline-flex items-center rounded-lg border border-stone-200 bg-white p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={step === 1}
            onClick={() => goToStep(1)}
            className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
              step === 1
                ? 'bg-brand text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {t.wizard.step1Label}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={step === 2}
            onClick={() => goToStep(2)}
            className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
              step === 2
                ? 'bg-brand text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {t.wizard.step2Label}
          </button>
        </div>
      </div>

      {/* STEP 1: Soil Type & Water Availability */}
      {step === 1 && (
        <div className="mt-8 space-y-10">
          {/* Soil Type Selection */}
          <section aria-labelledby="soil-heading">
            <h1
              id="soil-heading"
              className="text-lg sm:text-xl font-bold text-stone-900"
            >
              {t.wizard.soilHeading}
            </h1>
            <p className="mt-1 text-sm text-stone-600">{t.wizard.soilHint}</p>

            <div
              role="radiogroup"
              aria-labelledby="soil-heading"
              className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5"
            >
              {SOIL_OPTIONS.map((soil) => {
                const selected = value.soil === soil.id;
                const label = t.soils[soil.id].label;
                const desc = t.soils[soil.id].desc;
                return (
                  <button
                    key={soil.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange({ ...value, soil: soil.id })}
                    className={`tactile-press flex items-start gap-3.5 text-left rounded-xl border p-4 min-h-[84px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      selected
                        ? 'border-brand bg-emerald-50/40 ring-1 ring-brand'
                        : 'border-stone-200 bg-white hover:border-stone-400'
                    }`}
                  >
                    <span
                      className="mt-0.5 h-6 w-6 rounded-full border border-black/15 shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: soil.swatch }}
                      aria-hidden="true"
                    >
                      {selected && (
                        <Check
                          className={`w-3.5 h-3.5 ${soil.isLight ? 'text-stone-900' : 'text-white'}`}
                        />
                      )}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-stone-900">
                        {label}
                      </div>
                      <div className="mt-0.5 text-xs text-stone-600 leading-relaxed">
                        {desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Water Availability Selection */}
          <section aria-labelledby="water-heading">
            <h2
              id="water-heading"
              className="text-lg sm:text-xl font-bold text-stone-900"
            >
              {t.wizard.waterHeading}
            </h2>
            <p className="mt-1 text-sm text-stone-600">{t.wizard.waterHint}</p>

            <div
              role="radiogroup"
              aria-labelledby="water-heading"
              className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            >
              {WATER_OPTIONS.map((waterId) => {
                const selected = value.water === waterId;
                return (
                  <button
                    key={waterId}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onChange({ ...value, water: waterId })}
                    className={`tactile-press flex items-start gap-3.5 text-left rounded-xl border p-4 min-h-[84px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      selected
                        ? 'border-brand bg-emerald-50/40 ring-1 ring-brand'
                        : 'border-stone-200 bg-white hover:border-stone-400'
                    }`}
                  >
                    <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-stone-100 shrink-0">
                      {renderWaterIcon(waterId)}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-stone-900">
                          {t.water[waterId].label}
                        </span>
                        {selected && (
                          <Check
                            className="w-4 h-4 text-brand shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-stone-600 leading-relaxed">
                        {t.water[waterId].desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 1 Footer CTA */}
          <div className="flex items-center justify-end pt-4 border-t border-stone-200">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="tactile-press inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-brand-dark min-h-[48px] w-full sm:w-auto"
            >
              <span>{t.wizard.nextStep}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Threats, Secondary Benefits, and Perimeter */}
      {step === 2 && (
        <div className="mt-8 space-y-10">
          {/* Primary Threats Multi-Select */}
          <section aria-labelledby="threats-heading">
            <h1
              id="threats-heading"
              className="text-lg sm:text-xl font-bold text-stone-900"
            >
              {t.wizard.threatsHeading}
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              {t.wizard.threatsHint}
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {THREAT_OPTIONS.map((threat) => {
                const selected = value.threats.includes(threat);
                return (
                  <button
                    key={threat}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleThreat(threat)}
                    className={`tactile-press inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium min-h-[48px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      selected
                        ? 'border-brand bg-brand text-white'
                        : 'border-stone-300 bg-white text-stone-800 hover:border-brand'
                    }`}
                  >
                    {renderThreatIcon(threat)}
                    <span>{t.threats[threat]}</span>
                  </button>
                );
              })}
            </div>

            {touchedSubmit && !hasThreats && (
              <p
                role="alert"
                className="mt-2.5 text-sm font-medium text-red-700"
              >
                {t.wizard.errorNoThreat}
              </p>
            )}
          </section>

          {/* Secondary Benefits Optional Multi-Select */}
          <section aria-labelledby="benefits-heading">
            <h2
              id="benefits-heading"
              className="text-lg sm:text-xl font-bold text-stone-900"
            >
              {t.wizard.benefitsHeading}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {t.wizard.benefitsHint}
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {BENEFIT_OPTIONS.map((benefit) => {
                const selected = value.benefits.includes(benefit);
                return (
                  <button
                    key={benefit}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleBenefit(benefit)}
                    className={`tactile-press inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium min-h-[44px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      selected
                        ? 'border-earth bg-earth text-white'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-earth'
                    }`}
                  >
                    {selected && <Check className="w-4 h-4" aria-hidden="true" />}
                    <span>{t.benefits[benefit]}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Perimeter Input with Feet/Meters Toggle + Quick Presets */}
          <section aria-labelledby="perimeter-heading">
            <h2
              id="perimeter-heading"
              className="text-lg sm:text-xl font-bold text-stone-900"
            >
              {t.wizard.perimeterHeading}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {t.wizard.perimeterHint}
            </p>

            <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1">
                  <label htmlFor="perimeter-input" className="sr-only">
                    {t.wizard.perimeterHeading}
                  </label>
                  <input
                    id="perimeter-input"
                    type="number"
                    min={1}
                    step="any"
                    inputMode="decimal"
                    value={perimeterText}
                    onChange={(e) => handlePerimeterInput(e.target.value)}
                    onBlur={() => setPerimeterTouched(true)}
                    placeholder="835"
                    className="w-full rounded-xl border border-stone-300 bg-surface px-4 py-3 text-lg font-bold tabular-nums text-stone-900 focus:border-brand focus:bg-white focus:outline-none min-h-[48px]"
                  />
                </div>

                {/* Feet / Meters Unit Toggle */}
                <div
                  role="group"
                  aria-label={t.wizard.perimeterUnitAria}
                  className="inline-flex rounded-xl border border-stone-200 bg-stone-100 p-1 shrink-0"
                >
                  <button
                    type="button"
                    aria-pressed={value.perimeter.unit === 'feet'}
                    onClick={() => handleUnitChange('feet')}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap min-h-[40px] ${
                      value.perimeter.unit === 'feet'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {t.wizard.feet}
                  </button>
                  <button
                    type="button"
                    aria-pressed={value.perimeter.unit === 'meters'}
                    onClick={() => handleUnitChange('meters')}
                    className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap min-h-[40px] ${
                      value.perimeter.unit === 'meters'
                        ? 'bg-white text-stone-900 shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {t.wizard.meters}
                  </button>
                </div>
              </div>

              {/* Quick Acreage Presets */}
              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyPresetFeet(835)}
                  className="tactile-press rounded-lg border border-stone-200 bg-surface px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-brand hover:text-brand min-h-[36px]"
                >
                  {t.wizard.preset1Acre}
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetFeet(1180)}
                  className="tactile-press rounded-lg border border-stone-200 bg-surface px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-brand hover:text-brand min-h-[36px]"
                >
                  {t.wizard.preset2Acre}
                </button>
                <button
                  type="button"
                  onClick={() => applyPresetFeet(1867)}
                  className="tactile-press rounded-lg border border-stone-200 bg-surface px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-brand hover:text-brand min-h-[36px]"
                >
                  {t.wizard.preset5Acre}
                </button>
              </div>

              {(perimeterTouched || touchedSubmit) && !isValidPerimeter && (
                <p
                  role="alert"
                  className="mt-2.5 text-sm font-medium text-red-700"
                >
                  {t.wizard.errorPerimeter}
                </p>
              )}
            </div>
          </section>

          {/* Step 2 Footer Actions (Sticky bottom bar on mobile for thumb reach) */}
          <div className="sticky bottom-0 z-20 -mx-4 px-4 py-3 bg-surface/95 backdrop-blur-sm border-t border-stone-200 sm:static sm:mx-0 sm:px-0 sm:py-0 sm:pt-4 sm:bg-transparent sm:backdrop-blur-none flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="tactile-press inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 hover:bg-stone-50 min-h-[48px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.wizard.prevStep}</span>
            </button>

            <button
              type="button"
              onClick={handleGenerateClick}
              aria-disabled={!canSubmit}
              className={`tactile-press inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm sm:text-base font-semibold min-h-[48px] ${
                canSubmit
                  ? 'bg-brand text-white hover:bg-brand-dark shadow-xs'
                  : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
              }`}
            >
              <span>{t.wizard.generateCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

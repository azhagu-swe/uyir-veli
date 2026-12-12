'use client';

import React from 'react';
import type { Dictionary } from '../../i18n/index.ts';
import type {
  Language,
  PlantRecommendation,
  RecommendationResult,
  RulesConfig,
  UserInput,
} from '../../types/index.ts';
import { formatReportDate } from '../../utils/printExport.ts';
import { BrandLogo } from './BrandLogo.tsx';

interface PrintReportProps {
  lang: Language;
  t: Dictionary;
  input: UserInput;
  result: RecommendationResult;
  rules: RulesConfig;
}

export const PrintReport: React.FC<PrintReportProps> = React.memo(({
  lang,
  t,
  input,
  result,
  rules,
}) => {
  const thinaiMeta = rules.thinais[result.resolved_thinai];
  const allTiers = [result.tiers.outer, result.tiers.core, result.tiers.inner];
  const allRecs: Array<{ tierTitle: string; rec: PlantRecommendation }> = [];

  for (const tier of allTiers) {
    for (const rec of tier.recommendations) {
      allRecs.push({
        tierTitle: lang === 'ta' ? tier.title_ta : tier.title_en,
        rec,
      });
    }
  }

  return (
    <section
      aria-label={t.dashboard.printDocTitle}
      className="hidden print-only bg-white text-black p-0"
    >
      {/* Print Header */}
      <div className="border-b-2 border-black pb-3 mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandLogo className="w-12 h-12 shrink-0" compact monochrome decorative />
          <div>
            <h1 className="text-xl font-bold tracking-tight">
              {t.app.title} ({t.app.subtitle})
            </h1>
            <p className="text-xs mt-0.5">{t.dashboard.printDocTitle}</p>
          </div>
        </div>
        <div className="text-right text-xs tabular-nums">
          <div>
            <strong>{t.dashboard.printDate}:</strong> {formatReportDate(lang)}
          </div>
          <div>
            <strong>{t.dashboard.perimeterLabel}:</strong>{' '}
            {input.perimeter.value.toLocaleString('en-IN')}{' '}
            {input.perimeter.unit === 'feet'
              ? t.dashboard.feetUnit
              : t.dashboard.metersUnit}{' '}
            ({result.perimeter_ft.toLocaleString('en-IN')} {t.dashboard.feetUnit})
          </div>
        </div>
      </div>

      {/* Farmer Input Summary & Resolved Thinai */}
      <div className="border border-black p-3 mb-4 print-break-inside-avoid">
        <h2 className="text-sm font-bold border-b border-black/30 pb-1 mb-2">
          {t.dashboard.printFarmerInputs}
        </h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          <div>
            <strong>{t.wizard.selectedThinai}:</strong>{' '}
            {lang === 'ta' ? thinaiMeta.tamil_name : thinaiMeta.english_name}{' '}
            {result.was_thinai_inferred ? `(${t.dashboard.inferredNote})` : ''}
          </div>
          <div>
            <strong>{t.wizard.soilHeading.replace(/^\d+\.\s*/, '')}:</strong>{' '}
            {t.soils[input.soil].label}
          </div>
          <div>
            <strong>{t.wizard.waterHeading.replace(/^\d+\.\s*/, '')}:</strong>{' '}
            {t.water[input.water].label}
          </div>
          <div>
            <strong>{t.wizard.threatsHeading.split('(')[0].replace(/^\d+\.\s*/, '')}:</strong>{' '}
            {input.threats.map((th) => t.threats[th]).join(', ')}
          </div>
        </div>
        <p className="mt-2 pt-2 border-t border-black/20 text-xs">
          <strong>
            {lang === 'ta'
              ? thinaiMeta.literary_quote_ta
              : thinaiMeta.literary_quote_en}
            :
          </strong>{' '}
          {lang === 'ta'
            ? thinaiMeta.literary_note_ta
            : thinaiMeta.literary_note_en}
        </p>
      </div>

      {/* Critical Safety & Invasive Species Alerts */}
      {result.alerts.length > 0 && (
        <div className="border-2 border-black p-3 mb-4 print-break-inside-avoid">
          <h2 className="text-sm font-bold mb-2">
            ! {t.dashboard.alertsTitle}
          </h2>
          <ul className="space-y-2 text-xs">
            {result.alerts.map((alert) => (
              <li key={alert.alert_id} className="leading-snug">
                <strong>
                  [
                  {alert.severity === 'critical'
                    ? t.dashboard.severityCritical
                    : alert.severity === 'warning'
                      ? t.dashboard.severityWarning
                      : t.dashboard.severityInfo}
                  ] {lang === 'ta' ? alert.title_ta : alert.title_en}:
                </strong>{' '}
                {lang === 'ta' ? alert.description_ta : alert.description_en}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 3-Tier BOM Sourcing Checklist Table */}
      <div className="mb-5 print-break-inside-avoid">
        <h2 className="text-sm font-bold mb-1">{t.dashboard.bomTitle}</h2>
        <p className="text-xs mb-2">{t.dashboard.printChecklistNote}</p>
        <table className="w-full border-collapse border border-black text-xs tabular-nums">
          <thead>
            <tr className="bg-stone-100">
              <th className="border border-black px-2 py-1.5 text-left">
                {t.dashboard.colLayer}
              </th>
              <th className="border border-black px-2 py-1.5 text-left">
                {t.dashboard.colPlant}
              </th>
              <th className="border border-black px-2 py-1.5 text-right">
                {t.dashboard.colSpacing}
              </th>
              <th className="border border-black px-2 py-1.5 text-right">
                {t.dashboard.colRows}
              </th>
              <th className="border border-black px-2 py-1.5 text-right">
                {t.dashboard.colQty}
              </th>
              <th className="border border-black px-2 py-1.5 text-left">
                {t.dashboard.colSeason}
              </th>
              <th className="border border-black px-2 py-1.5 text-center">
                {t.dashboard.colCheck}
              </th>
            </tr>
          </thead>
          <tbody>
            {allRecs.map(({ tierTitle, rec }) => (
              <tr key={rec.plant.plant_id}>
                <td className="border border-black px-2 py-1.5">{tierTitle}</td>
                <td className="border border-black px-2 py-1.5">
                  <div className="font-bold">
                    {lang === 'ta'
                      ? rec.plant.tamil_name
                      : rec.plant.english_name}
                  </div>
                  <div className="italic text-[10px]">
                    {rec.plant.botanical_name}
                  </div>
                </td>
                <td className="border border-black px-2 py-1.5 text-right">
                  {rec.bom.spacing_ft} {t.dashboard.feetUnit}
                </td>
                <td className="border border-black px-2 py-1.5 text-right">
                  {rec.bom.rows}
                </td>
                <td className="border border-black px-2 py-1.5 text-right font-bold">
                  {rec.bom.total_units_needed.toLocaleString('en-IN')}{' '}
                  {lang === 'ta'
                    ? rec.bom.unit_label_ta
                    : rec.bom.unit_label_en}
                </td>
                <td className="border border-black px-2 py-1.5">
                  {rec.plant.planting_method.best_seasons.join(', ')}
                </td>
                <td className="border border-black px-2 py-1.5 text-center text-base">
                  ☐
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Expanded Species Care & Pruning Calendar (Nothing Truncated) */}
      <div className="mb-4">
        <h2 className="text-sm font-bold border-b border-black pb-1 mb-2.5">
          {t.dashboard.layersTitle} & {t.dashboard.calendarTitle}
        </h2>
        <div className="space-y-3">
          {allTiers.map((tier) => (
            <div key={tier.layer} className="print-break-inside-avoid">
              <h3 className="text-xs font-bold uppercase tracking-wide mb-1.5">
                {lang === 'ta' ? tier.title_ta : tier.title_en}
              </h3>
              {tier.is_empty ? (
                <p className="text-xs border border-black/50 p-2">
                  {lang === 'ta'
                    ? tier.empty_fallback_ta
                    : tier.empty_fallback_en}
                </p>
              ) : (
                <div className="space-y-2">
                  {tier.recommendations.map((rec) => (
                    <div
                      key={rec.plant.plant_id}
                      className="border border-black/40 p-2.5 text-xs print-break-inside-avoid"
                    >
                      <div className="font-bold">
                        {lang === 'ta'
                          ? rec.plant.tamil_name
                          : rec.plant.english_name}{' '}
                        <span className="italic font-normal">
                          ({rec.plant.botanical_name})
                        </span>
                      </div>
                      <div className="mt-1">
                        <strong>{t.dashboard.propagation}:</strong>{' '}
                        {lang === 'ta'
                          ? rec.plant.planting_method.propagation_ta
                          : rec.plant.planting_method.propagation_en}
                      </div>
                      <div className="mt-0.5">
                        <strong>{t.dashboard.pruning}:</strong>{' '}
                        {lang === 'ta'
                          ? rec.plant.challenges_and_care.pruning_frequency_ta
                          : rec.plant.challenges_and_care.pruning_frequency_en}{' '}
                        ({t.dashboard.maturity}:{' '}
                        {rec.plant.challenges_and_care.maturity_months}{' '}
                        {t.dashboard.months})
                      </div>
                      <div className="mt-0.5">
                        <strong>{t.dashboard.careWarning}:</strong>{' '}
                        {lang === 'ta'
                          ? rec.plant.challenges_and_care.warning_ta
                          : rec.plant.challenges_and_care.warning_en}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Year-1 Protection & Shade Management Checklist */}
      <div className="border border-black p-3 mb-4 print-break-inside-avoid text-xs space-y-1.5">
        <h2 className="text-sm font-bold mb-1">{t.dashboard.mitigationsTitle}</h2>
        <div>
          <strong>☐ {t.dashboard.yearOneTitle}:</strong>{' '}
          {lang === 'ta'
            ? result.general_mitigations.year_one_protection_ta
            : result.general_mitigations.year_one_protection_en}
        </div>
        <div>
          <strong>☐ {t.dashboard.shadeTitle}:</strong>{' '}
          {lang === 'ta'
            ? result.general_mitigations.shade_management_ta
            : result.general_mitigations.shade_management_en}
        </div>
      </div>

      {/* Print Footer */}
      <footer className="border-t border-black/40 pt-2 text-[10px] flex items-center justify-between">
        <span>{t.dashboard.printFooter}</span>
        <span>CC BY-SA 4.0 / MIT</span>
      </footer>
    </section>
  );
});

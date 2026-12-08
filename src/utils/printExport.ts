import type { Language, RecommendationResult, UserInput } from '../types/index.ts';

/**
 * Triggers native browser A4 Print / Save-as-PDF dialog for high-fidelity
 * Tamil Unicode shaping without external font-subsetting failures.
 */
export function triggerPrintBlueprint(): void {
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print();
  }
}

/**
 * Formats the complete recommendation plan as pretty JSON for researchers,
 * extension workers, and open-source contributors.
 */
export function formatPlanAsJson(
  input: UserInput,
  result: RecommendationResult
): string {
  return JSON.stringify(
    {
      schema_version: '1.0',
      generated_at: new Date().toISOString(),
      input,
      recommendation: result,
    },
    null,
    2
  );
}

/**
 * Formats a localized human-readable date for A4 field reports.
 */
export function formatReportDate(lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}

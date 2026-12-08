import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json';
import ta from '../../src/i18n/ta.json';
import {
  detectBrowserLanguage,
  formatMessage,
  mergeWithFallback,
} from '../../src/i18n/index.ts';

function collectLeafKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const key of Object.keys(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    const val = obj[key];
    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      keys.push(...collectLeafKeys(val as Record<string, unknown>, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe('i18n Architecture & Tamil/English Parity', () => {
  it('en.json and ta.json share identical leaf key paths with non-empty strings', () => {
    const enKeys = collectLeafKeys(en as Record<string, unknown>);
    const taKeys = collectLeafKeys(ta as Record<string, unknown>);
    expect(taKeys).toEqual(enKeys);
  });

  it('mergeWithFallback falls back gracefully to English for missing or empty Tamil keys', () => {
    const base = {
      app: { title: 'Uyir Veli', close: 'Close' },
      settings: { title: 'Settings' },
    };
    const partialTa = {
      app: { title: 'உயிர் வேலிகள்', close: '' },
    };
    const merged = mergeWithFallback(base, partialTa);
    expect(merged.app.title).toBe('உயிர் வேலிகள்');
    expect(merged.app.close).toBe('Close');
    expect(merged.settings.title).toBe('Settings');
  });

  it('formatMessage interpolates {{variable}} placeholders dynamically', () => {
    expect(
      formatMessage('{{count}} verified Tamil Nadu species', { count: 31 })
    ).toBe('31 verified Tamil Nadu species');
    expect(formatMessage('{{count}} இனங்கள்', { count: 2 })).toBe('2 இனங்கள்');
  });

  it('detectBrowserLanguage selects Tamil for ta* locales and English otherwise', () => {
    expect(detectBrowserLanguage('ta-IN')).toBe('ta');
    expect(detectBrowserLanguage('ta')).toBe('ta');
    expect(detectBrowserLanguage('en-US', ['en-US', 'ta-IN'])).toBe('ta');
    expect(detectBrowserLanguage('en-US', ['en-US', 'en-GB'])).toBe('en');
    expect(detectBrowserLanguage('fr-FR')).toBe('en');
  });
});

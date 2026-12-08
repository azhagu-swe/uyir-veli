import en from './en.json';
import ta from './ta.json';
import type { Language } from '../types/index.ts';

export type Dictionary = typeof ta;

export const dictionaries: Record<Language, Dictionary> = {
  ta,
  en,
};

export function getDictionary(lang: Language): Dictionary {
  return dictionaries[lang];
}

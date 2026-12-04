import type { Language } from '../messages.js';

/** The office's UI language (wire type `Language`, kept under its own name here
 *  since most call sites think in "locale", not in the settings message). */
export type Locale = Language;

export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'es';
}

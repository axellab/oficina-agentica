import { createContext, useContext } from 'react';

import { DEFAULT_LOCALE, type Locale } from '../../../core/src/i18n/locale.js';
import { UI_STRINGS } from './strings.js';

/** The current UI language. App.tsx provides it (`I18nContext.Provider value={language}`). */
export const I18nContext = createContext<Locale>(DEFAULT_LOCALE);

function lookup(key: string, locale: Locale): string | undefined {
  const parts = key.split('.');
  let node: unknown = UI_STRINGS;
  for (const part of parts) {
    if (node === null || typeof node !== 'object') return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  if (node === null || typeof node !== 'object') return undefined;
  const leaf = node as Record<string, unknown>;
  const value = leaf[locale];
  if (typeof value === 'string') return value;
  const fallback = leaf[DEFAULT_LOCALE];
  return typeof fallback === 'string' ? fallback : undefined;
}

/**
 * `t(key)` looks up `key` (a dotted path into `strings.ts`'s `UI_STRINGS`,
 * e.g. `'settings.language'`) in the current locale, falling back to English,
 * and to the key itself if neither exists — a typo shows up as visibly wrong
 * text instead of silently disappearing.
 *
 * `locale` is handed back too, for the pure Copy/View functions that build
 * their own sentences per locale instead of reading the dictionary.
 */
export function useT(): { t: (key: string) => string; locale: Locale } {
  const locale = useContext(I18nContext);
  return {
    t: (key: string) => lookup(key, locale) ?? key,
    locale,
  };
}

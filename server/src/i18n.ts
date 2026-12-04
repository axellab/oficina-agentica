import type { StateAdapter } from '../../core/src/adapter.js';
import { DEFAULT_LOCALE, type Locale } from '../../core/src/i18n/locale.js';

/** Same persisted key `clientMessageHandler.ts` uses for the `language` setting. */
export const KEY_LANGUAGE = 'pixel-agents.language';

/** The current UI language for this adapter's namespace, for server-authored prose. */
export function getLocale(adapter: StateAdapter | undefined): Locale {
  return adapter?.getSetting(KEY_LANGUAGE, DEFAULT_LOCALE) ?? DEFAULT_LOCALE;
}

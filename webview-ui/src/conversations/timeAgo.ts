import type { Locale } from '../../../core/src/i18n/locale.js';
import { MONTHS, NOW } from '../components/ui/pixelFont.js';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * How long ago `at` was, as short as a sidebar row needs: "NOW", "5m", "3h",
 * "2d", then the date ("OCT 13", the pixel font's month names). The minutes/
 * hours/days units and month abbreviations are the pixel font's own fixed
 * glyphs (components/ui/pixelFont.ts, out of this area's scope) so they stay
 * as drawn; only the "NOW" word itself is translated (it falls back to plain
 * text in Spanish, since it no longer matches the pixel font's glyph set).
 */
export function timeAgo(at: number, now: number, locale: Locale = 'en'): string {
  const ago = Math.max(0, now - at);
  if (ago < MINUTE) return locale === 'es' ? 'YA' : NOW;
  if (ago < HOUR) return `${Math.floor(ago / MINUTE)}m`;
  if (ago < DAY) return `${Math.floor(ago / HOUR)}h`;
  if (ago < 7 * DAY) return `${Math.floor(ago / DAY)}d`;
  const date = new Date(at);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

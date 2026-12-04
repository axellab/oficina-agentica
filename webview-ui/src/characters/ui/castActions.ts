/** What the roster's buttons do, shared by the desktop pane, the phone dock and the header. */

import {
  type CharacterProfile,
  MAX_CHARACTER_PROFILES,
} from '../../../../core/src/characterProfiles.js';
import { newProfile, randomize } from '../../../../core/src/characters/profiles.js';
import type { Locale } from '../../../../core/src/i18n/locale.js';
import { useT } from '../../i18n/I18nContext.js';
import { isBrowserRuntime } from '../../runtime.js';
import { castStore } from '../castStore.js';
import { fileBaseName, parseConfigFile, rosterFileNames } from '../profiles.js';
import { pickFiles, saveFile, sheetPng, zipFiles } from './files.js';
import { type Studio, useStudio } from './studio.js';

export interface CastActions {
  add: () => void;
  addRandom: () => void;
  duplicate: () => void;
  randomizeCurrent: () => void;
  remove: (index: number) => void;
  savePng: () => Promise<void>;
  saveConfig: () => Promise<void>;
  /** Ask for .json config files and add their characters. */
  loadConfigs: () => void;
  saveRoster: () => Promise<void>;
}

/** "Saved x.png." once a file lands, in natural word order per locale. */
export function savedMessage(locale: Locale, filename: string): string {
  return locale === 'es' ? `Se guardó ${filename}.` : `Saved ${filename}.`;
}

/** "The roster holds at most N characters.", the full-roster refusal. */
function rosterFullMessage(locale: Locale, max: number): string {
  return locale === 'es'
    ? `El elenco tiene como máximo ${max} personajes.`
    : `The roster holds at most ${max} characters.`;
}

/** "3 characters" / "1 character", in natural word order per locale. */
function countCharacters(locale: Locale, n: number): string {
  const word =
    n === 1
      ? locale === 'es'
        ? 'personaje'
        : 'character'
      : locale === 'es'
        ? 'personajes'
        : 'characters';
  return `${n} ${word}`;
}

/** The current studio's roster actions. */
export const useCastActions = (): CastActions => {
  const { locale } = useT();
  return castActions(useStudio(), locale);
};

export function castActions(studio: Studio, locale: Locale = 'en'): CastActions {
  const { renderer, cast, profile, setTab, status } = studio;
  // the browser downloads at once; VS Code shows its own save dialog and notice
  const saved = (filename: string) => {
    if (isBrowserRuntime) status(savedMessage(locale, filename), 'ok');
  };
  const full = rosterFullMessage(locale, MAX_CHARACTER_PROFILES);
  /** Add to the cast; false (and says so) when the roster is full. */
  const addOne = (p: CharacterProfile, at?: number) => {
    if (castStore.add([p], at)) return true;
    status(full, 'err');
    return false;
  };
  const loadConfigs = async (files: File[]) => {
    const added: CharacterProfile[] = [];
    const bad: string[] = [];
    for (const file of files) {
      const profiles = parseConfigFile(renderer.wardrobe, await file.text(), file.name);
      if (profiles) added.push(...profiles);
      else bad.push(file.name);
    }
    const loaded = castStore.add(added);
    const count = (n: number) => countCharacters(locale, n);
    if (bad.length) {
      const names = bad.join(', ');
      status(
        locale === 'es'
          ? `No se pudo leer ${names} como configuración de personaje.`
          : `Could not read ${names} as a character config.`,
        'err',
      );
    } else if (loaded < added.length) {
      const leftOut = added.length - loaded;
      status(
        locale === 'es'
          ? `${full} Se cargaron ${count(loaded)}, se dejaron fuera ${leftOut}.`
          : `${full} Loaded ${count(loaded)}, left out ${leftOut}.`,
        'err',
      );
    } else if (loaded) {
      status(locale === 'es' ? `Se cargaron ${count(loaded)}.` : `Loaded ${count(loaded)}.`, 'ok');
    }
  };
  return {
    add: () => {
      if (addOne(newProfile())) setTab('body');
    },
    addRandom: () => {
      const p = newProfile();
      randomize(renderer, p);
      if (addOne(p)) setTab('body');
    },
    duplicate: () => {
      const copy = structuredClone(profile);
      copy.name = `${copy.name || 'Copy'} 2`;
      addOne(copy, cast.current + 1);
    },
    randomizeCurrent: () => studio.edit((p) => randomize(renderer, p)),
    remove: (index) => castStore.remove(index),
    savePng: async () => {
      const filename = `${fileBaseName(profile, cast.current)}.png`;
      await saveFile(filename, await sheetPng(renderer.sheet(profile)));
      saved(filename);
    },
    saveConfig: async () => {
      const filename = `${fileBaseName(profile, cast.current)}.json`;
      await saveFile(
        filename,
        new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' }),
      );
      saved(filename);
    },
    loadConfigs: () =>
      pickFiles('.json,application/json', true, (files) => void loadConfigs(files)),
    saveRoster: async () => {
      // each character's sheet and config, named after it (char_N when unnamed)
      const names = rosterFileNames(cast.profiles);
      const files = (
        await Promise.all(
          cast.profiles.map(async (p, i) => [
            {
              name: `${names[i]}.png`,
              data: new Uint8Array(await (await sheetPng(renderer.sheet(p))).arrayBuffer()),
            },
            {
              name: `${names[i]}.json`,
              data: new TextEncoder().encode(JSON.stringify(p, null, 2)),
            },
          ]),
        )
      ).flat();
      const filename = 'pixel-agents-characters.zip';
      await saveFile(filename, zipFiles(files));
      saved(filename);
    },
  };
}

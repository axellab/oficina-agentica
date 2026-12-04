/**
 * The pixel editor's Item section: the edited piece as a PNG (export, import) and as a
 * wardrobe item of its own (save as new, delete). Files are the piece alone, uncoloured,
 * all 24 frames in the sheet layout: the same form as the wardrobe's own art. A sheet from
 * before the seated frame (112x96) still imports: its seated frame is derived.
 */

import { useState } from 'react';

import { decodeSheet, SHEET_H, SHEET_W } from '../../../../core/src/characters/sheet.js';
import { partLabel } from '../../../../core/src/characters/wardrobe.js';
import type { Locale } from '../../../../core/src/i18n/locale.js';
import { isItemId, MAX_WARDROBE_ITEMS } from '../../../../core/src/wardrobeItems.js';
import { useT } from '../../i18n/I18nContext.js';
import { castStore, registerItemArt } from '../castStore.js';
import {
  importPieceSheet,
  itemFrom,
  itemPieceOf,
  pieceName,
  pieceSheet,
  wearNewItem,
} from '../items.js';
import { decodePng } from '../loadWardrobe.js';
import { fileBaseName } from '../profiles.js';
import { ArmedButton } from './ArmedButton.js';
import { savedMessage } from './castActions.js';
import { pickFiles, saveFile, sheetPng, sheetPngBase64 } from './files.js';
import { useStudio } from './studio.js';

/** A piece sheet's size mismatch error, naming what was given and what is wanted. */
function sheetSizeMismatch(locale: Locale, fileName: string, w: number, h: number): string {
  return locale === 'es'
    ? `${fileName} mide ${w}×${h}. Una hoja de pieza mide ${SHEET_W}×${SHEET_H}.`
    : `${fileName} is ${w}×${h}. A piece sheet is ${SHEET_W}×${SHEET_H}.`;
}

/** "Loaded x.png into Hat." once an import lands. */
function loadedIntoMessage(locale: Locale, fileName: string, pieceLabel: string): string {
  return locale === 'es'
    ? `Se cargó ${fileName} en ${pieceLabel}.`
    : `Loaded ${fileName} into ${pieceLabel}.`;
}

/** "Could not read x.png as a PNG." when an import fails to decode. */
function couldNotReadPng(locale: Locale, fileName: string): string {
  return locale === 'es'
    ? `No se pudo leer ${fileName} como PNG.`
    : `Could not read ${fileName} as a PNG.`;
}

/** "The wardrobe holds at most N items of your own." once it is full. */
function wardrobeFullMessage(locale: Locale, max: number): string {
  return locale === 'es'
    ? `El guardarropa tiene como máximo ${max} artículos propios.`
    : `The wardrobe holds at most ${max} items of your own.`;
}

/** "Added Hat 2. Save to keep it." once a new item is saved. */
function addedItemMessage(locale: Locale, label: string): string {
  return locale === 'es'
    ? `Se agregó ${label}. Guarda para conservarlo.`
    : `Added ${label}. Save to keep it.`;
}

/** The Item section's closing note, naming the sheet's fixed size. */
function pieceNoteText(locale: Locale, w: number, h: number): string {
  return locale === 'es'
    ? `Un PNG contiene solo esta pieza, sin colorear, con todos los fotogramas en el formato de la hoja (${w}×${h}). Importar uno reemplaza las ediciones de este personaje en la pieza. Un artículo nuevo se agrega al guardarropa de todos los personajes.`
    : `A PNG holds this piece alone, uncoloured, every frame in the sheet layout (${w}×${h}). Importing one replaces this character’s edits to the piece. A new item joins the wardrobe for every character.`;
}

export function ItemTools() {
  const { renderer, profile, editor, cast, status, phone } = useStudio();
  const { t, locale } = useT();
  const pix = editor!.pix;
  const piece = itemPieceOf(pix);
  const worn = piece ? profile[piece] : undefined;
  const wornLabel = piece ? partLabel(renderer.wardrobe, piece, worn) : '';
  // keyed by the worn part, so the name starts over when it changes
  return (
    <ItemSection
      key={`${pix}:${worn ?? ''}`}
      defaultName={piece && worn ? `${wornLabel} 2` : ''}
      canSaveItem={!!piece && !!worn}
      custom={isItemId(worn) ? worn! : null}
      customLabel={wornLabel}
      onExport={async () => {
        const sheet = pieceSheet(renderer, profile, pix);
        if (!sheet) return;
        const filename = `${fileBaseName(profile, cast.current)}-${pieceName(renderer, profile, pix)}.png`;
        await saveFile(filename, await sheetPng(sheet));
        status(savedMessage(locale, filename), 'ok');
      }}
      onImport={() =>
        pickFiles('.png,image/png', false, ([file]) => {
          if (!file) return;
          const url = URL.createObjectURL(file);
          void decodePng(url)
            .then((img) => {
              const sheet = decodeSheet(img);
              if (!sheet) {
                status(sheetSizeMismatch(locale, file.name, img.width, img.height), 'err');
                return;
              }
              castStore.update((p) => importPieceSheet(renderer, p, pix, sheet), editor!.frame);
              status(loadedIntoMessage(locale, file.name, pieceName(renderer, profile, pix)), 'ok');
            })
            .catch(() => status(couldNotReadPng(locale, file.name), 'err'))
            .finally(() => URL.revokeObjectURL(url));
        })
      }
      onSaveItem={(name) => {
        if (!piece) return;
        const sheet = pieceSheet(renderer, profile, pix);
        if (!sheet) return;
        const data = new Uint8ClampedArray(sheet);
        const item = itemFrom(renderer, profile, piece, name, sheetPngBase64(data));
        if (!item) return;
        registerItemArt(item.id, data);
        if (!castStore.addItem(item, (p) => wearNewItem(p, item))) {
          status(wardrobeFullMessage(locale, MAX_WARDROBE_ITEMS), 'err');
          return;
        }
        status(addedItemMessage(locale, item.label), 'ok');
      }}
      onDelete={(id) => castStore.removeItem(id)}
      phone={phone}
      t={t}
      locale={locale}
    />
  );
}

function ItemSection(props: {
  defaultName: string;
  canSaveItem: boolean;
  custom: string | null;
  customLabel: string;
  onExport: () => Promise<void>;
  onImport: () => void;
  onSaveItem: (name: string) => void;
  onDelete: (id: string) => void;
  phone: boolean;
  t: (key: string) => string;
  locale: Locale;
}) {
  const [name, setName] = useState(props.defaultName);
  const { t } = props;
  return (
    <div className="chv-ed-item">
      <h3>{t('characters.itemHeading')}</h3>
      <div className="chv-toolrow">
        <button type="button" className="chv-tool" onClick={() => void props.onExport()}>
          {t('characters.exportPngButton')}
        </button>
        <button type="button" className="chv-tool" onClick={props.onImport}>
          {t('characters.importPngButton')}
        </button>
      </div>
      {props.canSaveItem && (
        <form
          className="chv-ed-item-new"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) props.onSaveItem(name);
          }}
        >
          <input
            value={name}
            maxLength={64}
            aria-label={t('characters.newItemNameAriaLabel')}
            placeholder={t('characters.itemNamePlaceholder')}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="chv-tool" disabled={!name.trim()}>
            {t('characters.saveAsNewItem')}
          </button>
        </form>
      )}
      {props.custom && (
        <div className="chv-toolrow">
          <ArmedButton
            className="chv-tool"
            label={`${t('characters.delete')} ${props.customLabel}`}
            confirmLabel={
              props.phone ? t('characters.tapAgain') : t('characters.clickAgainDeleteEverywhere')
            }
            onConfirm={() => props.onDelete(props.custom!)}
          />
        </div>
      )}
      <p className="chv-note">{pieceNoteText(props.locale, SHEET_W, SHEET_H)}</p>
    </div>
  );
}

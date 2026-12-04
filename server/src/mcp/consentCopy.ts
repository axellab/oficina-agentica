/**
 * The Pixel Office MCP's consent copy: the Intro step and the Settings
 * confirm show exactly this (served in officeMcpConsentRequest /
 * officeMcpStatus, never duplicated in the webview). Name it "Pixel Agents
 * Office MCP" in full, "Pixel Office MCP" short — never "Office MCP".
 *
 * Each piece is a function of the user's `locale`, same rule as the hooks
 * consent copy (consentCopy.ts, hook/claude): `locale === 'es'` picks the
 * Spanish branch, everything else is English.
 */

import type { Locale } from '../../../core/src/i18n/locale.js';

export function OFFICE_MCP_HEADLINE(locale: Locale): string {
  return locale === 'es' ? 'Agentes que usan la oficina' : 'Agents that use the office';
}

/** The Intro's checkbox line; the full terms are OFFICE_MCP_DISCLOSURE, behind "Read more". */
export function OFFICE_MCP_SUMMARY(locale: Locale): string {
  if (locale === 'es') {
    return 'Los agentes que lances aquí pueden ver y modificar la oficina, y trabajar entre sí.';
  }
  return 'Agents you launch here can see and change the office, and work with each other.';
}

export function OFFICE_MCP_DISCLOSURE(locale: Locale): string {
  if (locale === 'es') {
    return (
      'Los agentes que lances aquí reciben el Pixel Agents Office MCP, con una clave propia que termina con ' +
      'ellos: pueden ver la oficina y sus agentes, editar el diseño, lanzar y cerrar agentes, leer o escribir ' +
      'en las terminales de otros agentes, y abrir, leer y escribir en shells de PC (terminales comunes de ' +
      'esta máquina). No se escribe nada en ~/.claude, y las confirmaciones de permisos de Claude Code siguen ' +
      'aplicando. Desactívalo o hazlo de solo lectura en Configuración.'
    );
  }
  return (
    'Agents you launch here get the Pixel Agents Office MCP, with a key of their own that ends ' +
    'with them: they can see the office and its agents, edit the layout, launch and close agents, ' +
    'read or type into other agents’ terminals, and open, read and type into PC shells (plain ' +
    'terminals on this machine). Nothing is written to ~/.claude, and Claude ' +
    'Code’s permission prompts still apply. Turn it off or make it read-only in Settings.'
  );
}

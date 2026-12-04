/**
 * Spanish translations for furniture manifest text: the `name`/`label` fields
 * and `interactive.label.lines[]` templates (placeholders like `{agent}` /
 * `{panel}` kept verbatim) from the furniture manifests
 * (webview-ui/public/assets/furniture/*\/manifest.json), keyed by the exact
 * English text as it appears there. Consulted by pieceRules.ts's pieceLabel
 * and the webview's FurnitureLabel; a key missing here falls back to its
 * English text unchanged.
 */

export const FURNITURE_LABELS_ES: Record<string, string> = {
  Bin: 'Basurero',
  Bookshelf: 'Librero',
  Cactus: 'Cactus',
  Clock: 'Reloj',
  Coffee: 'Café',
  'Coffee Table': 'Mesa de centro',
  'Cushioned Bench': 'Banco acolchado',
  'Cushioned Chair': 'Silla acolchada',
  Desk: 'Escritorio',
  'Double Bookshelf': 'Librero doble',
  'Hanging Plant': 'Planta colgante',
  'Large Painting': 'Cuadro grande',
  'Large Plant': 'Planta grande',
  PC: 'PC',
  Plant: 'Planta',
  Pot: 'Maceta',
  'Small Painting': 'Cuadro pequeño',
  'Small Table': 'Mesa pequeña',
  Sofa: 'Sofá',
  Table: 'Mesa',
  Whiteboard: 'Pizarrón blanco',
  'Wooden Bench': 'Banco de madera',
  'Wooden Chair': 'Silla de madera',
  'Shell in {panel}': 'Terminal en {panel}',
  '{agent} works here': '{agent} trabaja aquí',
  Free: 'Libre',
};

/** Tune names: a retro sci-fi city whose office has drifted into orbit. */

import type { Locale } from '../../../core/src/i18n/locale.js';
import type { MoodKey } from './moods.js';
import type { Rng } from './rng.js';

const STARS = [
  'Nova',
  'Vega',
  'Lyra',
  'Kepler',
  'Orion',
  'Tycho',
  'Halley',
  'Juno',
  'Cygnus',
  'Aster',
  'Nimbus',
  'Polaris',
  'Echo',
  'Helix',
  'Zephyr',
];
const STARS_ES = [
  'Nova',
  'Vega',
  'Lira',
  'Kepler',
  'Orión',
  'Tycho',
  'Halley',
  'Juno',
  'Cygnus',
  'Aster',
  'Nimbus',
  'Polaris',
  'Eco',
  'Hélix',
  'Céfiro',
];
const TOWN_ADJ = [
  'Neon',
  'Pastel',
  'Chrome',
  'Sunny',
  'Pixel',
  'Velvet',
  'Lucky',
  'Mint',
  'Cosmo',
  'Lumen',
  'Solar',
  'Retro',
  'Candy',
  'Halcyon',
  'Cobalt',
  'Amber',
];
const TOWN_ADJ_ES = [
  'Neón',
  'Pastel',
  'Cromado',
  'Soleado',
  'Píxel',
  'Terciopelo',
  'Afortunado',
  'Menta',
  'Cósmico',
  'Lumen',
  'Solar',
  'Retro',
  'Dulce',
  'Apacible',
  'Cobalto',
  'Ámbar',
];
const TOWN_PLACES = [
  'Plaza',
  'Atrium',
  'Lobby',
  'Arcade',
  'Commons',
  'Café',
  'Concourse',
  'Promenade',
  'Terrace',
  'Breakroom',
  'Market',
  'Hub',
  'Courtyard',
  'Lounge',
  'Greenhouse',
];
const TOWN_PLACES_ES = [
  'Plaza',
  'Atrio',
  'Lobby',
  'Galería',
  'Zona Común',
  'Café',
  'Vestíbulo',
  'Paseo',
  'Terraza',
  'Sala de Descanso',
  'Mercado',
  'Centro',
  'Patio',
  'Salón',
  'Invernadero',
];
const ROUTE_WAYS = [
  'Monorail',
  'Skyway',
  'Data Highway',
  'Hyperlane',
  'Elevator',
  'Tram Line',
  'Shuttle Run',
  'Fiber Tunnel',
  'Conveyor',
  'Maglev',
  'Overpass',
  'Service Duct',
  'Air Lock',
  'Starlane',
];
const ROUTE_WAYS_ES = [
  'Monorriel',
  'Vía Aérea',
  'Autopista de Datos',
  'Hiperruta',
  'Elevador',
  'Línea de Tranvía',
  'Ruta del Transbordador',
  'Túnel de Fibra',
  'Cinta Transportadora',
  'Maglev',
  'Paso Elevado',
  'Conducto de Servicio',
  'Esclusa de Aire',
  'Ruta Estelar',
];
const ROUTE_TO = [
  'Orbit',
  'the Mainframe',
  'the Top Floor',
  'Sector 9',
  'the Stars',
  'the Next Level',
  'Moonbase',
  'the Core',
  'the Archive',
  'Lobby Zero',
  'the Edge',
  'Headquarters',
];
const ROUTE_TO_ES = [
  'la Órbita',
  'el Mainframe',
  'el Último Piso',
  'el Sector 9',
  'las Estrellas',
  'el Siguiente Nivel',
  'la Base Lunar',
  'el Núcleo',
  'el Archivo',
  'el Lobby Cero',
  'el Límite',
  'la Central',
];
const LAB_PLACES = [
  'Mainframe',
  'Reactor',
  'Holo Lab',
  'Cryo Vault',
  'Server Spire',
  'Signal Room',
  'Data Core',
  'Clone Bay',
  'Circuit Garden',
  'Prototype Bay',
  'Copy Chamber',
  'Logic Gate',
  'Memory Bank',
  'Plasma Lab',
  'Robot Workshop',
  'Synth Lab',
];
const LAB_PLACES_ES = [
  'Mainframe',
  'Reactor',
  'Laboratorio Holográfico',
  'Bóveda Criogénica',
  'Torre de Servidores',
  'Sala de Señales',
  'Núcleo de Datos',
  'Bahía de Clones',
  'Jardín de Circuitos',
  'Bahía de Prototipos',
  'Cámara de Copiado',
  'Puerta Lógica',
  'Banco de Memoria',
  'Laboratorio de Plasma',
  'Taller de Robots',
  'Laboratorio Synth',
];
const LAB_TAGS = [
  'Protocol',
  'Build',
  'Unit',
  'Module',
  'Firmware',
  'Experiment',
  'Program',
  'Patch',
];
const LAB_TAGS_ES = [
  'Protocolo',
  'Compilación',
  'Unidad',
  'Módulo',
  'Firmware',
  'Experimento',
  'Programa',
  'Parche',
];
const NIGHT_PLACES = [
  'Moonbase Lobby',
  'Starlit Server Room',
  'Empty Concourse',
  'Orbital Breakroom',
  'Silent Mainframe',
  'Dim Arcade',
  'Sleeping Spire',
  'Last Shuttle',
  'Night Tram',
  'Observation Deck',
  'Quiet Terminal',
  'Rooftop Antenna',
  'Vending Machine Glow',
  'Blue Monitor',
];
const NIGHT_PLACES_ES = [
  'Lobby de la Base Lunar',
  'Sala de Servidores Estrellada',
  'Vestíbulo Vacío',
  'Sala de Descanso Orbital',
  'Mainframe Silencioso',
  'Arcade Tenue',
  'Torre Dormida',
  'Último Transbordador',
  'Tranvía Nocturno',
  'Cubierta de Observación',
  'Terminal Silenciosa',
  'Antena en la Azotea',
  'Brillo de la Máquina Expendedora',
  'Monitor Azul',
];
const NIGHT_MODES = [
  'Standby',
  'Sleep Mode',
  'Low Power',
  'Screensaver',
  'Night Cycle',
  'Idle Loop',
  'Dim Mode',
  'Starlight Mode',
];
const NIGHT_MODES_ES = [
  'Espera',
  'Modo de Reposo',
  'Bajo Consumo',
  'Protector de Pantalla',
  'Ciclo Nocturno',
  'Bucle en Espera',
  'Modo Tenue',
  'Modo Luz de Estrellas',
];
const NIGHT_OF = [
  'Stars',
  'Satellites',
  'Fireflies',
  'Monitors',
  'Neon',
  'Static',
  'Comets',
  'Moonlight',
];
const NIGHT_OF_ES = [
  'Estrellas',
  'Satélites',
  'Luciérnagas',
  'Monitores',
  'Neón',
  'Estática',
  'Cometas',
  'Luz de Luna',
];

const ORBIT_PLACES = [
  'Space Station',
  'Satellite',
  'Docking Bay',
  'Solar Array',
  'Zero-G Lounge',
  'Ring Station',
  'Star Elevator',
  'Comet Trail',
  'Lunar Office',
  'Orbital Atrium',
  'Gravity Well',
  'Launch Window',
];
const ORBIT_PLACES_ES = [
  'Estación Espacial',
  'Satélite',
  'Bahía de Acoplamiento',
  'Panel Solar',
  'Salón de Gravedad Cero',
  'Estación Anular',
  'Elevador Estelar',
  'Estela de Cometa',
  'Oficina Lunar',
  'Atrio Orbital',
  'Pozo de Gravedad',
  'Ventana de Lanzamiento',
];
const RAIN_ON = [
  'Skylight',
  'Monorail',
  'Dome',
  'Neon Sign',
  'Window',
  'Rooftop Antenna',
  'Concourse',
  'Glass Tower',
  'Solar Panels',
  'Arcade Awning',
];
const RAIN_ON_ES = [
  'Tragaluz',
  'Monorriel',
  'Cúpula',
  'Letrero de Neón',
  'Ventana',
  'Antena en la Azotea',
  'Vestíbulo',
  'Torre de Cristal',
  'Paneles Solares',
  'Toldo del Arcade',
];
const RAIN_WEATHER = ['Drizzle', 'Rain', 'Mist', 'Showers', 'Fog', 'Downpour'];
const RAIN_WEATHER_ES = ['Llovizna', 'Lluvia', 'Neblina', 'Chubascos', 'Niebla', 'Aguacero'];
const RAIN_PLACES = [
  'Wet Neon',
  'Umbrella Lobby',
  'Puddle Plaza',
  'Foggy Terminal',
  'Rainy Breakroom',
  'Misty Concourse',
  'Dripping Mainframe',
  'Storm Window',
];
const RAIN_PLACES_ES = [
  'Neón Mojado',
  'Lobby de Paraguas',
  'Plaza de Charcos',
  'Terminal con Niebla',
  'Sala de Descanso Lluviosa',
  'Vestíbulo Nebuloso',
  'Mainframe Goteando',
  'Ventana de Tormenta',
];
const DAWN_WORDS = [
  'Boot Sequence',
  'Morning Shift',
  'Coffee Protocol',
  'First Shuttle',
  'Wake-Up Call',
  'Power On',
  'Daybreak Terminal',
  'Early Tram',
  'Sunrise Lobby',
  'Morning Briefing',
];
const DAWN_WORDS_ES = [
  'Secuencia de Arranque',
  'Turno Matutino',
  'Protocolo del Café',
  'Primer Transbordador',
  'Llamada de Despertar',
  'Encendido',
  'Terminal del Amanecer',
  'Tranvía Madrugador',
  'Lobby del Amanecer',
  'Reunión Matutina',
];
const ARCADE_WORDS = [
  'Insert Coin',
  'High Score',
  'Bonus Round',
  'Power-Up',
  'Extra Life',
  'Warp Zone',
  'Boss Rush',
  'Combo Breaker',
  'Player Two',
  'Press Start',
];
const ARCADE_WORDS_ES = [
  'Inserta Moneda',
  'Puntaje Alto',
  'Ronda de Bono',
  'Mejora de Poder',
  'Vida Extra',
  'Zona de Warp',
  'Carrera de Jefes',
  'Rompe Combos',
  'Jugador Dos',
  'Presiona Start',
];

const letter = (r: Rng) => String.fromCharCode(65 + r.int(0, 25));

/** Draws one index from `en` (same cost as `r.pick`) and reads it from `en`
 *  or its same-length, same-order `es` counterpart: every locale names the
 *  same conceptual pick, just in its own words. */
function pick<T>(r: Rng, en: readonly T[], es: readonly T[], locale: Locale): T {
  return (locale === 'es' ? es : en)[r.int(0, en.length - 1)];
}

/** Each mood's name patterns, weighted. `locale` only selects the words (and,
 *  for a few patterns, the English/Spanish word order); the English branch's
 *  draws are exactly the pinned test's, so the default locale's names never move. */
const NAME_PATTERNS: Record<MoodKey, Array<[(r: Rng, locale: Locale) => string, number]>> = {
  town: [
    [
      (r, locale) => {
        const adj = pick(r, TOWN_ADJ, TOWN_ADJ_ES, locale);
        const place = pick(r, TOWN_PLACES, TOWN_PLACES_ES, locale);
        return locale === 'es' ? `${place} ${adj}` : `${adj} ${place}`;
      },
      3,
    ],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        const place = pick(r, TOWN_PLACES, TOWN_PLACES_ES, locale);
        return locale === 'es' ? `${place} ${star}` : `${star} ${place}`;
      },
      2,
    ],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `Ciudad ${star}` : `${star} City`;
      },
      1,
    ],
    [
      (r, locale) => {
        const n = r.int(2, 99);
        const place = pick(r, TOWN_PLACES, TOWN_PLACES_ES, locale);
        return locale === 'es' ? `Piso ${n} ${place}` : `Floor ${n} ${place}`;
      },
      1,
    ],
  ],
  route: [
    [
      (r, locale) => {
        const n = r.int(1, 99);
        return locale === 'es' ? `Ruta ${n}` : `Route ${n}`;
      },
      1,
    ],
    [
      (r, locale) => {
        const way = pick(r, ROUTE_WAYS, ROUTE_WAYS_ES, locale);
        const to = pick(r, ROUTE_TO, ROUTE_TO_ES, locale);
        return locale === 'es' ? `${way} hacia ${to}` : `${way} to ${to}`;
      },
      3,
    ],
    [
      (r, locale) => {
        const way = pick(r, ROUTE_WAYS, ROUTE_WAYS_ES, locale);
        return `${way} ${r.int(1, 99)}`;
      },
      1,
    ],
    [(r) => `Sector ${r.int(1, 12)}-${letter(r)}`, 1],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        const way = pick(r, ROUTE_WAYS, ROUTE_WAYS_ES, locale);
        return `${star} ${way}`;
      },
      2,
    ],
  ],
  lab: [
    [(r, locale) => `${pick(r, LAB_PLACES, LAB_PLACES_ES, locale)} ${letter(r)}`, 2],
    [(r, locale) => `${pick(r, LAB_TAGS, LAB_TAGS_ES, locale)} ${r.int(1, 99)}`, 1],
    [
      (r, locale) => `${pick(r, LAB_PLACES, LAB_PLACES_ES, locale)} ${r.int(2, 9)}.${r.int(0, 9)}`,
      1,
    ],
    [
      (r, locale) => {
        const place = pick(r, LAB_PLACES, LAB_PLACES_ES, locale);
        return locale === 'es' ? `${place} Central` : `The ${place}`;
      },
      2,
    ],
  ],
  night: [
    [(r, locale) => pick(r, NIGHT_PLACES, NIGHT_PLACES_ES, locale), 3],
    [(r, locale) => pick(r, NIGHT_MODES, NIGHT_MODES_ES, locale), 1],
    [(r, locale) => `${pick(r, NIGHT_PLACES, NIGHT_PLACES_ES, locale)}, ${r.int(1, 4)} AM`, 2],
    [
      (r, locale) => {
        const of = pick(r, NIGHT_OF, NIGHT_OF_ES, locale);
        return locale === 'es' ? `Ciudad de ${of}` : `City of ${of}`;
      },
      2,
    ],
    [
      (r, locale) =>
        `${pick(r, NIGHT_MODES, NIGHT_MODES_ES, locale)}: ${pick(r, STARS, STARS_ES, locale)}`,
      1,
    ],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `${star} de Noche` : `${star} After Dark`;
      },
      1,
    ],
  ],
  orbit: [
    [(r, locale) => pick(r, ORBIT_PLACES, ORBIT_PLACES_ES, locale), 2],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `Estación ${star}` : `${star} Station`;
      },
      1,
    ],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `Flotando Junto a ${star}` : `Drifting Past ${star}`;
      },
      2,
    ],
    [
      (r, locale) => {
        const l = letter(r);
        return locale === 'es' ? `Órbita Baja ${l}` : `Low Orbit ${l}`;
      },
      1,
    ],
    [
      (r, locale) =>
        `${pick(r, ORBIT_PLACES, ORBIT_PLACES_ES, locale)} ${pick(r, STARS, STARS_ES, locale)}`,
      2,
    ],
  ],
  rain: [
    [
      (r, locale) => {
        const on = pick(r, RAIN_ON, RAIN_ON_ES, locale);
        return locale === 'es' ? `Lluvia sobre ${on}` : `Rain on the ${on}`;
      },
      3,
    ],
    [
      (r, locale) => {
        const w = pick(r, RAIN_WEATHER, RAIN_WEATHER_ES, locale);
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `${w} Sobre ${star}` : `${w} Over ${star}`;
      },
      2,
    ],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `${star} Bajo la Lluvia` : `${star} in the Rain`;
      },
      1,
    ],
    [(r, locale) => pick(r, RAIN_PLACES, RAIN_PLACES_ES, locale), 2],
    [
      (r, locale) => {
        const w = pick(r, RAIN_WEATHER, RAIN_WEATHER_ES, locale);
        const n = r.int(2, 99);
        return locale === 'es' ? `${w} en el Piso ${n}` : `${w} on Floor ${n}`;
      },
      1,
    ],
  ],
  dawn: [
    [(r, locale) => pick(r, DAWN_WORDS, DAWN_WORDS_ES, locale), 2],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `Primera Luz en ${star}` : `First Light on ${star}`;
      },
      2,
    ],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `Amanecer en ${star}` : `${star} Sunrise`;
      },
      1,
    ],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `Buenos Días, ${star}` : `Good Morning, ${star}`;
      },
      1,
    ],
    [
      (r, locale) => {
        const n = r.int(1, 12);
        return locale === 'es' ? `Amanecer Sobre el Sector ${n}` : `Sunrise Over Sector ${n}`;
      },
      1,
    ],
  ],
  arcade: [
    [(r, locale) => pick(r, ARCADE_WORDS, ARCADE_WORDS_ES, locale), 2],
    [
      (r, locale) => {
        const a = r.int(1, 9);
        const b = r.int(1, 4);
        return locale === 'es' ? `Etapa ${a}-${b}` : `Stage ${a}-${b}`;
      },
      2,
    ],
    [
      (r, locale) => {
        const star = pick(r, STARS, STARS_ES, locale);
        return locale === 'es' ? `Zona ${star}` : `${star} Zone`;
      },
      2,
    ],
    [
      (r, locale) => {
        const adj = pick(r, TOWN_ADJ, TOWN_ADJ_ES, locale);
        return locale === 'es' ? `Galaxia ${adj}` : `${adj} Galaxy`;
      },
      1,
    ],
    [
      (r, locale) => {
        const n = r.int(1, 99);
        return locale === 'es' ? `Nivel ${n}` : `Level ${n}`;
      },
      1,
    ],
  ],
};

/** The tune's name, drawn from `r` (the composer draws it last). Defaults to
 *  English so existing callers (and the pinned-tune test) are unaffected. */
export function tuneName(r: Rng, mood: MoodKey, locale: Locale = 'en'): string {
  return r.weighted(NAME_PATTERNS[mood])(r, locale);
}

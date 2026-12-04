interface LocalizedText {
  en: string;
  es: string;
}

interface ChangelogSection {
  title: LocalizedText;
  items: LocalizedText[];
}

interface ChangelogContributor {
  name: string;
  url: string;
  description: LocalizedText;
}

interface ChangelogEntry {
  version: string;
  sections: ChangelogSection[];
  contributors: ChangelogContributor[];
}

/** Extract "major.minor" from a semver string (e.g. "1.1.1" → "1.1") */
export function toMajorMinor(version: string): string {
  const parts = version.split('.');
  return parts.length >= 2 ? `${parts[0]}.${parts[1]}` : version;
}

export const CHANGELOG_REPO_URL = 'https://github.com/pixel-agents-hq/pixel-agents';

export { DISCORD_INVITE_URL } from '../../core/src/constants.js';

export const changelogEntries: ChangelogEntry[] = [
  {
    version: '1.6',
    sections: [
      {
        title: { en: 'Features', es: 'Novedades' },
        items: [
          {
            en: 'Characters: design your cast with a wardrobe, colours, a pixel editor and custom items',
            es: 'Personajes: diseña tu elenco con vestuario, colores, un editor de píxeles y objetos personalizados',
          },
          {
            en: 'Launch as a character from the roster, and give each Directory its default characters',
            es: 'Lanza agentes como un personaje del elenco, y define los personajes predeterminados de cada Directorio',
          },
          {
            en: 'Recent conversations: resume past Claude Code sessions from the sidebar or the phone menu',
            es: 'Conversaciones recientes: retoma sesiones pasadas de Claude Code desde la barra lateral o el menú del teléfono',
          },
          {
            en: 'Usage bars for your Claude Code plan, and a context health bar on every agent',
            es: 'Barras de uso para tu plan de Claude Code, y una barra de salud de contexto en cada agente',
          },
          {
            en: 'Office radio: procedural 8-bit music with moods and shareable song codes',
            es: 'Radio de la oficina: música 8-bit procedural con distintos ánimos y códigos de canción para compartir',
          },
          {
            en: 'A livelier office: characters blink and rest in their chairs, and a new loading screen',
            es: 'Una oficina con más vida: los personajes parpadean y descansan en sus sillas, y hay una nueva pantalla de carga',
          },
          {
            en: 'Pixel icons and numbers, and one agent card order shared by every device',
            es: 'Íconos y números en pixel art, y un orden de tarjetas de agente que se comparte entre todos tus dispositivos',
          },
        ],
      },
      {
        title: { en: 'Fixes', es: 'Arreglos' },
        items: [
          {
            en: 'Agents and their sub-agents stay correct across resume, restart and reconnect',
            es: 'Los agentes y sus subagentes se mantienen correctos al reanudar, reiniciar y reconectar',
          },
          {
            en: 'Links and paths wrapped across terminal rows open and copy whole',
            es: 'Los enlaces y rutas que se dividen entre líneas de la terminal ahora se abren y se copian completos',
          },
        ],
      },
    ],
    contributors: [
      {
        name: '@pablodelucca',
        url: 'https://github.com/pablodelucca',
        description: {
          en: 'Characters, roster launch, recent conversations, usage bars, the office radio, and the lifecycle fixes',
          es: 'Personajes, lanzamiento desde el elenco, conversaciones recientes, barras de uso, la radio de la oficina y los arreglos de ciclo de vida',
        },
      },
      {
        name: '@florintimbuc',
        url: 'https://github.com/florintimbuc',
        description: {
          en: 'Review of the whole release and its review fixes',
          es: 'Revisión de todo el release y los arreglos que surgieron de esa revisión',
        },
      },
    ],
  },
  {
    version: '1.5',
    sections: [
      {
        title: { en: 'Features', es: 'Novedades' },
        items: [
          {
            en: 'Embedded terminal in the browser: launch, watch and drive agents from npx pixel-agents',
            es: 'Terminal integrada en el navegador: lanza, observa y maneja agentes desde npx pixel-agents',
          },
          {
            en: 'Mobile web app: swipe between office and terminal, touch input, and a key bar above the keyboard',
            es: 'App web para celular: desliza entre la oficina y la terminal, con entrada táctil y una barra de teclas arriba del teclado',
          },
          {
            en: 'Agent cards with mug shots and status, in VS Code and the browser',
            es: 'Tarjetas de agente con foto y estado, tanto en VS Code como en el navegador',
          },
          {
            en: 'Directories: launch agents into workspace folders or your own, with path suggestions and Areas',
            es: 'Directorios: lanza agentes en las carpetas de tu workspace o en las que elijas, con sugerencias de ruta y Áreas',
          },
          {
            en: 'Layout editor: Alt+drag copies, desks carry their items, stroke undo, and a colour eyedropper',
            es: 'Editor de diseño: Alt+arrastrar para copiar, los escritorios llevan sus objetos, deshacer por trazo y un gotero de color',
          },
        ],
      },
      {
        title: { en: 'Changes', es: 'Cambios' },
        items: [
          {
            en: 'Skip permissions is now a Settings toggle applied to every launch (off by default)',
            es: 'Omitir permisos ahora es un interruptor en Configuración que se aplica a cada lanzamiento (desactivado por defecto)',
          },
          {
            en: 'Workspace folders and the standalone start directory are listed in the drawer only when turned on in Settings',
            es: 'Las carpetas del workspace y el directorio de inicio independiente solo aparecen en el panel lateral cuando los activas en Configuración',
          },
          {
            en: 'The standalone access token survives restarts; --rotate-token replaces it',
            es: 'El token de acceso del modo independiente sobrevive a los reinicios; --rotate-token lo reemplaza',
          },
        ],
      },
    ],
    contributors: [
      {
        name: '@pablodelucca',
        url: 'https://github.com/pablodelucca',
        description: {
          en: 'Embedded terminal, mobile web app, agent cards, Directories, and layout editor upgrades',
          es: 'Terminal integrada, app web para celular, tarjetas de agente, Directorios y mejoras al editor de diseño',
        },
      },
    ],
  },
  {
    version: '1.4',
    sections: [
      {
        title: { en: 'Features', es: 'Novedades' },
        items: [
          {
            en: 'Claude Code Agent Teams visualization with lead badges, role labels, and coordinated lifecycle',
            es: 'Visualización de los Equipos de Agentes de Claude Code, con insignias de líder, etiquetas de rol y un ciclo de vida coordinado',
          },
          {
            en: 'Claude Code 2.1.220 support: named spawns become seated teammates, unnamed spawns stay watched sub-agents',
            es: 'Soporte para Claude Code 2.1.220: los spawns con nombre se convierten en compañeros de equipo sentados, y los spawns sin nombre siguen siendo subagentes observados',
          },
          {
            en: 'Context gauge on every agent, sized to the model its session runs',
            es: 'Medidor de contexto en cada agente, ajustado al modelo con el que corre su sesión',
          },
          {
            en: 'Animated pets with saved placement, petting interactions, and external pet packs',
            es: 'Mascotas animadas con su ubicación guardada, interacciones para acariciarlas, y packs de mascotas externos',
          },
          {
            en: 'Auto-tiling carpets with color controls, painting tools, undo, and persistence',
            es: 'Alfombras con auto-tiling, controles de color, herramientas de pintura, deshacer y persistencia',
          },
          {
            en: 'Workspace Areas that map folders to office zones and guide agent seating',
            es: 'Áreas de workspace que asocian carpetas con zonas de la oficina y guían dónde se sientan los agentes',
          },
          {
            en: 'Optional settings to show the panel and spawn an agent automatically at startup',
            es: 'Configuraciones opcionales para mostrar el panel y lanzar un agente automáticamente al iniciar',
          },
        ],
      },
      {
        title: { en: 'Standalone and Architecture', es: 'Modo independiente y arquitectura' },
        items: [
          {
            en: 'Run the browser office with npx pixel-agents',
            es: 'Corre la oficina en el navegador con npx pixel-agents',
          },
          {
            en: 'Layered architecture with a shared runtime, provider contracts, and transport adapters',
            es: 'Arquitectura en capas con un runtime compartido, contratos de proveedor y adaptadores de transporte',
          },
          {
            en: 'Multi-server hook fan-out lets VS Code and standalone run together',
            es: 'La distribución de hooks a varios servidores permite que VS Code y el modo independiente corran juntos',
          },
          {
            en: 'Published AsyncAPI WebSocket contract with generated TypeScript bindings',
            es: 'Contrato de WebSocket AsyncAPI publicado, con bindings de TypeScript generados automáticamente',
          },
        ],
      },
      {
        title: { en: 'Fixes', es: 'Arreglos' },
        items: [
          {
            en: 'Preserve agent tracking across terminal moves and align teammate lifecycle behavior',
            es: 'Se mantiene el seguimiento del agente al mover la terminal, y se alineó el comportamiento del ciclo de vida de los compañeros de equipo',
          },
          {
            en: 'Honor explicit standalone ports and restore browser-mock hot reload',
            es: 'Se respetan los puertos explícitos en modo independiente, y se restauró el hot reload del browser-mock',
          },
          {
            en: 'Improve Areas seating for custom-named folders and polish editor layouts',
            es: 'Se mejoró la asignación de asientos de Áreas para carpetas con nombres personalizados, y se pulieron los diseños del editor',
          },
          {
            en: 'Fix duplicate agent adoption on Windows and a /clear session reassignment race',
            es: 'Se corrigió la adopción duplicada de agentes en Windows y una condición de carrera al reasignar sesión con /clear',
          },
          {
            en: 'Render restored agents reliably, in VS Code and on standalone reconnect',
            es: 'Los agentes restaurados ahora se renderizan de forma confiable, tanto en VS Code como al reconectar en modo independiente',
          },
          {
            en: 'Surface hook install failures instead of logging false success',
            es: 'Los fallos al instalar hooks ahora se muestran, en lugar de registrarse como un éxito falso',
          },
          {
            en: 'Fix the Windows build for paths with spaces and keep JSONL discovery active with hooks',
            es: 'Se corrigió el build de Windows para rutas con espacios, y la detección de JSONL se mantiene activa con los hooks habilitados',
          },
        ],
      },
      {
        title: {
          en: 'Testing and Release Infrastructure',
          es: 'Pruebas e infraestructura de lanzamiento',
        },
        items: [
          {
            en: 'Comprehensive narrated Playwright e2e coverage for VS Code and standalone',
            es: 'Cobertura e2e exhaustiva y narrada con Playwright, para VS Code y el modo independiente',
          },
          {
            en: 'Verified npm packaging and provenance-ready publishing pipeline',
            es: 'Empaquetado de npm verificado y un pipeline de publicación listo para procedencia (provenance)',
          },
        ],
      },
    ],
    contributors: [
      {
        name: '@itsManeka',
        url: 'https://github.com/itsManeka',
        description: {
          en: 'Animated pet system, bundled pet sprites, and pet interactions',
          es: 'Sistema de mascotas animadas, sprites de mascotas incluidos, e interacciones con las mascotas',
        },
      },
      {
        name: '@NNTin',
        url: 'https://github.com/NNTin',
        description: {
          en: 'Carpet system and foundational Playwright e2e infrastructure',
          es: 'Sistema de alfombras e infraestructura base de e2e con Playwright',
        },
      },
      {
        name: '@balgaly',
        url: 'https://github.com/balgaly',
        description: {
          en: 'Automatic panel display and agent startup settings',
          es: 'Visualización automática del panel y configuraciones de inicio de agentes',
        },
      },
      {
        name: '@elietwd',
        url: 'https://github.com/elietwd',
        description: {
          en: 'Cross-platform Windows build script and server test isolation',
          es: 'Script de build multiplataforma para Windows y aislamiento de tests del servidor',
        },
      },
      {
        name: '@snvtac',
        url: 'https://github.com/snvtac',
        description: {
          en: 'Workspace JSONL discovery with hooks enabled',
          es: 'Detección de JSONL del workspace con hooks habilitados',
        },
      },
      {
        name: '@bezzborodth-tech',
        url: 'https://github.com/bezzborodth-tech',
        description: {
          en: 'Standalone rendering fix for agents that already exist on connect',
          es: 'Arreglo de renderizado en modo independiente para agentes que ya existían al conectar',
        },
      },
      {
        name: '@Ralphive',
        url: 'https://github.com/Ralphive',
        description: {
          en: 'Restored-agent rendering fix',
          es: 'Arreglo de renderizado para agentes restaurados',
        },
      },
      {
        name: '@srasantos',
        url: 'https://github.com/srasantos',
        description: {
          en: 'Reported the hook-install and restored-agent rendering bugs',
          es: 'Reportó los bugs de instalación de hooks y de renderizado de agentes restaurados',
        },
      },
      {
        name: '@ErickGross-19',
        url: 'https://github.com/ErickGross-19',
        description: {
          en: 'Early Agent Teams implementation that informed the shipped design',
          es: 'Implementación temprana de Equipos de Agentes que ayudó a definir el diseño final',
        },
      },
      {
        name: '@ZenidX',
        url: 'https://github.com/ZenidX',
        description: {
          en: 'Early Agent Teams implementation that informed the shipped design',
          es: 'Implementación temprana de Equipos de Agentes que ayudó a definir el diseño final',
        },
      },
      {
        name: '@pablodelucca',
        url: 'https://github.com/pablodelucca',
        description: {
          en: 'Claude 2.1.220 sub-agents and teammates, context gauge, Workspace Areas, layout-editor polish, narrated e2e review',
          es: 'Subagentes y compañeros de equipo para Claude 2.1.220, medidor de contexto, Áreas de workspace, pulido del editor de diseño, revisión de los e2e narrados',
        },
      },
      {
        name: '@florintimbuc',
        url: 'https://github.com/florintimbuc',
        description: {
          en: 'Architecture, Agent Teams, standalone, multi-server, file-watcher and CI hardening, e2e, and release work',
          es: 'Arquitectura, Equipos de Agentes, modo independiente, soporte multi-servidor, fortalecimiento del file-watcher y CI, e2e, y trabajo de release',
        },
      },
    ],
  },
  {
    version: '1.3',
    sections: [
      {
        title: { en: 'Features', es: 'Novedades' },
        items: [
          {
            en: 'Hooks-first session management with dual-mode architecture (hooks + heuristic fallback)',
            es: 'Gestión de sesiones basada en hooks, con arquitectura de doble modo (hooks + respaldo heurístico)',
          },
          {
            en: 'Claude Code hooks for instant agent status detection',
            es: 'Hooks de Claude Code para detectar el estado del agente al instante',
          },
          {
            en: 'External session support and Agent tool recognition',
            es: 'Soporte para sesiones externas y reconocimiento de la herramienta Agent',
          },
          {
            en: 'Multi-root workspace agent detection across all workspace folders',
            es: 'Detección de agentes en workspaces multi-raíz, en todas las carpetas del workspace',
          },
          {
            en: 'Load custom characters from external asset directories',
            es: 'Carga de personajes personalizados desde directorios de assets externos',
          },
          {
            en: 'Tailwind CSS v4 migration for the webview UI',
            es: 'Migración a Tailwind CSS v4 para la interfaz del webview',
          },
        ],
      },
      {
        title: { en: 'Fixes', es: 'Arreglos' },
        items: [
          {
            en: 'Prevent duplicate restores, fix tool status reconnect, improve agent tool detection',
            es: 'Se evitan las restauraciones duplicadas, se corrigió la reconexión del estado de herramientas, y se mejoró la detección de herramientas del agente',
          },
        ],
      },
      {
        title: { en: 'Maintenance', es: 'Mantenimiento' },
        items: [
          {
            en: 'Add shared/ to lint, format, and lint-staged',
            es: 'Se agregó shared/ a lint, format y lint-staged',
          },
          {
            en: 'Dependabot dev-dependency group bumps',
            es: 'Actualizaciones grupales de dependencias de desarrollo vía Dependabot',
          },
        ],
      },
    ],
    contributors: [
      {
        name: '@drewf',
        url: 'https://github.com/drewf',
        description: {
          en: 'External session support and Agent tool recognition',
          es: 'Soporte para sesiones externas y reconocimiento de la herramienta Agent',
        },
      },
      {
        name: '@Commandershadow9',
        url: 'https://github.com/Commandershadow9',
        description: {
          en: 'Multi-root workspace agent detection',
          es: 'Detección de agentes en workspaces multi-raíz',
        },
      },
      {
        name: '@mitre88',
        url: 'https://github.com/mitre88',
        description: {
          en: 'Duplicate restore, tool status reconnect, tool detection fixes',
          es: 'Arreglos de restauración duplicada, reconexión del estado de herramientas, y detección de herramientas',
        },
      },
      {
        name: '@noam971',
        url: 'https://github.com/noam971',
        description: {
          en: 'Duplicate restore, tool status reconnect, tool detection fixes',
          es: 'Arreglos de restauración duplicada, reconexión del estado de herramientas, y detección de herramientas',
        },
      },
      {
        name: '@itsManeka',
        url: 'https://github.com/itsManeka',
        description: {
          en: 'Custom characters from external asset directories',
          es: 'Personajes personalizados desde directorios de assets externos',
        },
      },
      {
        name: '@pablodelucca',
        url: 'https://github.com/pablodelucca',
        description: {
          en: 'Claude Code hooks integration, Tailwind v4 migration',
          es: 'Integración de hooks de Claude Code, migración a Tailwind v4',
        },
      },
      {
        name: '@NNTin',
        url: 'https://github.com/NNTin',
        description: {
          en: 'Claude Code hooks integration, Tailwind v4 migration',
          es: 'Integración de hooks de Claude Code, migración a Tailwind v4',
        },
      },
      {
        name: '@florintimbuc',
        url: 'https://github.com/florintimbuc',
        description: {
          en: 'Hooks-first dual-mode architecture, review coordination',
          es: 'Arquitectura de doble modo basada en hooks, coordinación de revisión',
        },
      },
    ],
  },
  {
    version: '1.2',
    sections: [
      {
        title: { en: 'Features', es: 'Novedades' },
        items: [
          {
            en: 'Bypass permissions mode — right-click "+ Agent" to skip tool approvals',
            es: 'Modo de omisión de permisos — clic derecho en "+ Agent" para saltar las aprobaciones de herramientas',
          },
          {
            en: 'External asset packs — load furniture from user-defined directories',
            es: 'Packs de assets externos — carga muebles desde directorios definidos por el usuario',
          },
          {
            en: 'Improved seating, sub-agent spawning, and background agent support',
            es: 'Mejoras en la asignación de asientos, el spawn de subagentes y el soporte para agentes en segundo plano',
          },
          {
            en: 'Always show overlay setting for agent labels',
            es: 'Configuración para mostrar siempre las etiquetas de los agentes',
          },
          {
            en: 'Agent connection diagnostics and JSONL parser resilience',
            es: 'Diagnósticos de conexión de agentes y mayor resiliencia del parser de JSONL',
          },
          {
            en: 'Browser preview mode for development and review',
            es: 'Modo de vista previa en el navegador para desarrollo y revisión',
          },
        ],
      },
      {
        title: { en: 'Fixes', es: 'Arreglos' },
        items: [
          {
            en: 'Agents not appearing on Linux Mint/macOS when no folder is open',
            es: 'Los agentes no aparecían en Linux Mint/macOS cuando no había ninguna carpeta abierta',
          },
        ],
      },
      {
        title: { en: 'Testing', es: 'Pruebas' },
        items: [
          {
            en: 'Playwright e2e tests with mock Claude CLI',
            es: 'Tests e2e con Playwright usando un mock del CLI de Claude',
          },
        ],
      },
      {
        title: { en: 'Maintenance', es: 'Mantenimiento' },
        items: [
          {
            en: 'Bump Vite 8.0, ESLint 10, and various dependency updates',
            es: 'Actualización a Vite 8.0, ESLint 10, y varias otras dependencias',
          },
          {
            en: 'CI improvements for Dependabot and badge updates',
            es: 'Mejoras de CI para Dependabot y actualización de badges',
          },
        ],
      },
    ],
    contributors: [
      {
        name: '@marctebo',
        url: 'https://github.com/marctebo',
        description: {
          en: 'External asset packs support',
          es: 'Soporte para packs de assets externos',
        },
      },
      {
        name: '@dankadr',
        url: 'https://github.com/dankadr',
        description: {
          en: 'Bypass permissions mode',
          es: 'Modo de omisión de permisos',
        },
      },
      {
        name: '@d4rkd0s',
        url: 'https://github.com/d4rkd0s',
        description: {
          en: 'Linux/macOS fix for no-folder workspaces',
          es: 'Arreglo para Linux/macOS en workspaces sin carpeta abierta',
        },
      },
      {
        name: '@daniel-dallimore',
        url: 'https://github.com/daniel-dallimore',
        description: {
          en: 'Always show overlay setting',
          es: 'Configuración para mostrar siempre las etiquetas',
        },
      },
      {
        name: '@NNTin',
        url: 'https://github.com/NNTin',
        description: {
          en: 'Playwright e2e tests, browser preview mode',
          es: 'Tests e2e con Playwright, modo de vista previa en el navegador',
        },
      },
      {
        name: '@florintimbuc',
        url: 'https://github.com/florintimbuc',
        description: {
          en: 'Agent diagnostics, JSONL resilience, CI improvements',
          es: 'Diagnósticos de agentes, resiliencia de JSONL, mejoras de CI',
        },
      },
    ],
  },
];

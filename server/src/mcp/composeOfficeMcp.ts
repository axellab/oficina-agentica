/**
 * The Pixel Office MCP composed for one surface: the ONE place its parts are
 * put together, for standalone (cli.ts) and VS Code (adapters/vscode/
 * vscodeOfficeMcp.ts) alike. A surface hands in its office facts and its
 * capabilities — its terminals and delivery guard, and launching / closing
 * and PC shells where it can — and gets back one feature object, which the shared server
 * code (server.ts, httpServer.ts, clientMessageHandler.ts) and the VS Code
 * provider carry as their single `officeMcp`.
 */

import { randomUUID } from 'crypto';
import type { FastifyInstance } from 'fastify';
import * as path from 'path';

import { greeterPalette } from '../../../core/src/greeterCharacter.js';
import type { Locale } from '../../../core/src/i18n/locale.js';
import type { ServerMessage } from '../../../core/src/messages.js';
import { characterRenderer } from '../characterArt.js';
import { commitCharacterProfiles } from '../characterProfilesPersistence.js';
import { getCharacterProfiles, getWardrobeItems } from '../characterProfilesStore.js';
import { getOfficeMcpConsent, getOfficeMcpReadOnly, readConfig } from '../configPersistence.js';
import { type CrewPlace, Crews } from '../crews.js';
import {
  expandTilde,
  normalizeDirectoryPath,
  setDirectoryCharacters,
  writeUserDirectories,
} from '../directories.js';
import { getLocale } from '../i18n.js';
import { catalogOf } from '../officeFacts.js';
import type { AgentTerminals } from '../terminal/agentTerminals.js';
import { inheritedEnv } from '../terminal/terminalEnv.js';
import { writeOnboardingPlugin } from '../tutorial/onboardingPlugin.js';
import { Tutorial, type TutorialSurface } from '../tutorial/tutorial.js';
import { GUIDE_FALLBACK_NAME } from '../tutorial/tutorialCopy.js';
import { layoutSignature } from '../tutorial/tutorialSightings.js';
import { changeSince, headOf } from '../workflows/changeGit.js';
import { changeTriggerCatalog } from '../workflows/changeTriggerCatalog.js';
import { ChangeTriggers } from '../workflows/changeTriggers.js';
import { checkForDirectory } from '../workflows/checkCatalog.js';
import { checkEnv, startCheck } from '../workflows/checkRunner.js';
import { workflowCatalog } from '../workflows/workflowCatalog.js';
import { Workflows } from '../workflows/workflows.js';
import { invalidateAttributionDirectories } from '../worktreeAttribution.js';
import { isRepo } from '../worktreeGit.js';
import { agentLabel } from './agentLabel.js';
import { createAgentsView } from './agentsView.js';
import { createAgentWaits } from './agentWaits.js';
import type { EditDirectory } from './characterEditOps.js';
import { createCharacterEdits } from './characterEdits.js';
import { createCharacterOps } from './charactersView.js';
import { createDirectoryOps } from './directoryOps.js';
import { createLayoutEdits } from './layoutEdits.js';
import { createLayoutOps } from './layoutOps.js';
import { createClosing, createLaunching } from './lifecycle.js';
import { createMessaging, type DeliveryGuard } from './messaging.js';
import { type OfficeFacts, officeSnapshot } from './officeFacts.js';
import { type AgentMcpAccess, OfficeMcp } from './officeMcp.js';
import { handleOfficeMcpMessage } from './officeMcpMessages.js';
import type { AgentLaunch, AgentLaunchOutcome, OfficeOperations } from './officeOperations.js';
import { createPcShellOps, type McpPcShells } from './pcShellOps.js';
import { createRoleOps } from './rolesView.js';
import type { OfficeTool } from './tool.js';
import { createVisitOps } from './visitsOps.js';

/** What a surface brings to the Pixel Office MCP. */
export interface OfficeMcpSurface {
  facts: OfficeFacts;
  /** How it reads and writes its agents' terminals (Messages). */
  terminals: AgentTerminals;
  /** How a Message is checked before it is typed, and again before its Enter
   *  (messaging.ts: `screenTokenGuard` where screens can be read, `turnGuard` where not). */
  deliveryGuard: DeliveryGuard;
  /** How it launches an agent for launch_agent, waiting until it joined; the
   *  launch gets the MCP like any other (`mcp`). Absent: launch_agent isn't offered. */
  launch?(request: AgentLaunch, mcp: AgentMcpAccess): Promise<AgentLaunchOutcome>;
  /** How it ends an agent closed from close_agent (as its card's × does).
   *  Absent: close_agent isn't offered. */
  close?(id: number): void;
  /** Its PC shells, where their terminals can be read and written (standalone).
   *  Absent: the PC shell tools aren't offered. */
  pcShells?: McpPcShells;
  /** How it launches the tutorial's Guide and ends it. Absent: the
   *  Intro never offers the tutorial here. */
  tutorial?: TutorialSurface;
  /** Defaults to every tool. */
  tools?: readonly OfficeTool[];
}

/** One office's Pixel Office MCP, as the server and the surface use it. */
export interface OfficeMcpFeature extends AgentMcpAccess {
  /** The operations its tools call (tests drive them directly too). */
  readonly office: OfficeOperations;
  /** Mount `/mcp` on the office server. */
  registerRoutes(app: FastifyInstance): void;
  /** The URL agents reach /mcp at, once the server listens; null when this
   *  office's server is another's, reused (a second VS Code window), whose
   *  /mcp serves that office's agents and not this one's. */
  setEndpoint(url: string | null): void;
  /** Whether this office can hand the MCP to the agents it launches: its own
   *  server serves /mcp and its CLI takes an MCP config file. Where it can't,
   *  the office is neither asked nor shown the MCP's settings. */
  offered(): boolean;
  /**
   * Its part of a privileged office's connect snapshot, where the MCP is
   * offered: its settings and what an agent edit's undo would revert, then
   * the Intro's ask while unanswered — after `afterHooksAsks`, so an office
   * asked both shows this step after the hooks one. A handshake that comes
   * before the server has said whether it serves /mcp (`setEndpoint`) waits
   * for it.
   */
  handshake(send: (message: ServerMessage) => void, afterHooksAsks?: Promise<unknown>): void;
  /** Settings → Replay the Intro: the Intro's MCP ask again, whatever was
   *  answered, where the MCP is offered (`offered()`); elsewhere nothing. */
  replayAsk(send: (message: ServerMessage) => void): void;
  /** The Crews of this office, to an office connecting: who is in each and
   *  what its agents last did to each other. Every office is told (a view-only
   *  one sees the agents and their Messages already); nothing where this
   *  office's agents can't launch agents (no Crew is ever started there). */
  crewsSnapshot(send: (message: ServerMessage) => void): void;
  /** The user's launch starts a Crew (`launchAgent.crew`): the place its first
   *  agent takes, released once the launch settled; undefined where none can
   *  be started now. */
  startCrew(): CrewPlace | undefined;
  /** The Workflows of this office, to an office connecting: the catalog a run
   *  is started from and the runs under way. Told to the offices the Crews are
   *  told to, and nowhere else: a run is a Crew's work. */
  workflowsSnapshot(send: (message: ServerMessage) => void): void;
  /** One look at the Directories the Change triggers watch, now: the look the
   *  office takes every few seconds by itself (a test asks for it rather than
   *  wait). Nothing where no run can ever be started. */
  lookForChanges(): Promise<void>;
  /** Answer one of an office's MCP messages (consent, its switches, the editing
   *  locks, the layout editor's and the Characters view's undo, a Crew's end, a
   *  Workflow run's start and stop); false when it isn't one. `client` is the office
   *  sending it; replies meant for it alone go to `reply`. */
  handleMessage(
    message: Record<string, unknown>,
    client: object | undefined,
    reply: (message: ServerMessage) => void,
  ): boolean;
  /** An office saved the layout or the Area mappings: what an undo would revert
   *  may have changed, and the tutorial's layout quest may be done. */
  layoutSaved(): void;
  /** The roster or a Directory was saved by other means (a Characters-view Save, a Directory
   *  saved or removed, characters.json changed on disk): what a Character undo would revert
   *  may have changed. */
  charactersChanged(): void;
  /** An office went: its editing-lock reports (layout, characters) go with it. */
  clientGone(client: object): void;
  /** Revoke every token, stop following the store (shutdown). */
  dispose(): void;
}

export function composeOfficeMcp(surface: OfficeMcpSurface): OfficeMcpFeature {
  const { facts, terminals } = surface;
  const { store } = facts;

  const agentName = (id: number): string => {
    const agent = store.get(id);
    return (agent && agentLabel(agent)) ?? `agent ${id}`;
  };

  const layoutEdits = createLayoutEdits({
    readLayout: facts.layout,
    writeLayout: facts.writeLayout,
    catalog: () => catalogOf(facts.catalog()),
    assets: () => {
      const { floorPatterns, wallSets, carpets, pets } = facts.assets();
      return { floorPatterns, wallSets, carpets, pets: pets.length };
    },
    directories: () => facts.directories().map((d) => d.name),
    readAreaMappings: facts.readAreaMappings,
    writeAreaMappings: facts.writeAreaMappings,
    // The store's broadcast reaches every office of the surface.
    broadcast: (message) => store.broadcast(message),
    agentName,
    newId: () => randomUUID(),
  });

  const characterEdits = createCharacterEdits({
    profiles: getCharacterProfiles,
    renderer: () => characterRenderer(getWardrobeItems()),
    directories: () => editDirectories(facts.userDirectories(), facts.directories()),
    // The Characters view's Save path, without a saveId: every office takes it as a foreign list.
    commitProfiles: (profiles) =>
      commitCharacterProfiles(profiles, undefined, {
        broadcast: (message) => store.broadcast(message),
        store,
        // The save renumbered the Directories or the recency: re-send them, as a hand save
        // does (the batch's own Directory writes re-send them again, harmlessly).
        sharedRefsChanged: facts.characterRefsChanged,
      }) !== null,
    writeDirectoryCharacters: setDirectoryCharacters,
    characterRefsChanged: facts.characterRefsChanged,
    locale: () => getLocale(store.getAdapter()),
    agentName,
    broadcast: (message) => store.broadcast(message),
  });

  const directories = createDirectoryOps({
    userDirectories: () => readConfig().directories,
    officeDirectories: facts.directories,
    writeUserDirectories,
    profiles: getCharacterProfiles,
    areas: () => (officeSnapshot(facts).layout?.areas ?? []).map((a) => a.label),
    readAreaMappings: facts.readAreaMappings,
    writeAreaMappings: facts.writeAreaMappings,
    isRepo,
    directoriesChanged: () => {
      invalidateAttributionDirectories();
      // Re-sent to every office, as a Directory saved in the modal is.
      facts.characterRefsChanged();
      // A Directory's defaults an agent's Character edit wrote may have moved.
      characterEdits.charactersChanged();
    },
    mappingsChanged: (mappings) => {
      store.broadcast({ type: 'areaMappingsLoaded', mappings });
      // The mappings an agent's layout edit wrote may have moved.
      layoutEdits.layoutSaved();
    },
  });

  const visits = createVisitOps(facts);
  // Its MCP access is this feature's own (`officeMcp`, below): read at launch time.
  const tutorial = new Tutorial({
    store,
    surface: surface.tutorial,
    // The Guide's skill sends it to the MCP's tools: no MCP here, no tutorial.
    mcpUnavailable: () => {
      if (officeMcp.offered()) return null;
      if (!facts.provider.mcpConfigFile) {
        return `The tutorial runs on the Pixel Agents Office MCP, which ${facts.provider.displayName} can't be given.`;
      }
      return decided
        ? "This window shares another window's office: start the tutorial from that one."
        : 'The office is still starting.';
    },
    mcpGranted: () => getOfficeMcpConsent() === 'granted',
    mcp: {
      configFor: (agentId) => officeMcp.configFor(agentId),
      revoke: (agentId) => officeMcp.revoke(agentId),
    },
    readFacts: () => ({
      characterIds: getCharacterProfiles().flatMap((p) => (p.id ? [p.id] : [])),
      directoryPaths: readConfig().directories.map((d) => d.path),
      layout: layoutSignature(facts.layout()),
      agentIds: [...store.entries()].map(([id]) => id),
    }),
    guideName: (palette) => {
      const cast = getCharacterProfiles();
      return cast[palette ?? greeterPalette(cast)]?.name || GUIDE_FALLBACK_NAME;
    },
    skills: facts.provider.skills,
    writePlugin: (name) =>
      facts.provider.skills
        ? writeOnboardingPlugin(facts.provider.skills, name, getLocale(store.getAdapter()))
        : undefined,
  });
  // Crews: agents the user set free to work together through these tools. Only
  // an office whose agents can launch agents ever starts one.
  const crewUnavailableReason = (locale: Locale = 'en'): string | null => {
    if (!surface.launch) {
      return locale === 'es'
        ? 'Los agentes de esta oficina no pueden lanzar otros agentes.'
        : "This office's agents can't launch other agents.";
    }
    if (!officeMcp.offered()) {
      return locale === 'es'
        ? 'Un Crew funciona a través del Pixel Agents Office MCP, que esta oficina no puede darle a sus agentes.'
        : "A Crew works through the Pixel Agents Office MCP, which this office can't give its agents.";
    }
    if (getOfficeMcpConsent() !== 'granted') {
      return locale === 'es'
        ? 'Un Crew funciona a través del Pixel Agents Office MCP: activalo primero en Configuración.'
        : 'A Crew works through the Pixel Agents Office MCP: turn it on in Settings first.';
    }
    if (getOfficeMcpReadOnly()) {
      return locale === 'es'
        ? 'El Pixel Agents Office MCP es de solo lectura en Configuración: un Crew lo necesita para lanzar y enviar mensajes a agentes.'
        : 'The Pixel Agents Office MCP is read-only in Settings: a Crew needs it to launch and message agents.';
    }
    return null;
  };
  const crewUnavailable = (): string | null => crewUnavailableReason(getLocale(store.getAdapter()));
  const crews = new Crews({ store, unavailable: crewUnavailable });
  // Work handed to an agent and the turns that end after it: what wait_for_agents waits on.
  const waits = createAgentWaits(store);
  const closing = surface.close ? createClosing(facts, surface.close, terminals, crews) : undefined;
  const launch = surface.launch;
  // Workflow runs: a request handled by a Crew stage by stage. Only where a
  // Crew can ever be started (an office whose agents can launch agents).
  // Late-bound: the watch starts runs through `workflows`, which tells the
  // offices where the watch stands.
  let changeTriggers: ChangeTriggers | undefined;
  const workflows = launch
    ? new Workflows({
        store,
        crews,
        changeTriggers: {
          status: () => changeTriggers?.status(),
          setPaused: (paused) => changeTriggers?.setPaused(paused),
        },
        // A run is a Crew's work: it can start where a Crew can.
        unavailable: crewUnavailable,
        launch: (request) => launch(request, officeMcp),
        // The commands that close stages are the user's own (checks.json),
        // run with the office's environment less the CLI's session markers.
        checks: {
          forDirectory: checkForDirectory,
          start: (request) =>
            startCheck({ ...request, env: checkEnv(inheritedEnv(facts.provider)) }),
          // A Check is a command run on the host at an agent's call (the
          // `workflow` tool changes nothing itself, so read-only lets it
          // through): none starts once the user holds the tools back.
          refused: () =>
            getOfficeMcpConsent() !== 'granted'
              ? 'The Pixel Agents Office MCP is off in Settings.'
              : getOfficeMcpReadOnly()
                ? 'The Pixel Agents Office MCP is read-only in Settings, and a check is a command the office runs.'
                : null,
        },
      })
    : undefined;
  // Change triggers: the Directories the user's triggers.json names, whose new
  // commits start a run with nobody asking. Only where a run can be started.
  if (workflows) {
    changeTriggers = new ChangeTriggers({
      definitions: changeTriggerCatalog,
      // The Directory as the office lists it (its own spelling of the path:
      // an agent launched there is filed under it), else the folder as written.
      resolve: (directory) => {
        const key = normalizeDirectoryPath(directory);
        const listed = facts
          .directories()
          .find((candidate) => normalizeDirectoryPath(candidate.path) === key);
        const folder = listed?.path ?? path.resolve(expandTilde(directory));
        return { path: folder, name: listed?.name ?? (path.basename(folder) || folder) };
      },
      git: { headOf, changeSince },
      unavailable: crewUnavailable,
      workflowName: (id) => workflowCatalog().find((candidate) => candidate.id === id)?.name,
      start: (workflowId, directoryPath, change) =>
        workflows.startForChange(workflowId, directoryPath, change),
      isListed: (crewId) => workflows.isListed(crewId),
      now: Date.now,
      onChange: () => workflows.broadcast(),
    });
  }
  const office: OfficeOperations = {
    agents: createAgentsView(facts, (id) => terminals.has(id)),
    layout: createLayoutOps(facts, layoutEdits),
    messaging: createMessaging(store, terminals, surface.deliveryGuard, crews, waits),
    visits,
    characters: createCharacterOps(facts, characterEdits),
    directories,
    roles: createRoleOps(store),
    tutorial,
    // launch_agent's launch gives the agent this MCP, like any other launch.
    ...(launch
      ? {
          launch: createLaunching(
            facts,
            (request) => launch(request, officeMcp),
            crews,
            // The launcher walks over to the agent it launched, as a Message's sender does.
            ({ fromId, toIds, gist }) =>
              store.broadcast({ type: 'agentMessageShow', fromId, toIds: [...toIds], gist }),
            // A first message is work handed to the agent it launches.
            (id) => void waits.handedWork(id, 'launch'),
            (caller, roleId) => workflows?.stageModel(caller, roleId),
          ),
        }
      : {}),
    ...(closing ? { close: closing } : {}),
    ...(surface.pcShells ? { shells: createPcShellOps(surface.pcShells) } : {}),
    ...(workflows ? { workflows } : {}),
  };
  const officeMcp = new OfficeMcp({
    office,
    provider: facts.provider,
    tools: surface.tools,
    locale: () => getLocale(store.getAdapter()),
  });
  // Tokens die with their agents.
  officeMcp.attach(store);

  // Whether this office's server serves /mcp is known once it has started
  // (`setEndpoint`); a handshake before then waits for it rather than guess.
  let decided = false;
  let decide!: () => void;
  const whenDecided = new Promise<void>((resolve) => (decide = resolve));

  return {
    office,
    configFor: (agentId) => officeMcp.configFor(agentId),
    revoke: (agentId) => officeMcp.revoke(agentId),
    registerRoutes: (app) => officeMcp.registerRoutes(app),
    setEndpoint(url) {
      if (url !== null) officeMcp.setEndpoint(url);
      decided = true;
      decide();
      // Whether a run can be started is known from here on: the watch begins.
      changeTriggers?.start();
    },
    offered: () => officeMcp.offered(),

    replayAsk(send) {
      if (officeMcp.offered()) send(officeMcp.replayedConsentRequest());
    },

    crewsSnapshot(send) {
      if (!surface.launch) return;
      const tell = () => send(crews.statusMessage());
      // Whether a Crew can be started hangs on whether this server serves /mcp.
      if (decided) tell();
      else void whenDecided.then(tell);
    },
    startCrew: () => crews.startForLaunch(),

    workflowsSnapshot(send) {
      if (!workflows) return;
      const tell = () => send(workflows.statusMessage());
      // Whether a run can be started hangs on whether this server serves /mcp.
      if (decided) tell();
      else void whenDecided.then(tell);
    },
    lookForChanges() {
      return changeTriggers?.tick() ?? Promise.resolve();
    },

    handshake(send, afterHooksAsks) {
      const offer = () => {
        if (!officeMcp.offered()) return;
        send(officeMcp.statusMessage());
        send(layoutEdits.statusMessage());
        send(characterEdits.statusMessage());
        send(tutorial.statusMessage());
        const ask = () => {
          const request = officeMcp.consentRequest();
          if (request) send(request);
        };
        if (afterHooksAsks) void afterHooksAsks.then(ask, ask);
        else ask();
      };
      if (decided) offer();
      else void whenDecided.then(offer);
    },

    handleMessage(message, client, reply) {
      if (tutorial.handleMessage(message, reply)) return true;
      if (crews.handleMessage(message)) {
        // A Crew the user ended was perhaps working a Workflow run: over too.
        if (typeof message.crewId === 'string') workflows?.crewEnded(message.crewId);
        return true;
      }
      if (workflows?.handleMessage(message, reply)) return true;
      const handled = handleOfficeMcpMessage(message, {
        officeMcp,
        layoutEdits,
        characterEdits,
        client,
        broadcast: (m) => store.broadcast({ ...m }),
        reply,
      });
      // The consent decides whether the tutorial can be offered.
      if (message.type === 'officeMcpConsentResponse' || message.type === 'setOfficeMcpEnabled') {
        tutorial.broadcastStatus();
      }
      // The consent and the read-only switch decide whether a Crew can be started.
      if (
        surface.launch &&
        (message.type === 'officeMcpConsentResponse' ||
          message.type === 'setOfficeMcpEnabled' ||
          message.type === 'setOfficeMcpReadOnly')
      ) {
        crews.broadcast();
        workflows?.broadcast();
      }
      return handled;
    },

    layoutSaved() {
      layoutEdits.layoutSaved();
      tutorial.layoutSavedByOffice();
    },
    charactersChanged: () => characterEdits.charactersChanged(),
    clientGone: (client) => {
      layoutEdits.clientGone(client);
      characterEdits.clientGone(client);
    },

    dispose() {
      // Every agent's token dies with the server (and its config files go).
      officeMcp.dispose();
      tutorial.dispose();
      visits.dispose();
      closing?.dispose();
      changeTriggers?.dispose();
      workflows?.dispose();
      waits.dispose();
      crews.dispose();
    },
  };
}

/**
 * The Directories a Character edit may name: every Directory of the office, the
 * user's own (config.json) with their default characters, the host's with none
 * (a host Directory has no defaults of its own; a user entry at its path wins).
 */
function editDirectories(
  users: ReturnType<OfficeFacts['userDirectories']>,
  office: ReturnType<OfficeFacts['directories']>,
): EditDirectory[] {
  const userPaths = new Set(users.map((d) => normalizeDirectoryPath(d.path)));
  return [
    ...users.map((d) => ({ name: d.name, path: d.path, characters: d.characters })),
    ...office
      .filter((d) => !userPaths.has(normalizeDirectoryPath(d.path)))
      .map((d) => ({ name: d.name, path: d.path, characters: null })),
  ];
}

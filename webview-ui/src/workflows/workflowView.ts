/**
 * What the office says of a Workflow and its runs, pure (Node-tested): the
 * panel's counts, a stage's words, how the request dialog numbers the stages
 * and how the drawer groups the Workflows by their lead. The order itself is
 * core's (`stageSteps`).
 */

import type { Locale } from '../../../core/src/i18n/locale.js';
import type {
  Workflow,
  WorkflowChangeTrigger,
  WorkflowChangeTriggerState,
  WorkflowCheckState,
  WorkflowRun,
  WorkflowRunStage,
  WorkflowStageCheck,
  WorkflowStageState,
} from '../../../core/src/messages.js';
import {
  closedStageCount,
  isStageClosed,
  MAX_WORKFLOW_REQUEST_CHARS,
  stageSteps,
} from '../../../core/src/workflows.js';

/** A stage's state in words (its tooltip, and what a screen reader hears). */
export function stageStateLabel(state: WorkflowStageState, locale: Locale = 'en'): string {
  const labels: Record<Locale, Record<WorkflowStageState, string>> = {
    en: { pending: 'To do', active: 'In progress', done: 'Done', skipped: 'Skipped' },
    es: { pending: 'Por hacer', active: 'En progreso', done: 'Hecho', skipped: 'Omitida' },
  };
  return labels[locale][state];
}

/** A run's stages closed against all of them: "2 / 6". */
export function runProgress(run: Pick<WorkflowRun, 'stages'>): string {
  return `${closedStageCount(run.stages)} / ${run.stages.length}`;
}

/** The panel's header count: the one run's progress, else how many runs there are. */
export function panelCount(runs: readonly WorkflowRun[]): string {
  return runs.length === 1 ? runProgress(runs[0]) : `${runs.length}`;
}

/** Where a Change trigger stands, in a word or two. */
export function triggerStateLabel(
  state: WorkflowChangeTriggerState,
  locale: Locale = 'en',
): string {
  const labels: Record<Locale, Record<WorkflowChangeTriggerState, string>> = {
    en: {
      watching: 'watching',
      settling: 'new commits',
      running: 'reviewing',
      waiting: 'waiting',
      paused: 'paused',
      problem: 'cannot watch',
    },
    es: {
      watching: 'observando',
      settling: 'nuevos commits',
      running: 'revisando',
      waiting: 'esperando',
      paused: 'en pausa',
      problem: 'no se puede observar',
    },
  };
  return labels[locale][state];
}

/**
 * The panel's header while no run is under way and the host has Change
 * triggers: what they are doing as a whole. One that cannot watch is said
 * first, since it is the one that needs the user.
 */
export function triggersSummary(
  triggers: readonly Pick<WorkflowChangeTrigger, 'state'>[],
  paused: boolean,
  locale: Locale = 'en',
): string {
  if (paused) return triggerStateLabel('paused', locale);
  for (const state of ['problem', 'waiting', 'running', 'settling'] as const) {
    if (triggers.some((trigger) => trigger.state === state))
      return triggerStateLabel(state, locale);
  }
  return triggerStateLabel('watching', locale);
}

/** A Change trigger's row in one line (its tooltip). */
export function triggerTitle(trigger: WorkflowChangeTrigger, locale: Locale = 'en'): string {
  const parts = [
    locale === 'es'
      ? `${trigger.directoryName}: un run de ${trigger.workflowName} por cada cambio`
      : `${trigger.directoryName}: a ${trigger.workflowName} run for each change`,
    triggerStateLabel(trigger.state, locale),
  ];
  if (trigger.note) parts.push(trigger.note);
  return parts.join(' · ');
}

/** How long a Check ran, as the office writes it: "under 1 s", "42 s", "3 min 5 s". */
export function checkSpan(seconds: number, locale: Locale = 'en'): string {
  if (seconds < 1) return locale === 'es' ? 'menos de 1 s' : 'under 1 s';
  if (seconds < 60) return `${seconds} s`;
  const rest = seconds % 60;
  return rest === 0
    ? `${Math.floor(seconds / 60)} min`
    : `${Math.floor(seconds / 60)} min ${rest} s`;
}

/** What a stage's Check has to say for itself, after its name. */
function checkStateWords(state: WorkflowCheckState, locale: Locale = 'en'): string {
  const labels: Record<Locale, Record<WorkflowCheckState, string>> = {
    en: {
      notSetUp: 'not set up',
      pending: 'not run yet',
      running: 'running',
      passed: 'passed',
      failed: 'failed',
    },
    es: {
      notSetUp: 'no configurado',
      pending: 'todavía no se corrió',
      running: 'corriendo',
      passed: 'pasó',
      failed: 'falló',
    },
  };
  return labels[locale][state];
}

/**
 * A stage's Check on one line: "Tests · passed in 42 s", "Tests · failed
 * (exit 1) in 3 s", "tests · not set up". The office ran it, so the line
 * says how it went, never what anyone said of it.
 */
export function checkLine(check: WorkflowStageCheck, locale: Locale = 'en'): string {
  const words = checkStateWords(check.state, locale);
  if (check.state === 'passed' && check.seconds !== undefined) {
    return locale === 'es'
      ? `${check.name} · ${words} en ${checkSpan(check.seconds, locale)}`
      : `${check.name} · ${words} in ${checkSpan(check.seconds)}`;
  }
  if (check.state === 'failed') {
    const exit =
      check.exitCode !== undefined
        ? locale === 'es'
          ? ` (salida ${check.exitCode})`
          : ` (exit ${check.exitCode})`
        : '';
    const span =
      check.seconds !== undefined
        ? locale === 'es'
          ? ` en ${checkSpan(check.seconds, locale)}`
          : ` in ${checkSpan(check.seconds)}`
        : '';
    return `${check.name} · ${words}${exit}${span}`;
  }
  return `${check.name} · ${words}`;
}

/** Whether a Check has an output an office can ask for: it ran, or is running. */
export function checkHasOutput(check: WorkflowStageCheck | undefined): boolean {
  return check !== undefined && check.state !== 'notSetUp' && check.state !== 'pending';
}

/** Whether the user may still skip a stage: one that is not closed. */
export function canSkipStage(stage: Pick<WorkflowRunStage, 'state'>): boolean {
  return !isStageClosed(stage.state);
}

/** A stage's tooltip: everything the row says, on one line. */
export function stageTitle(stage: WorkflowRunStage, locale: Locale = 'en'): string {
  const parts = [stage.title, stage.roleName, stageStateLabel(stage.state, locale)];
  if (stage.required) parts.push(locale === 'es' ? 'Obligatoria' : 'Required');
  if (stage.note) parts.push(stage.note);
  if (stage.check) {
    parts.push(
      locale === 'es'
        ? `Chequeo: ${checkLine(stage.check, locale)}`
        : `Check: ${checkLine(stage.check)}`,
    );
  }
  return parts.join(' · ');
}

/** A Workflow's stages as the request dialog lists them: numbered by step, so
 *  stages that run at the same time share a number. */
export function numberedStages(workflow: Pick<Workflow, 'stages'>): Array<{
  id: string;
  step: number;
  title: string;
  roleName: string;
  parallel: boolean;
  /** Its lead cannot skip it. */
  required: boolean;
  /** The id of the Check the office runs to close it. */
  check?: string;
}> {
  const steps = stageSteps(workflow.stages);
  return workflow.stages.map((stage, index) => ({
    id: stage.id,
    step: steps[index] + 1,
    title: stage.title,
    roleName: stage.roleName,
    parallel: stage.parallel === true && index > 0,
    required: stage.required === true,
    ...(stage.check ? { check: stage.check } : {}),
  }));
}

/** What the request dialog says of a stage's marks, in its tooltip. */
export function stageMarksTitle(
  stage: {
    parallel: boolean;
    required: boolean;
    check?: string;
  },
  locale: Locale = 'en',
): string | undefined {
  const parts: string[] = [];
  if (stage.parallel) {
    parts.push(
      locale === 'es'
        ? 'Corre al mismo tiempo que la etapa de arriba'
        : 'Runs at the same time as the stage above',
    );
  }
  if (stage.required) {
    parts.push(
      locale === 'es' ? 'Obligatoria: solo tú puedes omitirla' : 'Required: only you can skip it',
    );
  }
  if (stage.check) {
    parts.push(
      locale === 'es'
        ? `La oficina la cierra al correr tu chequeo "${stage.check}", donde hayas configurado uno`
        : `Closed by the office running your "${stage.check}" check, where you set one up`,
    );
  }
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

/** The Workflows one Role leads, as the drawer lists them together. */
export interface WorkflowGroup<T> {
  leadRoleId: string;
  leadRoleName: string;
  workflows: T[];
}

/** The Workflows as the drawer lists them: under the Role that leads them, the
 *  leads in the order their first Workflow is listed (the coordinator's come
 *  first from the server; one of the user's joins its lead's own). A lead is
 *  its Role's id, never its name: two Roles may go by one name, and each
 *  keeps its own Workflows. */
export function workflowsByLead<T extends Pick<Workflow, 'leadRoleId' | 'leadRoleName'>>(
  workflows: readonly T[],
): Array<WorkflowGroup<T>> {
  const groups = new Map<string, WorkflowGroup<T>>();
  for (const workflow of workflows) {
    const group = groups.get(workflow.leadRoleId);
    if (group) group.workflows.push(workflow);
    else {
      groups.set(workflow.leadRoleId, {
        leadRoleId: workflow.leadRoleId,
        leadRoleName: workflow.leadRoleName,
        workflows: [workflow],
      });
    }
  }
  return [...groups.values()];
}

/** Why a request cannot be sent as it is, or null when it can. */
export function requestProblem(request: string, locale: Locale = 'en'): string | null {
  const text = request.trim();
  if (!text) {
    return locale === 'es'
      ? 'Escribe lo que necesitas: el workflow arranca a partir de eso.'
      : 'Write what you need: the workflow starts from it.';
  }
  if (text.length > MAX_WORKFLOW_REQUEST_CHARS) {
    return locale === 'es'
      ? `Que no pase de ${MAX_WORKFLOW_REQUEST_CHARS} caracteres: puedes contarle el resto al líder en su terminal.`
      : `Keep it under ${MAX_WORKFLOW_REQUEST_CHARS} characters: the lead can be told the rest in its terminal.`;
  }
  return null;
}

import { useState } from 'react';

import type { Locale } from '../../../core/src/i18n/locale.js';
import type {
  WorkflowChangeTrigger,
  WorkflowChangeTriggerState,
  WorkflowCheckState,
  WorkflowRun,
  WorkflowRunStage,
  WorkflowStageState,
} from '../../../core/src/messages.js';
import { Button } from '../components/ui/Button.js';
import { PixelIcon } from '../components/ui/PixelIcon.js';
import { PixelText } from '../components/ui/PixelText.js';
import { AGENT_CARD_HEIGHT_PX, WORKFLOW_PANEL_WIDTH_PX } from '../constants.js';
import { useT } from '../i18n/I18nContext.js';
import {
  canSkipStage,
  checkHasOutput,
  checkLine,
  panelCount,
  runProgress,
  stageStateLabel,
  stageTitle,
  triggersSummary,
  triggerStateLabel,
  triggerTitle,
} from './workflowView.js';

/** What the user may do to a run's stages. Each is absent where this office
 *  may not (a view-only one). */
interface StageActions {
  /** Skip a stage that is not closed: the user's own move, the only way a
   *  required stage is left out. */
  onSkipStage?: (crewId: string, stageId: string) => void;
  /** Show the output of a stage's Check as the office ran it. */
  onShowCheckOutput?: (crewId: string, stageId: string) => void;
}

interface WorkflowPanelProps extends StageActions {
  /** The runs under way (or finished and not yet stopped), in the order they were started. */
  runs: readonly WorkflowRun[];
  /** Stop a run, which ends its Crew. Absent where this office may not (a view-only one). */
  onStop?: (crewId: string) => void;
  /** The host's Change triggers and where each stands; none where the host set up none. */
  triggers?: readonly WorkflowChangeTrigger[];
  /** The user paused the triggers. */
  triggersPaused?: boolean;
  /** Pause or resume the triggers. Absent where this office may not. */
  onSetTriggersPaused?: (paused: boolean) => void;
}

/** The panel's border (pixel-panel: 2px), inside the card's height. */
const BORDER_PX = 2;

/**
 * The Workflow runs, among the office's top-right panels (`OfficePanels`)
 * while one is under way: the request, and every stage with the Role that
 * owns it, where it stands and the note its lead closed it with. Collapsed to
 * its header (stages closed out of all of them) until opened, when it is as
 * tall as an agent card, like the tutorial's checklist above it and the Crews
 * under it. Stop Workflow is asked once, since it ends the run's Crew and
 * cannot be taken back. The work itself shows in the office: the lead walking
 * over to each agent it hands a stage to.
 *
 * A stage says when it is required and how its Check went (the office ran
 * it, not its lead). Pressing a stage shows what the user may do with it:
 * read its Check's output, and skip it (asked once), which only they can do
 * to a required stage.
 *
 * Where the host has Change triggers the panel is there with no run too: it
 * says which Directories the office watches for new commits and where each
 * stands, and pauses them.
 */
export function WorkflowPanel({
  runs,
  onStop,
  onSkipStage,
  onShowCheckOutput,
  triggers = [],
  triggersPaused = false,
  onSetTriggersPaused,
}: WorkflowPanelProps) {
  const { t, locale } = useT();
  const [collapsed, setCollapsed] = useState(true);
  if (runs.length === 0 && triggers.length === 0) return null;
  const single = runs.length === 1 ? runs[0] : undefined;

  return (
    <div
      className="shrink-0 pointer-events-auto pixel-panel px-10 text-sm"
      style={{ width: collapsed ? undefined : WORKFLOW_PANEL_WIDTH_PX, maxWidth: '100%' }}
      data-testid="workflow-panel"
    >
      <div
        className="flex items-center justify-between gap-10"
        style={{ height: AGENT_CARD_HEIGHT_PX - 2 * BORDER_PX }}
      >
        <span className="text-accent-bright flex items-center gap-6">
          <PixelIcon name="workflow" scale={1} />
          {runs.length === 0 ? (
            <>
              {/* No run: what the watch is doing. */}
              {t('workflows.changeTriggers')}
              <span className="text-text-muted" data-testid="change-triggers-summary">
                {triggersSummary(triggers, triggersPaused, locale)}
              </span>
            </>
          ) : (
            <>
              {single ? t('workflows.workflow') : t('workflows.workflowsPlural')}
              {/* One run: its stages closed against all of them. Several: how many runs. */}
              <PixelText text={panelCount(runs)} />
              {single?.finished && (
                <span className="text-text-muted">{t('workflows.finished')}</span>
              )}
            </>
          )}
        </span>
        <Button
          variant="ghost"
          size="sm"
          aria-label={collapsed ? t('workflows.showWorkflow') : t('workflows.hideWorkflow')}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((c) => !c)}
        >
          <span
            aria-hidden
            className={`flex transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${collapsed ? '' : 'rotate-180'}`}
          >
            <PixelIcon name="down" scale={1} />
          </span>
        </Button>
      </div>

      {!collapsed &&
        runs.map((run) => (
          <RunSection
            key={run.crewId}
            run={run}
            counted={!single}
            onStop={onStop}
            onSkipStage={onSkipStage}
            onShowCheckOutput={onShowCheckOutput}
          />
        ))}
      {!collapsed && triggers.length > 0 && (
        <TriggersSection
          triggers={triggers}
          paused={triggersPaused}
          onSetPaused={onSetTriggersPaused}
        />
      )}
    </div>
  );
}

/** How a trigger's state reads: the ones that need the user stand out. */
const TRIGGER_STATE_CLASS: Record<WorkflowChangeTriggerState, string> = {
  watching: 'text-text-muted',
  settling: 'text-status-active',
  running: 'text-status-active',
  waiting: 'text-warning',
  paused: 'text-text-muted',
  problem: 'text-status-error',
};

interface TriggersSectionProps {
  triggers: readonly WorkflowChangeTrigger[];
  paused: boolean;
  onSetPaused?: (paused: boolean) => void;
}

/** The host's Change triggers: each Directory watched, the Workflow a change
 *  starts there and where the watch stands, with why when it waits. */
function TriggersSection({ triggers, paused, onSetPaused }: TriggersSectionProps) {
  const { t, locale } = useT();
  return (
    <section
      className="border-t-2 border-border py-6 flex flex-col gap-6"
      data-testid="change-triggers"
      data-paused={paused ? 'true' : 'false'}
    >
      <span className="text-text-muted">{t('workflows.startedByEachChange')}</span>
      <ul className="list-none m-0 pl-0 flex flex-col">
        {triggers.map((trigger) => (
          <li
            key={trigger.directoryName}
            className="flex flex-col py-2 min-w-0 leading-tight"
            title={triggerTitle(trigger, locale)}
            data-testid="change-trigger"
            data-state={trigger.state}
          >
            <span className="flex items-baseline gap-6 min-w-0">
              <span className="overflow-hidden text-ellipsis whitespace-nowrap">
                {trigger.directoryName}
              </span>
              <span className="shrink-0 text-xs text-text-muted">{trigger.workflowName}</span>
              <span className={`shrink-0 text-xs ${TRIGGER_STATE_CLASS[trigger.state]}`}>
                {triggerStateLabel(trigger.state, locale)}
              </span>
            </span>
            {trigger.note && (
              // Why it waits is what the user acts on: never cut short.
              <span
                className="text-xs text-text-muted break-words"
                data-testid="change-trigger-note"
              >
                {trigger.note}
              </span>
            )}
          </li>
        ))}
      </ul>
      {onSetPaused && (
        <div>
          <Button
            variant="ghost"
            size="sm"
            data-testid="change-triggers-pause"
            title={paused ? t('workflows.watchAgainTitle') : t('workflows.pauseTitle')}
            onClick={() => onSetPaused(!paused)}
          >
            {paused ? t('workflows.resumeTriggers') : t('workflows.pauseTriggers')}
          </Button>
        </div>
      )}
    </section>
  );
}

/** A stage's box: empty while to do, filled while in progress, ticked when
 *  done, struck when skipped. */
function StageBox({ state }: { state: WorkflowStageState }) {
  return (
    <span
      aria-hidden
      className="shrink-0 mt-2 w-14 h-14 border-2 border-current flex items-center justify-center"
    >
      {state === 'active' && <span className="w-6 h-6 bg-current" />}
      {state === 'done' && <PixelIcon name="check" scale={1} />}
      {state === 'skipped' && <span className="w-6 h-2 bg-current" />}
    </span>
  );
}

/** How a stage's row reads by its state: the one in progress stands out. */
const STAGE_ROW_CLASS: Record<WorkflowStageState, string> = {
  pending: 'text-text-muted',
  active: 'text-accent-bright',
  done: '',
  skipped: 'text-text-muted',
};

/** How a Check's line reads by how it went: the office's own verdict stands out. */
const CHECK_LINE_CLASS: Record<WorkflowCheckState, string> = {
  notSetUp: 'text-text-muted',
  pending: 'text-text-muted',
  running: 'text-status-active',
  passed: 'text-status-success',
  failed: 'text-status-error',
};

interface StageRowProps {
  stage: WorkflowRunStage;
  /** Skip this stage. Absent where this office may not. */
  onSkip?: () => void;
  /** Show its Check's output. Absent where this office may not ask. */
  onShowCheckOutput?: () => void;
}

/** "Skip this stage? ..." the skip confirmation, with its check clause when the stage has one. */
function skipStageQuestion(locale: Locale, hasCheck: boolean): string {
  if (locale === 'es') {
    return hasCheck
      ? '¿Omitir esta etapa? El run sigue sin ella, y su chequeo no cierra nada. Avísale al líder en su terminal.'
      : '¿Omitir esta etapa? El run sigue sin ella. Avísale al líder en su terminal.';
  }
  return hasCheck
    ? 'Skip this stage? The run goes on without it, and its check closes nothing. Tell the lead in its terminal.'
    : 'Skip this stage? The run goes on without it. Tell the lead in its terminal.';
}

function StageRow({ stage, onSkip, onShowCheckOutput }: StageRowProps) {
  const { t, locale } = useT();
  const [open, setOpen] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const skip = onSkip && canSkipStage(stage) ? onSkip : undefined;
  const showOutput =
    onShowCheckOutput && checkHasOutput(stage.check) ? onShowCheckOutput : undefined;
  // A row with nothing to do stays a line of text.
  const pressable = skip !== undefined || showOutput !== undefined;
  const shown = pressable && open;

  const heading = (
    <span className="flex items-baseline gap-6 min-w-0">
      <span
        className={`overflow-hidden text-ellipsis whitespace-nowrap ${stage.state === 'skipped' ? 'line-through' : ''}`}
      >
        {stage.title}
      </span>
      <span className="shrink-0 text-xs text-text-muted">{stage.roleName}</span>
      {stage.required && (
        <span className="shrink-0 text-xs text-warning" data-testid="workflow-stage-required">
          {t('workflows.required')}
        </span>
      )}
    </span>
  );

  return (
    <li
      className={`flex items-start gap-8 py-2 min-w-0 ${STAGE_ROW_CLASS[stage.state]}`}
      title={stageTitle(stage, locale)}
      data-testid="workflow-stage"
      data-stage-id={stage.id}
      data-state={stage.state}
      data-required={stage.required ? 'true' : undefined}
    >
      <StageBox state={stage.state} />
      <span className="flex flex-col min-w-0 leading-tight flex-1">
        {pressable ? (
          <button
            type="button"
            className="block w-full min-w-0 text-left bg-transparent border-0 p-0 text-inherit cursor-pointer hover:text-accent-bright"
            aria-expanded={shown}
            data-testid="workflow-stage-toggle"
            onClick={() => {
              setOpen((o) => !o);
              setConfirmSkip(false);
            }}
          >
            {heading}
          </button>
        ) : (
          heading
        )}
        <span className="sr-only">{stageStateLabel(stage.state, locale)}</span>
        {stage.note && (
          <span
            className="text-xs text-text-muted overflow-hidden text-ellipsis whitespace-nowrap"
            data-testid="workflow-stage-note"
          >
            {stage.note}
          </span>
        )}
        {stage.check && (
          <span
            // The office's own verdict: never cut short, unlike a note.
            className={`text-xs break-words ${CHECK_LINE_CLASS[stage.check.state]}`}
            data-testid="workflow-stage-check"
            data-check-state={stage.check.state}
          >
            {t('workflows.check')}: {checkLine(stage.check, locale)}
          </span>
        )}
        {shown &&
          (confirmSkip && skip ? (
            <span className="flex flex-col gap-4 py-4 text-text">
              <span className="text-xs">
                {skipStageQuestion(locale, stage.check !== undefined)}
              </span>
              <span className="flex gap-6">
                <Button variant="default" size="sm" onClick={() => setConfirmSkip(false)}>
                  {t('workflows.keepIt')}
                </Button>
                <Button
                  variant="accent"
                  size="sm"
                  data-testid="workflow-stage-skip-confirm"
                  onClick={() => {
                    setConfirmSkip(false);
                    setOpen(false);
                    skip();
                  }}
                >
                  {t('workflows.skipStage')}
                </Button>
              </span>
            </span>
          ) : (
            <span className="flex gap-6 py-4">
              {showOutput && (
                <Button
                  variant="ghost"
                  size="sm"
                  data-testid="workflow-stage-output"
                  onClick={showOutput}
                >
                  {t('workflows.checkOutput')}
                </Button>
              )}
              {skip && (
                <Button
                  variant="ghost"
                  size="sm"
                  data-testid="workflow-stage-skip"
                  onClick={() => setConfirmSkip(true)}
                >
                  {t('workflows.skipStage')}
                </Button>
              )}
            </span>
          ))}
      </span>
    </li>
  );
}

interface RunSectionProps extends StageActions {
  run: WorkflowRun;
  /** Its own count beside its name: among several runs, the header counts the runs. */
  counted: boolean;
  onStop?: (crewId: string) => void;
}

function RunSection({ run, counted, onStop, onSkipStage, onShowCheckOutput }: RunSectionProps) {
  const { t } = useT();
  const [confirmStop, setConfirmStop] = useState(false);

  return (
    <section
      className="border-t-2 border-border py-6 flex flex-col gap-6"
      data-testid="workflow-run"
      data-crew-id={run.crewId}
      data-workflow-id={run.workflowId}
      data-finished={run.finished ? 'true' : 'false'}
    >
      <div className="flex items-center justify-between gap-6">
        <span className="flex items-baseline gap-6 min-w-0">
          <span className="overflow-hidden text-ellipsis whitespace-nowrap">{run.name}</span>
          {run.startedByChange && (
            <span
              className="shrink-0 text-xs text-text-muted"
              title={t('workflows.startedByChangeTitle')}
              data-testid="workflow-run-by-change"
            >
              {t('workflows.byAChange')}
            </span>
          )}
        </span>
        {counted && (
          <span className="shrink-0 flex items-center gap-6 text-xs text-text-muted">
            <PixelText text={runProgress(run)} />
            {run.finished && <span>{t('workflows.finished')}</span>}
          </span>
        )}
      </div>
      {/* The user's own words (the office's, for a run a change started), on
          one line as the server cut them; whole in the tooltip. */}
      <p
        className="m-0 text-xs text-text-muted overflow-hidden text-ellipsis whitespace-nowrap"
        title={run.request}
        data-testid="workflow-request"
      >
        {run.request}
      </p>

      <ol className="list-none m-0 pl-0 flex flex-col">
        {run.stages.map((stage) => (
          <StageRow
            key={stage.id}
            stage={stage}
            onSkip={onSkipStage && (() => onSkipStage(run.crewId, stage.id))}
            onShowCheckOutput={onShowCheckOutput && (() => onShowCheckOutput(run.crewId, stage.id))}
          />
        ))}
      </ol>

      {onStop &&
        (confirmStop ? (
          <div className="flex flex-col gap-4">
            <span className="text-xs">{t('workflows.confirmStopQuestion')}</span>
            <div className="flex gap-6">
              <Button variant="default" size="sm" onClick={() => setConfirmStop(false)}>
                {t('workflows.keepGoing')}
              </Button>
              <Button variant="accent" size="sm" onClick={() => onStop(run.crewId)}>
                {t('workflows.stopWorkflow')}
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Button variant="ghost" size="sm" onClick={() => setConfirmStop(true)}>
              {t('workflows.stopWorkflow')}
            </Button>
          </div>
        ))}
    </section>
  );
}

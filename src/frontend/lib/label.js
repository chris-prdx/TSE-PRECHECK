import { invoke } from '@forge/bridge';

// Labels applied to the issue after an intake check run, tracking whether the
// APP ran to completion
export const RUN_LABELS = {
  SUCCESS: 'tse-precheck-run-success',
  FAILED: 'tse-precheck-run-failed',
};

// Label that says "the description passed the intake check". The "TSE Assist"
// Jira Automation rule only runs the Rovo agent when this label is present, so
// it must always reflect the LATEST run: added when a run passes, removed when
// a later run finds blockers (e.g. someone gutted the description after an
// earlier pass). That way a stale pass never reaches Rovo.
export const PASSED_LABEL = 'tse-precheck-passed';

const ALL_RUN_LABELS = Object.values(RUN_LABELS);

/**
 * Works out which labels to add and remove after a run. Pure function (no
 * Jira calls) so it is easy to reason about and test.
 *
 * @param {object} outcome
 * @param {boolean} outcome.runOk  true if the app ran to completion
 * @param {boolean} [outcome.passed] true if the description had no blockers.
 *   Ignored when runOk is false.
 * @returns {{ addLabels: string[], removeLabels: string[] }}
 */
export function planResultLabels({ runOk, passed }) {
  const runLabel = runOk ? RUN_LABELS.SUCCESS : RUN_LABELS.FAILED;

  // The issue only ever carries one run-outcome label at a time.
  const addLabels = [runLabel];
  const removeLabels = ALL_RUN_LABELS.filter((existing) => existing !== runLabel);

  if (runOk) {
    if (passed) {
      addLabels.push(PASSED_LABEL);
    } else {
      removeLabels.push(PASSED_LABEL);
    }
  }
  // If the run itself crashed we never looked at the description, so we leave
  // PASSED_LABEL exactly as it was rather than guessing either way.

  return { addLabels, removeLabels };
}

// Applies the labels planned above in a single Jira update.
export async function applyResultLabels(issueKey, outcome) {
  const { addLabels, removeLabels } = planResultLabels(outcome);
  await invoke('updateLabels', { issueKey, addLabels, removeLabels });
}

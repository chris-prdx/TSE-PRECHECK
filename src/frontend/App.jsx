import React, { useState } from 'react';
import ForgeReconciler, {
  Stack,
  Text,
  Button,
  SectionMessage,
  AdfRenderer,
  List,
  ListItem,
  useProductContext,
} from '@forge/react';
import { requestJira } from '@forge/bridge';

// All of the intake-check logic lives in plain JavaScript modules that run
// locally inside the UI Kit frontend (the user's browser)
import { getTemplateForDescription } from './lib/templates';
import { flattenAdf } from './lib/flatten';
import { parseSections } from './lib/parse';
import { validateSections } from './lib/validate';
import { buildComment, pushComment } from './lib/comment';
import { applyResultLabels } from './lib/label';

// Testing flag. While true, the check does not post a comment to the ticket;
// instead the comment it would have posted is rendered in the panel so you can review it.
// (Labels, including tse-precheck-passed, are still applied either way.)
const PREVIEW_ONLY = true;

const App = () => {
  const context = useProductContext();
  const issueKey = context?.extension?.issue?.key; // pulls the context from the issue view.
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState(null);
  const [commentPreview, setCommentPreview] = useState(null);

  const runValidation = async () => {
    if (!issueKey) {
      setStatus('error');
      setErrorMessage('Missing issue key from the UI context.');
      return;
    }

    setStatus('running');
    setErrorMessage(null);
    setCommentPreview(null);

    try {
      // 1) Fetch the issue.
      const response = await requestJira(
        `/rest/api/3/issue/${issueKey}?fields=summary,description,reporter,issuetype`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch issue: ${response.status}`);
      }

      const issue = await response.json();

      // 2) Flatten the description ADF to text, pick the template from the
      //    description form used (Bug, Integration or Browser Extension),
      //    parse it into sections, and validate it
      const nodes = issue.fields?.description?.content || [];

      const flatText = flattenAdf(nodes);
      const template = getTemplateForDescription(flatText);
      const sections = parseSections(flatText, template.fields);
      const { errors, warnings } = validateSections(sections, template);

      // 3) Build and post the results comment back onto the ticket.
      const comment = buildComment({ errors, warnings });
      if (PREVIEW_ONLY) {
        setCommentPreview(comment);
      } else {
        await pushComment(comment, issueKey);
      }

      // 4) Label the issue: record that the app ran to completion, and add or
      //    remove tse-precheck-passed so it always matches this latest result.
      //    The TSE Assist automation relies on that label being accurate.
      await applyResultLabels(issueKey, { runOk: true, passed: errors.length === 0 });

      setResult({ errors, warnings });
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message || 'Something went wrong running the triage.');
      if (issueKey) {
        try {
          // runOk: false leaves tse-precheck-passed untouched, because the
          // description was never checked on this run.
          await applyResultLabels(issueKey, { runOk: false });
        } catch (labelErr) {
          // Best effort: the error above is already shown in the panel.
        }
      }
    }
  };

  return (
    <Stack space="space.200">
      <Button
        onClick={runValidation}
        appearance="primary"
        isDisabled={status === 'running'}
      >
        {status === 'running' ? 'Running…' : 'Triage Ticket'}
      </Button>

      {status === 'error' && (
        <SectionMessage title="Triage failed" appearance="error">
          <Text>{errorMessage}</Text>
        </SectionMessage>
      )}

      {status === 'done' && result && result.errors.length === 0 && (
        <SectionMessage title="No blockers found" appearance="success">
          <Text>
        {PREVIEW_ONLY
              ? 'Required info is present. Preview mode is on, so no comment was posted.'
              : 'Required info is present. A summary comment has been added to the ticket.'}
          </Text>
        </SectionMessage>
      )}

      {status === 'done' && commentPreview && (
        <SectionMessage title="Preview: comment not posted" appearance="discovery">
          <AdfRenderer document={commentPreview} />
        </SectionMessage>
      )}

      {status === 'done' && result && result.errors.length > 0 && (
        <SectionMessage title="Required updates" appearance="error">
          <List type="unordered">
            {result.errors.map((error, index) => (
              <ListItem key={index}>{error}</ListItem>
            ))}
          </List>
        </SectionMessage>
      )}

      {status === 'done' && result && result.warnings.length > 0 && (
        <SectionMessage title="Recommendations" appearance="warning">
          <List type="unordered">
            {result.warnings.map((warning, index) => (
              <ListItem key={index}>{warning}</ListItem>
            ))}
          </List>
        </SectionMessage>
      )}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
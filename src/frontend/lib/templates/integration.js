// The CS Bug "Integration" description form (integration issues, e.g.
// Workday, SAP, Scheduling Essential Connector).
//
// Field names must match the labels on the form, from the start of the line.
// To change what is checked, edit these lists. No other code needs to change.
export default {
  name: 'Integration',

  // A field only this form has. templates/index.js uses it to pick this template.
  marker: 'Name of Integration with issue',

  fields: [
    'Full CEM Account Name',
    'Name of Integration with issue',
    'Is this integration Live',
    'Who is the assigned integration consultant for this integration',
    'Description of Issue',
    // The form's label continues with "If so, around what time did this break...",
    // so this field is never blank and is not in `required`.
    'What this specific part of the integration ever working before',
    'Steps to Reproduce',
    'Expected Result',
    'Actual Result',
    'CEM/Candidate Links',
    'Is there any other information that you think is helpful',
  ],

  required: [
    'Full CEM Account Name',
    'Name of Integration with issue',
    'Description of Issue',
    'Steps to Reproduce',
    'Expected Result',
    'Actual Result',
  ],

  recommended: ['CEM/Candidate Links'],

  warningRules: [
    {
      // The form has "[ ] Yes" and "[ ] No" checkboxes; one should be marked.
      check: (section) => /\[\s*x\s*\]/i.test(section['Is this integration Live'] || ''),
      message: 'Is this integration Live: mark Yes or No with an X',
    },
  ],
};

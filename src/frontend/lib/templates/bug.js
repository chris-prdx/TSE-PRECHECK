export default {
  issueType: 'Bug',

  fields: [
    'Full CEM Account Name',
    'Steps to Reproduce',
    'Expected Result',
    'Actual Result',
    'Related Links',
    'Was this ever working before in this account',
    'Was this ever working before details',
    'Any other helpful information',
  ],

  required: [
    'Full CEM Account Name',
    'Steps to Reproduce',
    'Expected Result',
    'Actual Result',
    'Related Links',
    'Was this ever working before in this account',
  ],

  conditionalRequired: [
    {
      when: section =>
        ['yes', 'not sure'].includes(
          section['Was this ever working before in this account']?.toLowerCase()
        ),
      require: 'Was this ever working before details',
      message:
        '“Was this ever working before details” is required when answer is Yes or Not Sure',
    },
  ],

  // The "Related Links must contain a URL" check lives in validate.js, which
  // only runs it when the section is filled in, so a blank section reports
  // one blocker instead of two.
  rules: [],
};

// The standard CS Bug description form.
export default {
  name: 'Bug',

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
    'Was this ever working before in this account',
  ],

  // Recommended fields: blank gives a recommendation, never a blocker.
  // A URL or a written note (e.g. "video attached") both count as filled in.
  recommended: ['Related Links'],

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

  rules: [],
};

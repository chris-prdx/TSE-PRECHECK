// The CS Bug "Browser Extension" description form.
//
// Field names must match the labels on the form, from the start of the line.
// To change what is checked, edit these lists. No other code needs to change.
export default {
  name: 'Browser Extension',

  // A field only this form has. templates/index.js uses it to pick this template.
  marker: 'Browser version',

  fields: [
    'Full CEM Account Name',
    'Browser version',
    'Operating System',
    'Tab URL',
    'Please clearly describe the issue',
    'Please provide video of issue with the Inspect tab open',
    'Steps to Reproduce',
    'Expected Result',
    'Actual Result',
    'Is there any other information that you think is helpful',
  ],

  // The form says blank questions get the ticket moved to Need More Info.
  required: [
    'Full CEM Account Name',
    'Browser version',
    'Operating System',
    'Tab URL',
    'Please clearly describe the issue',
    'Please provide video of issue with the Inspect tab open',
    'Steps to Reproduce',
    'Expected Result',
    'Actual Result',
  ],
};

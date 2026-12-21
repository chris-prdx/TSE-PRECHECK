import bug from './bug';
import integration from './integration';
import browserExtension from './browserExtension';

// Templates with a `marker` field, checked in order. The first whose marker
// appears at the start of a line in the description wins. Anything else is
// checked against the standard Bug template.
const MARKED_TEMPLATES = [integration, browserExtension];

export function getTemplateForDescription(flatText) {
  const lines = String(flatText || '')
    .toLowerCase()
    .split('\n')
    .map((line) => line.trim());

  const match = MARKED_TEMPLATES.find((template) => {
    const marker = template.marker.toLowerCase();
    return lines.some((line) => line.startsWith(marker));
  });

  return match || bug;
}

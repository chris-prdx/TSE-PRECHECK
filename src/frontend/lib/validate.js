function isBlank(val) {
  if (val == null) return true;
  const s = String(val).trim();
  if (!s) return true;

  // Treat these as empty for validation purposes
  const emptyTokens = new Set(['n/a', 'na', 'none', 'null', 'unknown', 'tbd']);
  return emptyTokens.has(s.toLowerCase());
}

function extractUrls(text) {
  const matches = String(text || '').match(/https?:\/\/\S+/g);
  return matches ? matches.map(m => m.replace(/[),.]+$/, '')) : [];
}

// True when the steps are written as more than one step, in any of the
// formats TSEs use:
//   numbered   "1. Open", "1.Open", "1) Open"
//   bulleted   "- Open", "* Open", "• Open"
//   a chain    "Open the candidate > click Add > see the error"
//   one step per line, at least 2 lines
// Only a single sentence with no separators gets a warning.
function hasSeparateSteps(text) {
  const s = String(text || '');
  if (/^\s*\d+[.)]\s*\S/m.test(s)) return true;
  if (/^\s*[-*\u2022]\s+\S/m.test(s)) return true;
  if ((s.match(/\s(?:>|->|\u2192)\s/g) || []).length >= 2) return true;
  const lines = s.split('\n').map((l) => l.trim()).filter(Boolean);
  return lines.length >= 2;
}

export function validateSections(sections, template) {

  const errors = [];
  const warnings = [];

  const required = template.required || [];
  const conditionalRequired = template.conditionalRequired || [];
  const rules = template.rules || [];
  const warningRules = template.warningRules || [];

  // 1) Required fields
  for (const field of required) {
    if (isBlank(sections[field])) {
      errors.push(`Missing or empty section: ${field}`);
    }
  }

  // 2) Conditional required fields
  for (const rule of conditionalRequired) {
    if (typeof rule.when === 'function' && rule.when(sections)) {
      if (isBlank(sections[rule.require])) {
        errors.push(rule.message || `Missing required section: ${rule.require}`);
      }
    }
  }

  // 3) Hard rules
  for (const rule of rules) {
    const ok = typeof rule.check === 'function' ? rule.check(sections) : true;
    if (!ok) errors.push(rule.message || 'Validation rule failed');
  }

  // 4) Warnings (non-blocking)
  for (const rule of warningRules) {
    const ok = typeof rule.check === 'function' ? rule.check(sections) : true;
    if (!ok) warnings.push(rule.message || 'Warning rule triggered');
  }

  // 5) URL validation or common checks
  if (!isBlank(sections['Related Links'])) {
    const urls = extractUrls(sections['Related Links']);
    if (!urls.length) {
      errors.push('Related Links must contain at least one valid URL');
    }
  }

  // Steps don't look like separate steps
  if (!isBlank(sections['Steps to Reproduce'])) {
    if (!hasSeparateSteps(sections['Steps to Reproduce'])) {
      warnings.push('Steps to Reproduce does not appear to list separate steps');
    }
  }

  // Expected == Actual
  if (!isBlank(sections['Expected Result']) && !isBlank(sections['Actual Result'])) {
    if (sections['Expected Result'].trim() === sections['Actual Result'].trim()) {
      warnings.push('Expected Result and Actual Result are identical');
    }
  }
  return { errors, warnings };
}

export function flattenAdf(nodes) {
  let output = '';

  const append = (s) => { output += s; };

  const walk = (node) => {
    if (!node) return;

    switch (node.type) {
      case 'text': {
        const text = node.text || '';
        append(text);
        // A hyperlink whose visible text is not the URL (e.g. "SF case")
        // keeps the URL only in its link mark. Append it so checks such as
        // "Related Links must contain a URL" can still see it.
        const href = (node.marks || []).find((m) => m.type === 'link')?.attrs?.href;
        if (href && !text.includes(href)) append(` (${href})`);
        return;
      }

      // Smart links: Jira turns a pasted URL into one of these card nodes.
      // They have no text content, only attrs.url, so without this case the
      // URL would disappear from the flattened text.
      case 'inlineCard':
      case 'blockCard':
      case 'embedCard': {
        if (node.attrs?.url) append(node.attrs.url);
        if (node.type !== 'inlineCard') append('\n');
        return;
      }

      case 'hardBreak': {
        append('\n');
        return;
      }

      case 'paragraph': {
        (node.content || []).forEach(walk);
        append('\n');
        return;
      }

      case 'orderedList': {
        let idx = node.attrs?.order ?? 1;

        (node.content || []).forEach((listItem) => {
          append(`${idx}. `);
          walk(listItem);
          if (!output.endsWith('\n')) append('\n');
          idx += 1;
        });
        return;
      }

      case 'bulletList': {
        (node.content || []).forEach((listItem) => {
          append('- ');
          walk(listItem);
          if (!output.endsWith('\n')) append('\n');
        });
        return;
      }

      case 'listItem': {
        (node.content || []).forEach(walk);
        return;
      }

      default: {
        // recursively walk the content for nested
        (node.content || []).forEach(walk);
      }
    }
  };

  (nodes || []).forEach(walk);

  // whitespace normalization
  return output
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')   // trim trailing whitespace per line
    .replace(/\n{3,}/g, '\n\n')   // collapse blank gaps
    .trim();
}

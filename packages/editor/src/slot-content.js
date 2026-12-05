/**
 * Helpers to read the initial Markdown written inside the `dile-editor` tag.
 */

const TEXT_ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&nbsp;': ' ',
};

/**
 * Undoes the escaping `innerHTML` applies to text nodes (`&`, `<`, `>` and non-breaking spaces),
 * so Markdown like `> quote` or `a < b` keeps its characters. Inline HTML elements are kept.
 */
export function decodeTextEntities(html) {
  return html.replace(/&(?:amp|lt|gt|nbsp);/g, (entity) => TEXT_ENTITIES[entity]);
}

/**
 * Removes the leading and trailing blank lines and the indentation shared by every non blank line,
 * so Markdown indented to follow the HTML source is not read as code blocks.
 */
export function dedent(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  while (lines.length && lines[0].trim() === '') {
    lines.shift();
  }
  while (lines.length && lines[lines.length - 1].trim() === '') {
    lines.pop();
  }
  const indents = lines
    .filter(line => line.trim() !== '')
    .map(line => line.match(/^[ \t]*/)[0].length);
  const common = indents.length ? Math.min(...indents) : 0;
  return lines.map(line => line.slice(common)).join('\n');
}

/** Markdown written inside the element: its light DOM content, decoded and dedented */
export function readSlotMarkdown(element) {
  return dedent(decodeTextEntities(element.innerHTML));
}

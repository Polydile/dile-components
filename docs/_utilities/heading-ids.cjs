/**
 * markdown-it plugin that gives an id to each heading, to link to the sections of a page.
 *
 * The slugs are like the ones of GitHub: `## CSS Custom Properties` is `#css-custom-properties`, and
 * a repeated title gets `-1`, `-2`... Ids written by hand (`## Title {#id}`) are kept, so this plugin
 * must be registered after `markdown-it-attrs`.
 */
module.exports = function headingIds(md) {
  md.core.ruler.push('heading_ids', ({ tokens }) => {
    const headings = tokens
      .map((token, index) => ({ token, title: tokens[index + 1] }))
      .filter(({ token }) => token.type === 'heading_open');
    const usedIds = new Set(headings.map(({ token }) => token.attrGet('id')).filter(Boolean));

    for (const { token, title } of headings) {
      if (token.attrGet('id')) continue;
      const slug = slugify(textOf(title));
      if (!slug) continue;
      let id = slug;
      for (let n = 1; usedIds.has(id); n++) {
        id = `${slug}-${n}`;
      }
      usedIds.add(id);
      token.attrSet('id', id);
    }
  });
};

function textOf(inlineToken) {
  return inlineToken.children
    .filter(({ type }) => type === 'text' || type === 'text_special' || type === 'code_inline')
    .map(({ content }) => content)
    .join('');
}

function slugify(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replace(/ /g, '-');
}

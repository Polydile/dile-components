/**
 * Builds the index of the site search (docs/search-index.11ty.cjs → /search-index.json).
 *
 * One document per page, from its sources: the front matter (title, element, package, summary,
 * tags, status and the optional `keywords` for related words that are not in the page), its
 * H2/H3 headings and the API names of its tables and event lists (properties, methods, events,
 * slots, CSS custom properties...). The free text of the pages is left out, so the index stays
 * small: the browser downloads it only when someone opens the search.
 *
 * The documents are arrays to save bytes; docs/assets/js/components/dile-docs-search.js reads them:
 *
 *   [url, title, section, element, package, summary, keywords, tags, status, headings, api]
 *
 * - headings: [text or [text, id], ...]: the id of a heading (the one docs/_utilities/heading-ids.cjs
 *   gives) is left out when it is the slug of its text, which the browser computes again.
 * - api: [[name, index of the heading it is under (-1 for none)], ...]
 */
const fs = require('fs');
const path = require('path');

const DOCS_DIR = path.join(__dirname, '..');

const SECTIONS = {
  components: 'Component',
  crud: 'CRUD',
  mixins: 'Mixin',
  validation: 'Validation',
  lib: 'Lib',
  icons: 'Icons',
  cli: 'CLI',
};

function decodeEntities(text) {
  return String(text)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function stripFrontMatter(source) {
  return source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
}

function resolveIncludes(content, seen = new Set()) {
  return content.replace(/\{%-?\s*include\s+"([^"]+)"\s*-?%\}/g, (match, includePath) => {
    const fullPath = path.join(DOCS_DIR, '_includes', includePath);
    if (seen.has(fullPath) || !fs.existsSync(fullPath)) return '';
    return resolveIncludes(fs.readFileSync(fullPath, 'utf-8'), new Set(seen).add(fullPath));
  });
}

// The text that markdown-it gives to a heading: no inline markup, link labels kept.
function inlineText(markdown) {
  return markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[`*]/g, '')
    .replace(/\\(.)/g, '$1')
    .trim();
}

// Same as docs/_utilities/heading-ids.cjs.
function slugify(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replace(/ /g, '-');
}

function cleanApiName(cell) {
  const name = decodeEntities(inlineText(cell.replace(/\\\|/g, '|'))).trim();
  if (!name || name.length > 60) return null;
  // Identifiers, tags, events with colons, CSS custom properties, methods like `open()`.
  if (!/^[@<]?[\w$.:-]+(\(.*\))?>?$/.test(name)) return null;
  return name.replace(/\(.*\)$/, '');
}

function parseMarkdown(markdown) {
  const headings = [];
  const api = [];
  const usedIds = new Set();
  const seenApi = new Set();
  let inFence = false;
  let currentHeading = -1;

  const addApi = name => {
    if (!name || seenApi.has(name)) return;
    seenApi.add(name);
    api.push([name, currentHeading]);
  };

  const lines = markdown.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return;
    }
    if (inFence) return;

    const heading = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (heading) {
      const explicitId = heading[2].match(/\{#([^}\s]+)\}\s*$/);
      const text = inlineText(heading[2].replace(/\{[^}]*\}\s*$/, ''));
      let id = explicitId ? explicitId[1] : slugify(text);
      if (!explicitId && id) {
        const slug = id;
        for (let n = 1; usedIds.has(id); n++) id = `${slug}-${n}`;
      }
      if (id) usedIds.add(id);
      const level = heading[1].length;
      if (level === 2 || level === 3) {
        headings.push([text, id]);
        currentHeading = headings.length - 1;
      }
      return;
    }

    // First cell of the rows of a table (with or without the leading pipe), not the header row.
    const isSeparator = text => /^[\s|:-]+$/.test(text) && text.includes('---');
    if (line.includes('|') && !isSeparator(line)) {
      if (isSeparator(lines[index + 1] || '')) return;
      const firstCell = line.replace(/^\s*\|/, '').split(/(?<!\\)\|/)[0];
      addApi(cleanApiName(firstCell));
      return;
    }

    // Event and option lists: `- **name**: ...` or `- `name`: ...`.
    const listItem = line.match(/^\s*[-*]\s+(?:\*\*`?|`)([^`*]+?)`?(?:\*\*)?\s*[:(—-]/);
    if (listItem) addApi(cleanApiName(listItem[1]));
  });

  return { headings, api };
}

function parseHtml(html) {
  const headings = [];
  html.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g, (match, level, attrs, inner) => {
    const id = (attrs.match(/\bid="([^"]+)"/) || [])[1] || '';
    const text = decodeEntities(inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    if (text) headings.push([text, id]);
    return match;
  });
  return { headings, api: [] };
}

function toList(value) {
  if (!value) return [];
  return (Array.isArray(value) ? value : String(value).split(','))
    .map(item => String(item).trim())
    .filter(Boolean);
}

function sectionOf(url) {
  const segment = url.split('/')[1];
  return SECTIONS[segment] || 'Guide';
}

function buildSearchIndex(collection) {
  const documents = [];
  collection.forEach(item => {
    const { data, url, inputPath } = item;
    if (!url || !data.title || data.excludeFromSearch) return;
    if (!/\.(md|html)$/.test(inputPath)) return;

    const raw = stripFrontMatter(fs.readFileSync(inputPath, 'utf-8'));
    const { headings, api } = inputPath.endsWith('.md')
      ? parseMarkdown(resolveIncludes(raw))
      : parseHtml(raw);

    const tags = toList(data.tags).filter(tag => !Object.keys(SECTIONS).includes(tag));
    const element = data.element ? decodeEntities(data.element).replace(/^<|>$/g, '') : '';

    documents.push([
      url,
      decodeEntities(data.title),
      sectionOf(url),
      element === data.title ? '' : element,
      data.package || '',
      data.summary || '',
      toList(data.keywords).join(', '),
      tags.join(', '),
      data.status && data.status !== 'stable' ? data.status : '',
      headings.map(([text, id]) => (id === slugify(text) ? text : [text, id])),
      api,
    ]);
  });
  documents.sort((a, b) => a[0].localeCompare(b[0]));
  return documents;
}

module.exports = { buildSearchIndex, parseMarkdown };

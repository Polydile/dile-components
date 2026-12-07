// Generates the LLM-oriented documentation of the site, after the Eleventy build:
//
// - _site/md/**.md: a plain Markdown copy of every documentation page, with the
//   includes resolved and the internal links pointing to other .md files.
// - _site/llms.txt: an index (https://llmstxt.org/) of those pages, grouped like
//   the site navigation, with the package, element, status and summary of each page.
//
// Everything comes from the docs sources (front matter, docs/_utilities/doc-groups.cjs
// and the built HTML of the few pages written in HTML), so nothing has to be kept in
// sync by hand. Broken internal links and unresolved template tags fail the build.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const {
  componentTagsList,
  mixinTagsList,
  crudTagsList,
  iconsTagsList,
  libTagList,
  validationTagList,
} = require('../docs/_utilities/doc-groups.cjs');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const SITE_DIR = path.join(ROOT, '_site');
const MD_OUTPUT_DIR = path.join(SITE_DIR, 'md');
const LLM_TXT_OUTPUT = path.join(SITE_DIR, 'llms.txt');
const BASE_URL = 'https://dile-components.com/';

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Sections of llms.txt, in order. Pages are grouped by the first of their tags
// found in `groups`; pages without a known tag go to "Other".
const SECTIONS = [
  {
    key: 'components',
    title: 'Components',
    description: 'Custom elements of `@dile/ui`, `@dile/utils`, `@dile/editor` and the standalone packages. Each page has the install command, the import path, properties, events, methods, slots and CSS custom properties.',
    groups: [{ key: 'input', label: 'Inputs' }, ...componentTagsList.map(({ key, label }) => ({ key, label }))],
  },
  {
    key: 'mixins',
    title: 'Mixins',
    description: 'Lit mixins to build your own components (forms, overlays, effects, scroll).',
    groups: mixinTagsList.map(key => ({ key, label: capitalize(key) })),
  },
  {
    key: 'crud',
    title: 'CRUD (@dile/crud)',
    description: 'Components to build CRUD screens against a REST API. Read "General information" and the configuration guides before using the components.',
    groups: crudTagsList.map(key => ({ key, label: capitalize(key) })),
  },
  {
    key: 'validation',
    title: 'Form validation (@dile/validation)',
    description: 'Optional frontend validation for Dile forms: rules, live validation, messages and custom rules.',
    groups: validationTagList.map(key => ({ key, label: capitalize(key) })),
  },
  {
    key: 'lib',
    title: 'App utilities (@dile/lib)',
    description: 'State management (Redux Toolkit), routing and app-level components to build complete applications.',
    intro: 'lib/index.md',
    groups: libTagList.map(key => ({ key, label: capitalize(key) })),
  },
  {
    key: 'icons',
    title: 'Icon libraries (@dile/iconlib, @dile/icons)',
    description: 'Icon catalogs as custom elements. `dile-iconlib` renders any icon with the "family.name" format.',
    groups: iconsTagsList.map(key => ({ key, label: capitalize(key) })),
  },
  {
    key: 'cli',
    title: 'CLI',
    description: 'Command line tool to scaffold Dile Components apps.',
    groups: [],
  },
];

// General pages written in Markdown, copied to md/general/.
const GENERAL_MD_PAGES = ['colors.md', 'ai-skill.md', 'contribute.md', 'upgrading.md'];

// Pages written in HTML. Their built output (_site) is converted to Markdown.
// `stopAtHeading` drops the rest of the page (e.g. a catalog listing that llms.txt already has).
const HTML_PAGES = [
  { url: '/how-to-use/', output: 'general/how-to-use.md' },
  { url: '/theming/', output: 'general/theming.md' },
  { url: '/lib/', output: 'lib/index.md', stopAtHeading: 'Modules and components in this package' },
];

// Section index pages (catalogs). Links to them point to llms.txt, the catalog for LLMs.
const CATALOG_PATHS = ['/components', '/mixins', '/crud', '/validation', '/icons'];

// Includes written in HTML + Liquid, rendered here as Markdown.
const HTML_INCLUDE_RENDERERS = {
  'input-family-grid.html': (pages) => pages
    .filter(page => page.section === 'components' && page.tags.includes('input') && page.status !== 'deprecated')
    .sort((a, b) => a.title.localeCompare(b.title))
    .map(page => `- [${page.title}](${page.mdUrl})${page.summary ? `: ${page.summary}` : ''}`)
    .join('\n'),
};

const errors = [];

// ---------------------------------------------------------------------------
// Front matter
// ---------------------------------------------------------------------------

function parseFrontMatter(content) {
  const match = content.match(/^---\s*\n([\s\S]*?)\n---/);
  const data = {};
  if (!match) return data;
  match[1].split('\n').forEach(line => {
    const pair = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (pair) {
      data[pair[1]] = pair[2].trim().replace(/^["']|["']$/g, '');
    }
  });
  return data;
}

function decodeEntities(text) {
  return text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

function collectPages() {
  const pages = [];
  SECTIONS.forEach(section => {
    const dir = path.join(DOCS_DIR, section.key);
    fs.readdirSync(dir)
      .filter(file => file.endsWith('.md'))
      .forEach(file => {
        const source = fs.readFileSync(path.join(dir, file), 'utf-8');
        const data = parseFrontMatter(source);
        const name = file.replace(/\.md$/, '');
        pages.push({
          section: section.key,
          source,
          sourceFile: `docs/${section.key}/${file}`,
          sitePath: name === 'index' ? `/${section.key}` : `/${section.key}/${name}`,
          output: `${section.key}/${file}`,
          mdUrl: `${BASE_URL}md/${section.key}/${file}`,
          title: data.title || name,
          summary: data.summary || '',
          package: data.package || '',
          element: data.element ? decodeEntities(data.element) : '',
          status: data.status || 'stable',
          order: data.order !== undefined ? Number(data.order) : Infinity,
          tags: (data.tags || '').split(',').map(tag => tag.trim()).filter(Boolean),
        });
      });
  });
  return pages;
}

// Site path (without trailing slash) -> .md URL, for every generated page.
function buildPageMap(pages) {
  const map = new Map();
  pages.forEach(page => map.set(page.sitePath, page.mdUrl));
  GENERAL_MD_PAGES.forEach(file => {
    map.set(`/${file.replace(/\.md$/, '')}`, `${BASE_URL}md/general/${file}`);
  });
  HTML_PAGES.forEach(page => {
    map.set(page.url.replace(/\/$/, ''), `${BASE_URL}md/${page.output}`);
  });
  return map;
}

// ---------------------------------------------------------------------------
// Links
// ---------------------------------------------------------------------------

// Whether a site path exists, checked against the docs sources and the Vite public
// folder (not _site, which Eleventy never cleans and may keep pages that no longer exist).
function siteHasPath(sitePath) {
  const clean = sitePath.replace(/^\//, '');
  if (path.extname(clean)) {
    const staticImage = clean.replace(/^images\//, 'static-images/');
    return [path.join(DOCS_DIR, clean), path.join(DOCS_DIR, staticImage), path.join(ROOT, 'public', clean)]
      .some(file => fs.existsSync(file));
  }
  return ['.md', '.html', '/index.md', '/index.html']
    .some(suffix => fs.existsSync(path.join(DOCS_DIR, `${clean}${suffix}`)));
}

// Converts a link of the docs into an absolute URL: the .md version of the page
// when there is one, llms.txt for the catalogs, and the HTML page otherwise.
// Returns null for external links and in-page anchors.
function resolveLink(url, pageSitePath, pageMap, sourceFile) {
  const ownSite = url.startsWith(BASE_URL);
  if (!ownSite && (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('#') || url.startsWith('//'))) {
    return null;
  }
  const resolved = new URL(ownSite ? url.slice(BASE_URL.length - 1) : url, `https://internal${pageSitePath}/`);
  const hash = resolved.hash;
  let sitePath = decodeURIComponent(resolved.pathname);
  if (sitePath.startsWith('/md/') && sitePath.endsWith('.md')) {
    sitePath = sitePath.slice(3).replace(/^\/general\//, '/');
  }
  sitePath = sitePath
    .replace(/\/index\.(html|md)$/, '')
    .replace(/\.(html|md)$/, '')
    .replace(/\/$/, '') || '/';

  if (pageMap.has(sitePath)) {
    return pageMap.get(sitePath) + hash;
  }
  if (['/', '/llms.txt', ...CATALOG_PATHS].includes(sitePath)) {
    return `${BASE_URL}llms.txt`;
  }
  if (siteHasPath(sitePath)) {
    return `${BASE_URL}${sitePath.replace(/^\//, '')}${path.extname(sitePath) ? '' : '/'}${hash}`;
  }
  errors.push(`Broken link in ${sourceFile}: ${url}`);
  return null;
}

// Applies `transform` to the text outside fenced code blocks.
function outsideCodeFences(content, transform) {
  return content
    .split(/(^```[\s\S]*?^```)/m)
    .map((part, index) => (index % 2 === 1 ? part : transform(part)))
    .join('');
}

function convertInternalLinks(content, pageSitePath, pageMap, sourceFile) {
  return outsideCodeFences(content, text => text.replace(/\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (match, label, url, title = '') => {
    const resolved = resolveLink(url, pageSitePath, pageMap, sourceFile);
    return resolved ? `[${label}](${resolved}${title})` : match;
  }));
}

// ---------------------------------------------------------------------------
// Includes
// ---------------------------------------------------------------------------

function processIncludes(content, pages, sourceFile, processedPaths = new Set()) {
  return content.replace(/\{%-?\s*include\s+"([^"]+)"\s*-?%\}/g, (match, includePath) => {
    if (HTML_INCLUDE_RENDERERS[includePath]) {
      return HTML_INCLUDE_RENDERERS[includePath](pages);
    }
    const fullPath = path.join(DOCS_DIR, '_includes', includePath);
    if (processedPaths.has(fullPath)) {
      errors.push(`Circular include in ${sourceFile}: ${includePath}`);
      return match;
    }
    if (!fs.existsSync(fullPath)) {
      errors.push(`Include not found in ${sourceFile}: ${includePath}`);
      return match;
    }
    const nextPaths = new Set(processedPaths).add(fullPath);
    return processIncludes(fs.readFileSync(fullPath, 'utf-8'), pages, sourceFile, nextPaths);
  });
}

function checkTemplateTags(content, sourceFile) {
  outsideCodeFences(content, text => {
    const tag = text.match(/\{%.*?%\}|\{\{.*?\}\}/);
    if (tag) {
      errors.push(`Unresolved template tag in ${sourceFile}: ${tag[0]}`);
    }
    return text;
  });
}

function writeMarkdown(output, content) {
  const destination = path.join(MD_OUTPUT_DIR, output);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content, 'utf-8');
}

function processMarkdownPage({ source, sourceFile, sitePath, output }, pages, pageMap) {
  let content = processIncludes(source, pages, sourceFile);
  checkTemplateTags(content, sourceFile);
  content = convertInternalLinks(content, sitePath, pageMap, sourceFile);
  writeMarkdown(output, content);
}

// ---------------------------------------------------------------------------
// HTML pages -> Markdown
// ---------------------------------------------------------------------------

const BLOCK_TAGS = new Set([
  'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'PRE', 'UL', 'OL', 'TABLE', 'BLOCKQUOTE',
  'DIV', 'SECTION', 'ASIDE', 'HEADER', 'FOOTER', 'NAV', 'FIGURE', 'DILE-INFO-BOX', 'DILE-CARD',
]);

function htmlToMarkdown(root, resolveHref) {
  const collapse = text => text.replace(/\s+/g, ' ');

  const isBlock = node => node.nodeType === 1 && (BLOCK_TAGS.has(node.tagName) || hasBlockChildren(node));
  const hasBlockChildren = node => Array.from(node.children).some(isBlock);
  const isHidden = node => node.getAttribute('aria-hidden') === 'true' || ['SCRIPT', 'STYLE', 'TEMPLATE'].includes(node.tagName);

  function inline(node) {
    if (node.nodeType === 3) return collapse(node.textContent);
    if (node.nodeType !== 1 || isHidden(node)) return '';
    const children = () => Array.from(node.childNodes).map(inline).join('');
    switch (node.tagName) {
      case 'STRONG':
      case 'B': {
        const text = children().trim();
        return text ? `**${text}**` : '';
      }
      case 'EM':
      case 'I': {
        const text = children().trim();
        return text ? `_${text}_` : '';
      }
      case 'CODE': {
        const link = node.querySelector('a');
        const code = `\`${node.textContent.trim()}\``;
        return link ? `[${code}](${resolveHref(link.getAttribute('href'))})` : code;
      }
      case 'A': {
        const text = children().trim();
        const href = node.getAttribute('href');
        // In-page anchors are dropped: the converted page may not keep the target.
        return text && href && !href.startsWith('#') ? `[${text}](${resolveHref(href)})` : text;
      }
      case 'BR':
        return '\n';
      default:
        return children();
    }
  }

  function blocks(node) {
    const out = [];
    let run = [];
    const flush = () => {
      const text = run.join('').replace(/[ \t]+\n/g, '\n').trim();
      if (text) out.push(text);
      run = [];
    };
    Array.from(node.childNodes).forEach(child => {
      if (child.nodeType === 1 && isHidden(child)) return;
      if (isBlock(child)) {
        flush();
        out.push(...block(child));
      } else {
        run.push(inline(child));
      }
    });
    flush();
    return out;
  }

  function block(node) {
    const tag = node.tagName;
    if (/^H[1-6]$/.test(tag)) {
      return [`${'#'.repeat(Number(tag[1]))} ${inline(node).trim()}`];
    }
    if (tag === 'PRE') {
      const code = node.querySelector('code') || node;
      const language = (code.className.match(/language-([\w-]+)/) || [])[1] || '';
      return [`\`\`\`${language}\n${code.textContent.replace(/\n$/, '')}\n\`\`\``];
    }
    if (tag === 'UL' || tag === 'OL') {
      return [Array.from(node.children).map((li, index) => {
        const marker = tag === 'OL' ? `${index + 1}.` : '-';
        return `${marker} ${blocks(li).join('\n\n').replace(/\n/g, '\n  ')}`;
      }).join('\n')];
    }
    if (tag === 'TABLE') {
      const rows = Array.from(node.querySelectorAll('tr')).map(tr =>
        Array.from(tr.children).map(cell => inline(cell).trim().replace(/\|/g, '\\|')));
      if (!rows.length) return [];
      const header = `| ${rows[0].join(' | ')} |\n|${rows[0].map(() => '---').join('|')}|`;
      return [[header, ...rows.slice(1).map(row => `| ${row.join(' | ')} |`)].join('\n')];
    }
    if (tag === 'BLOCKQUOTE' || tag === 'DILE-INFO-BOX') {
      const title = node.getAttribute('title');
      const content = [title ? `**${title}**` : '', ...blocks(node)].filter(Boolean).join('\n\n');
      return content ? [content.split('\n').map(line => `> ${line}`.trimEnd()).join('\n')] : [];
    }
    if (tag === 'DILE-CARD') {
      const title = node.getAttribute('title');
      return [title ? `**${title}**` : '', ...blocks(node)].filter(Boolean);
    }
    return blocks(node);
  }

  return blocks(root).join('\n\n');
}

function processHtmlPage(page, pageMap) {
  const built = path.join(SITE_DIR, page.url, 'index.html');
  const sourceFile = `_site${page.url}index.html`;
  if (!fs.existsSync(built)) {
    errors.push(`Built page not found (run Eleventy first): ${sourceFile}`);
    return;
  }
  const document = new JSDOM(fs.readFileSync(built, 'utf-8')).window.document;
  const main = document.querySelector('.maincontent');
  if (!main) {
    errors.push(`.maincontent not found in ${sourceFile}`);
    return;
  }
  if (page.stopAtHeading) {
    const heading = Array.from(main.querySelectorAll('h1, h2, h3'))
      .find(element => element.textContent.trim() === page.stopAtHeading);
    if (!heading) {
      errors.push(`Heading "${page.stopAtHeading}" not found in ${sourceFile}`);
    } else {
      let node = heading;
      while (node) {
        const next = node.nextSibling;
        node.remove();
        node = next;
      }
    }
  }
  const title = document.querySelector('title')?.textContent.trim() || page.url;
  const resolveHref = href => resolveLink(href, page.url.replace(/\/$/, ''), pageMap, sourceFile) || href;
  const markdown = htmlToMarkdown(main, resolveHref);
  writeMarkdown(page.output, `---\ntitle: ${title}\n---\n\n${markdown}\n`);
}

// ---------------------------------------------------------------------------
// llms.txt
// ---------------------------------------------------------------------------

function entry(page) {
  const details = [];
  if (page.element && page.element !== page.title) {
    details.push(/^[a-z][a-z0-9]*-[a-z0-9-]+$/.test(page.element) ? `<${page.element}>` : page.element);
  }
  if (page.package) details.push(page.package);
  if (page.status === 'experimental') details.push('experimental');
  const meta = details.length ? ` (${details.map(detail => `\`${detail}\``).join(', ')})` : '';
  return `- [${page.title}](${page.mdUrl})${meta}${page.summary ? `: ${page.summary}` : ''}`;
}

function sortPages(pages) {
  return [...pages].sort((a, b) => (a.order - b.order) || a.title.localeCompare(b.title));
}

function generateLlmsTxt(pages) {
  const lines = [
    '# Dile Components',
    '',
    '> Framework-agnostic web components built with Lit, published as `@dile/*` npm packages: UI components, CRUD screens for REST APIs, frontend form validation, a rich text editor, icon libraries and app utilities (state, routing, feedback). Install only the package you need, import the component file (`import \'@dile/ui/components/input/input.js\';`) and use its tag in HTML. Every link below is a plain Markdown page.',
    '',
    'Each entry shows the element or class, the npm package and a summary. Always read the page of a component before using it: it lists the exact import path, properties, events, methods, slots and CSS custom properties. The docs describe the latest published version of each package. For the version installed in a project, read `node_modules/@dile/<package>/custom-elements.json` (Custom Elements Manifest: attributes, properties, events with their `detail`, slots and CSS custom properties of every element, generated from that version\'s source).',
    '',
    '## General information',
    '',
    `- [How to use Dile Components](${BASE_URL}md/general/how-to-use.md): packages, install, import and use a component, dev servers and bundlers.`,
    `- [Theming](${BASE_URL}md/general/theming.md): the shared CSS custom properties that theme every component, and light/dark themes.`,
    `- [Colors](${BASE_URL}md/general/colors.md): the full list of color tokens.`,
    `- [Upgrading to Dile Components 4](${BASE_URL}md/general/upgrading.md): how to upgrade from @dile/ui 3 and the packages released with it (crud 3, utils 4, editor 4, lib 2, viewer 1), with links to the upgrade guide of each package.`,
    `- [AI Skill](${BASE_URL}md/general/ai-skill.md): Agent Skill to use Dile Components from coding agents.`,
    `- [Contribute](${BASE_URL}md/general/contribute.md): how to contribute to the repository.`,
    '',
  ];

  SECTIONS.forEach(section => {
    const sectionPages = pages.filter(page => page.section === section.key);
    lines.push(`## ${section.title}`, '', section.description, '');

    if (section.intro) {
      lines.push(`- [Introduction](${BASE_URL}md/${section.intro})`, '');
    }

    const active = sectionPages.filter(page => page.status !== 'deprecated');
    const deprecated = sectionPages.filter(page => page.status === 'deprecated');
    const grouped = new Set();

    section.groups.forEach(group => {
      const groupPages = active.filter(page => !grouped.has(page) && page.tags.includes(group.key));
      if (!groupPages.length) return;
      groupPages.forEach(page => grouped.add(page));
      if (section.groups.length > 1) lines.push(`### ${group.label}`, '');
      lines.push(...sortPages(groupPages).map(entry), '');
    });

    const others = active.filter(page => !grouped.has(page));
    if (others.length) {
      if (section.groups.length) lines.push('### Other', '');
      lines.push(...sortPages(others).map(entry), '');
    }

    if (deprecated.length) {
      lines.push('### Deprecated (do not use in new code)', '');
      lines.push(...sortPages(deprecated).map(entry), '');
    }
  });

  return lines.join('\n');
}

// ---------------------------------------------------------------------------

function main() {
  fs.rmSync(MD_OUTPUT_DIR, { recursive: true, force: true });

  const pages = collectPages();
  const pageMap = buildPageMap(pages);

  pages.forEach(page => processMarkdownPage(page, pages, pageMap));

  GENERAL_MD_PAGES.forEach(file => {
    processMarkdownPage({
      source: fs.readFileSync(path.join(DOCS_DIR, file), 'utf-8'),
      sourceFile: `docs/${file}`,
      sitePath: `/${file.replace(/\.md$/, '')}`,
      output: `general/${file}`,
    }, pages, pageMap);
  });

  HTML_PAGES.forEach(page => processHtmlPage(page, pageMap));

  fs.writeFileSync(LLM_TXT_OUTPUT, generateLlmsTxt(pages), 'utf-8');

  console.log(`LLM docs: ${pages.length + GENERAL_MD_PAGES.length + HTML_PAGES.length} Markdown pages in ${path.relative(ROOT, MD_OUTPUT_DIR)}, index in ${path.relative(ROOT, LLM_TXT_OUTPUT)}`);

  if (errors.length) {
    console.error(`\n${errors.length} problem(s) in the LLM docs:`);
    errors.forEach(error => console.error(`  - ${error}`));
    process.exit(1);
  }
}

main();

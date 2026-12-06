import { VIEWER_EXTENSIONS, fileExtension } from './viewerType.js';

/**
 * Loaders of the languages highlighted out of the box. Each import is written in full, so bundlers emit
 * every language as a separate chunk, only downloaded when a file of that language is shown.
 */
const syntaxLoaders = {
  bash: () => import('highlight.js/lib/languages/bash'),
  css: () => import('highlight.js/lib/languages/css'),
  javascript: () => import('highlight.js/lib/languages/javascript'),
  json: () => import('highlight.js/lib/languages/json'),
  markdown: () => import('highlight.js/lib/languages/markdown'),
  php: () => import('highlight.js/lib/languages/php'),
  python: () => import('highlight.js/lib/languages/python'),
  sql: () => import('highlight.js/lib/languages/sql'),
  typescript: () => import('highlight.js/lib/languages/typescript'),
  xml: () => import('highlight.js/lib/languages/xml'),
  yaml: () => import('highlight.js/lib/languages/yaml'),
};

/** Languages detected from each file extension. */
const syntaxExtensions = {
  sh: 'bash', bash: 'bash', zsh: 'bash',
  css: 'css',
  js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
  json: 'json', jsonl: 'json',
  md: 'markdown', markdown: 'markdown',
  php: 'php',
  py: 'python',
  sql: 'sql',
  ts: 'typescript', tsx: 'typescript', mts: 'typescript', cts: 'typescript',
  xml: 'xml', html: 'xml', htm: 'xml', svg: 'xml', xhtml: 'xml',
  yml: 'yaml', yaml: 'yaml',
};

/** Other languages highlighted inside a language (`<style>` and `<script>` in HTML). */
const syntaxEmbedded = {
  xml: ['css', 'javascript'],
};

/**
 * Registers a language to highlight in `dile-text-viewer` (and in the text files of `dile-viewer`), or replaces
 * the loader of a built-in one. The loader is only called the first time a file of that language is shown.
 *
 * ```js
 * import { registerSyntax } from '@dile/viewer';
 * registerSyntax('rust', () => import('highlight.js/lib/languages/rust'), { extensions: ['rs'] });
 * ```
 *
 * @param {string} name Name of the language, the value of the `syntax` property (e.g. `"rust"`).
 * @param {() => Promise<object|Function>} loader Function that returns a promise of a highlight.js language
 * module (`import('highlight.js/lib/languages/rust')`) or of the language function itself.
 * @param {object} [options]
 * @param {string[]} [options.extensions] File extensions of the language, without the dot (e.g. `["rs"]`). They
 * are also added to the text files of `dile-viewer`.
 */
export function registerSyntax(name, loader, { extensions = [] } = {}) {
  const key = String(name || '').toLowerCase();
  if (!key || typeof loader !== 'function') {
    throw new Error('registerSyntax() needs a name and a loader function');
  }
  syntaxLoaders[key] = loader;
  for (const extension of extensions) {
    const ext = String(extension).replace(/^\./, '').toLowerCase();
    syntaxExtensions[ext] = key;
    if (!VIEWER_EXTENSIONS.text.includes(ext)) {
      VIEWER_EXTENSIONS.text.push(ext);
    }
  }
  // A language already loaded is loaded again with the new loader the next time it is used.
  registered.delete(key);
}

/**
 * Names of the languages that can be highlighted: the built-in ones and the registered ones.
 * @returns {string[]}
 */
export function availableSyntaxes() {
  return Object.keys(syntaxLoaders).sort();
}

/**
 * Language of a URL or file name, from its extension: `"javascript"`, `"python"`... or `""` when it is unknown.
 * @param {string} url
 * @returns {string}
 */
export function detectSyntax(url) {
  return syntaxExtensions[fileExtension(url)] || '';
}

/**
 * Promise of the highlight.js instance of the viewers, with its own languages (it does not touch the global
 * instance an app may use). Imported the first time some code is highlighted.
 */
let hljsPromise = null;
/** Promise of the registration of each language in that instance. */
const registered = new Map();

function getHighlighter() {
  if (!hljsPromise) {
    hljsPromise = import('highlight.js/lib/core').then((module) => module.default.newInstance());
  }
  return hljsPromise;
}

function loadLanguage(hljs, name) {
  if (!registered.has(name)) {
    const loading = syntaxLoaders[name]().then((module) => {
      const language = typeof module === 'function' ? module : module.default;
      hljs.registerLanguage(name, language);
    });
    registered.set(name, loading);
    // A failed import can be retried the next time.
    loading.catch(() => registered.delete(name));
  }
  return registered.get(name);
}

/**
 * Highlights `code` as `syntax` with highlight.js, importing highlight.js and the language the first time.
 * Returns the HTML of the highlighted code (the text is escaped, only `<span class="hljs-...">` elements are
 * added), or `null` when the language is not available.
 * @param {string} code
 * @param {string} syntax Name of a built-in or registered language.
 * @returns {Promise<string|null>}
 */
export async function highlightCode(code, syntax) {
  const name = String(syntax || '').toLowerCase();
  if (!syntaxLoaders[name]) {
    return null;
  }
  const hljs = await getHighlighter();
  const embedded = (syntaxEmbedded[name] || []).filter((other) => syntaxLoaders[other]);
  await Promise.all([loadLanguage(hljs, name), ...embedded.map((other) => loadLanguage(hljs, other).catch(() => {}))]);
  return hljs.highlight(code, { language: name, ignoreIllegals: true }).value;
}

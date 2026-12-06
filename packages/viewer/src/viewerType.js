/** Extensions of the files each viewer of `dile-viewer` shows. */
export const VIEWER_EXTENSIONS = {
  pdf: ['pdf'],
  image: ['png', 'jpg', 'jpeg', 'jfif', 'pjpeg', 'gif', 'webp', 'avif', 'svg', 'bmp', 'ico', 'apng'],
  text: [
    'txt', 'text', 'md', 'markdown', 'csv', 'tsv', 'log', 'json', 'jsonl', 'xml', 'yml', 'yaml', 'toml', 'ini', 'env',
    'js', 'mjs', 'cjs', 'ts', 'jsx', 'tsx', 'css', 'scss', 'html', 'htm', 'vue', 'svelte', 'py', 'rb', 'java',
    'kt', 'go', 'rs', 'c', 'h', 'cpp', 'cs', 'swift', 'sh', 'sql',
  ],
};

/**
 * Viewer type of a MIME type: `"pdf"`, `"image"`, `"text"` or `""` when no viewer shows it.
 * @param {string} mime e.g. `"image/png"` or `"text/plain; charset=utf-8"`.
 * @returns {string}
 */
export function viewerTypeFromMime(mime) {
  const value = String(mime || '').split(';')[0].trim().toLowerCase();
  if (!value) {
    return '';
  }
  if (value === 'application/pdf') {
    return 'pdf';
  }
  if (value.startsWith('image/')) {
    return 'image';
  }
  if (
    value.startsWith('text/')
    || value === 'application/json'
    || value === 'application/xml'
    || value === 'application/javascript'
    || value === 'application/x-yaml'
    || value.endsWith('+json')
    || value.endsWith('+xml')
  ) {
    return 'text';
  }
  return '';
}

/**
 * Extension of a URL or a file name, in lowercase, ignoring the query and the hash. Empty for `data:`
 * and `blob:` URLs and for names without extension.
 * @param {string} url
 * @returns {string}
 */
export function fileExtension(url) {
  const value = String(url || '').trim();
  if (!value || value.startsWith('data:') || value.startsWith('blob:')) {
    return '';
  }
  const name = value.split(/[?#]/)[0].split('/').pop();
  const dot = name.lastIndexOf('.');
  return dot < 0 ? '' : name.slice(dot + 1).toLowerCase();
}

/**
 * Viewer type of a URL or a file name, from its extension (or the MIME type of a `data:` URL):
 * `"pdf"`, `"image"`, `"text"` or `""` when it cannot be known without fetching the file.
 * @param {string} url
 * @returns {string}
 */
export function detectViewerType(url) {
  const value = String(url || '').trim();
  if (!value) {
    return '';
  }
  const data = /^data:([^;,]+)/i.exec(value);
  if (data) {
    return viewerTypeFromMime(data[1]);
  }
  const extension = fileExtension(value);
  if (!extension) {
    return '';
  }
  return Object.keys(VIEWER_EXTENSIONS).find((type) => VIEWER_EXTENSIONS[type].includes(extension)) || '';
}

/** Extensions of the HTML files `dile-viewer` renders with `dile-web-viewer` when `render-html` is set. */
export const HTML_EXTENSIONS = ['html', 'htm', 'xhtml'];

/**
 * Whether a MIME type is HTML (`text/html` or `application/xhtml+xml`).
 * @param {string} mime
 * @returns {boolean}
 */
export function isHtmlMime(mime) {
  const value = String(mime || '').split(';')[0].trim().toLowerCase();
  return value === 'text/html' || value === 'application/xhtml+xml';
}

/**
 * Whether a URL or a file name is an HTML file, from its extension. `data:` and `blob:` URLs and names without
 * extension return `false`: their type can only be known from their MIME type.
 * @param {string} url
 * @returns {boolean}
 */
export function isHtmlFile(url) {
  return HTML_EXTENSIONS.includes(fileExtension(url));
}

/** URL schemes allowed in links. URLs without a scheme (relative, `#anchor`, `example.com`) are allowed too. */
export const safeLinkSchemes = ['http', 'https', 'mailto', 'tel', 'ftp', 'ftps', 'sftp'];

/** URL schemes allowed in images, besides `data:image/...` (not SVG) URLs. */
export const safeImageSchemes = ['http', 'https', 'blob'];

const dataImagePattern = /^data:image\/(png|gif|jpe?g|webp|avif|bmp);/i;

/**
 * Whether a URL is safe to use as the `href` of a link or the `src` of an image of the editor.
 * Rejects `javascript:`, `vbscript:`, `data:` (except raster images for images), `file:` and any other
 * scheme not in the allowed list, also when it is obfuscated with whitespace, control characters or
 * upper case letters (`" JaVa\nscript:"`). The Markdown is often rendered elsewhere, so the editor
 * does not write those URLs.
 * @param {string} url - The URL written by the user.
 * @param {{ image?: boolean }} [options] - `image: true` checks the `src` of an image.
 * @returns {boolean}
 */
export function isSafeUrl(url, { image = false } = {}) {
  if (typeof url != 'string') {
    return false;
  }
  // Browsers ignore these characters when they read the scheme
  const normalized = url.replace(/[\u0000- \u007f-\u009f]/g, '').toLowerCase();
  if (!normalized) {
    return false;
  }
  const scheme = normalized.match(/^([a-z][a-z0-9+.-]*):/);
  if (!scheme) {
    // Relative URL, anchor, query or protocol-relative URL
    return true;
  }
  if (image && dataImagePattern.test(normalized)) {
    return true;
  }
  return (image ? safeImageSchemes : safeLinkSchemes).includes(scheme[1]);
}

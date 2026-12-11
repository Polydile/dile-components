/**
 * Icon loader for `setIconLoader()` that imports each icon by its URL, from a CDN or from a folder of
 * the site with the files of `@dile/iconlib`. Bundlers leave its `import()` as it is.
 *
 * ```js
 * setIconLoader(createUrlIconLoader('https://cdn.jsdelivr.net/npm/@dile/iconlib@2/'));
 * ```
 *
 * @param {string|URL} baseUrl - URL of the folder of `@dile/iconlib`. A relative one is resolved from the page.
 * @returns {(family: string, name: string) => Promise<any>}
 */
export function createUrlIconLoader(baseUrl) {
  const base = new URL(baseUrl, document.baseURI).href.replace(/\/?$/, '/');
  return (family, name) => import(/* webpackIgnore: true */ /* @vite-ignore */ `${base}${family}-icons/${name}.js`);
}

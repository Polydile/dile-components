/**
 * Mixin that adds `goToUrl()`, to request a client-side navigation from any component. The request is
 * handled by the root component that uses the `DileAppRouter` mixin.
 *
 * @fires dile-lib-navigate - When `goToUrl()` is called. Dispatched on `document`, not on the element. `detail`: `{ url, title }`: the target URL and the document title to set.
 */
export const DileAppNavigate = (superclass) => class extends superclass {
  /**
   * Requests a navigation to `url` by dispatching `dile-lib-navigate` on `document`.
   * @param {string} url - Target URL or path.
   * @param {string} [title] - Document title to set after navigating.
   */
  goToUrl(url, title = '') {
    document.dispatchEvent(new CustomEvent('dile-lib-navigate', {
      bubbles: true,
      composed: true,
      detail: {
        url,
        title,
      }
    }));
  }
}
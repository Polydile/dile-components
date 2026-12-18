/**
 * Text with the total number of items and the page size, shown by `dile-crud-list` and by the
 * toolbar panel of `dile-crud`.
 * @param {object} config - Resource config. `labels.countSummary(numItems, pageSize)` replaces the default text.
 * @param {object} translations - Translations of the component.
 * @param {{ numItems: number|undefined, pageSize: number }} data - `numItems` is `undefined` while loading.
 * @returns {string}
 */
export function countSummaryText(config, translations, { numItems, pageSize }) {
  if (numItems === undefined || numItems === null) {
    return translations.loading;
  }
  const size = config.customization?.disablePagination ? undefined : pageSize;
  if (typeof config.labels?.countSummary === 'function') {
    return config.labels.countSummary(numItems, size);
  }
  return `${numItems} ${translations.items_total}. ${size === undefined ? '' : translations.showing_page_size(size)}`;
}

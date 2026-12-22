// Index of the site search. The search component imports it on demand, so Vite bundles it
// with a hashed name and browsers cache it until it changes. See docs/_utilities/search-index.cjs.
const { buildSearchIndex } = require('./_utilities/search-index.cjs');

module.exports = class SearchIndex {
  data() {
    return {
      permalink: '/search-index.json',
      eleventyExcludeFromCollections: true,
    };
  }

  render({ collections }) {
    return JSON.stringify(buildSearchIndex(collections.all));
  }
};

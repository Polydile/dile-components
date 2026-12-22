import { LitElement, html, css, nothing } from 'lit';
import '@dile/ui/components/icon/icon.js';
import '@dile/iconlib/lucide-icons/search.js';

// Search of the docs site. Shows a button in the header and opens a dialog with Ctrl+K / ⌘K or "/".
// The index (/search-index.json, built by docs/search-index.11ty.cjs) and MiniSearch are loaded
// the first time the dialog opens, so visitors who don't search download nothing.

const MAX_RESULTS = 12;
const MAIN_FIELDS = ['title', 'element', 'keywords', 'section', 'tags'];

const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
// Words of a text, plus the parts of the camelCase ones: "iconPosition" is also "icon" and "position".
const splitWords = text => text
  .split(/[\n\r\p{Z}\p{P}\p{S}]+/u)
  .filter(Boolean)
  .flatMap(word => {
    const parts = word.split(/(?<=[a-z0-9])(?=[A-Z])/);
    return parts.length > 1 ? [word, ...parts] : [word];
  });
const tokenize = text => splitWords(text).map(normalize);
// Same as docs/_utilities/heading-ids.cjs: the index leaves out the ids that are the slug of the heading.
const slugify = text => text.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-');

let enginePromise;

function loadEngine() {
  enginePromise ??= Promise.all([
    import('minisearch'),
    import('/search-index.json'),
  ]).then(([{ default: MiniSearch }, { default: rows }]) => {
    const docs = rows.map(([url, title, section, element, pkg, summary, keywords, tags, status, headings, api], id) => ({
      id, url, title, section, element, package: pkg, summary, keywords, tags, status, api,
      headings: headings.map(heading => (typeof heading === 'string' ? [heading, slugify(heading)] : heading)),
    }));
    const miniSearch = new MiniSearch({
      fields: ['title', 'element', 'keywords', 'section', 'tags', 'headings', 'api', 'summary', 'package'],
      extractField: (doc, field) => {
        if (field === 'headings') return doc.headings.map(([text]) => text).join(' ');
        if (field === 'api') return doc.api.map(([name]) => name).join(' ');
        return doc[field];
      },
      tokenize: splitWords,
      // "dile" is in every element and CSS custom property: it would only add noise, in the index and in queries.
      processTerm: term => (normalize(term) === 'dile' ? null : normalize(term)),
    });
    miniSearch.addAll(docs);
    return { miniSearch, docs };
  }).catch(error => {
    enginePromise = undefined;
    throw error;
  });
  return enginePromise;
}

function search({ miniSearch, docs }, query) {
  const options = {
    boost: { title: 8, element: 6, keywords: 4, section: 2, tags: 2, summary: 1.5, headings: 1, api: 0.8, package: 0.5 },
    prefix: term => term.length > 1,
    fuzzy: term => (term.length > 3 ? 0.2 : false),
    boostDocument: id => (docs[id].status === 'deprecated' ? 0.3 : 1),
  };
  let results = miniSearch.search(query, { ...options, combineWith: 'AND' });
  if (!results.length) {
    results = miniSearch.search(query, { ...options, combineWith: 'OR' });
  }
  return results.slice(0, MAX_RESULTS).map(result => {
    const doc = docs[result.id];
    return { doc, ...sectionOf(doc, result.match, query) };
  });
}

// When some words of the query are only in the headings or the API names of the page (not in its
// title, element...), link to the section where they are.
function sectionOf(doc, match, query) {
  const matched = Object.keys(match);
  const queryTokens = tokenize(query).filter(token => token !== 'dile');
  // The terms of the index each word found: by prefix, or else by the fuzzy search.
  const termsOf = token => {
    const byPrefix = matched.filter(term => term.startsWith(token) || token.startsWith(term));
    return byPrefix.length
      ? byPrefix
      : matched.filter(term => !queryTokens.some(other => term.startsWith(other) || other.startsWith(term)));
  };
  const isMain = term => match[term].some(field => MAIN_FIELDS.includes(field));
  const terms = queryTokens
    .map(termsOf)
    .filter(tokenTerms => !tokenTerms.some(isMain))
    .flat();
  if (!terms.length) return {};

  // The words missing from the title decide; the others break ties ("datepicker min date" → minDate).
  const score = text => {
    const tokens = tokenize(text);
    const missing = terms.filter(term => tokens.includes(term)).length;
    return missing ? missing * 2 + matched.filter(term => tokens.includes(term)).length : 0;
  };
  const bestHeading = doc.headings
    .map(([text, id]) => ({ text, id, score: score(text) }))
    .sort((a, b) => b.score - a.score)[0];
  const bestApi = doc.api
    .map(([name, heading]) => ({ name, heading, score: score(name) }))
    .sort((a, b) => b.score - a.score)[0];

  if (bestApi?.score && bestApi.score >= (bestHeading?.score || 0)) {
    const heading = doc.headings[bestApi.heading];
    return { hint: heading ? `${heading[0]} › ${bestApi.name}` : bestApi.name, anchor: heading?.[1] };
  }
  if (bestHeading?.score) {
    return { hint: bestHeading.text, anchor: bestHeading.id };
  }
  return {};
}

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || '');

export class DileDocsSearch extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      --docs-search-accent: var(--dile-primary-color, #6a3cff);
      /* Outline, icon and text of the header button. The dark theme changes it in nav.css. */
      --docs-search-ink: #1e2329;
      --docs-search-field-background: #f4f4f1;
    }

    .trigger {
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0 0.25rem;
      height: 2.25rem;
      min-width: 14rem;
      padding: 0 0.6rem 0 0.75rem;
      border: 1.5px solid var(--docs-search-ink);
      border-radius: 2rem;
      background: var(--docs-search-field-background);
      color: var(--docs-search-ink);
      font: inherit;
      font-size: 0.875rem;
      cursor: pointer;
      --dile-icon-size: 1.15rem;
      --dile-icon-color: var(--docs-search-ink);
    }
    .trigger:hover {
      box-shadow: 0 0 0 3px rgba(30, 35, 41, 0.12);
    }
    .trigger:focus-visible {
      outline: 2px solid var(--docs-search-ink);
      outline-offset: 2px;
    }
    .trigger .label {
      flex: 1;
      text-align: left;
      opacity: 0.8;
    }
    kbd {
      font: inherit;
      font-size: 0.75rem;
      line-height: 1;
      padding: 0.3rem 0.4rem;
      border: 1px solid var(--docs-search-ink);
      border-radius: 0.3rem;
      opacity: 0.85;
    }
    @media (max-width: 799px) {
      .trigger .label, .trigger kbd {
        display: none;
      }
      /* Round icon button: the circle is the size of the other header icons, the touch target is 44 × 44 px. */
      .trigger {
        position: relative;
        justify-content: center;
        width: 2.75rem;
        height: 2.75rem;
        min-width: 0;
        margin: 0;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: transparent;
        --dile-icon-size: 1.05rem;
      }
      .trigger::before {
        content: '';
        position: absolute;
        width: 1.9rem;
        height: 1.9rem;
        border: 1.5px solid var(--docs-search-ink);
        border-radius: 50%;
        box-sizing: border-box;
        background: var(--docs-search-field-background);
      }
      .trigger dile-icon {
        position: relative;
      }
      .trigger:hover {
        box-shadow: none;
      }
    }

    dialog {
      box-sizing: border-box;
      width: min(40rem, calc(100vw - 1.5rem));
      max-height: min(36rem, calc(100dvh - 3rem));
      margin: 8vh auto auto;
      padding: 0;
      border: none;
      border-radius: 0.75rem;
      background: var(--dile-background-color, #fff);
      color: var(--dile-on-background-color, #303030);
      box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.35);
      overflow: hidden;
    }
    dialog[open] {
      display: flex;
      flex-direction: column;
    }
    dialog::backdrop {
      background: rgba(0, 0, 0, 0.45);
    }

    .search-box {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid rgba(128, 128, 128, 0.3);
      --dile-icon-size: 1.3rem;
      --dile-icon-color: var(--dile-primary-dark-color, #303030);
    }
    input {
      flex: 1;
      min-width: 0;
      border: none;
      outline: none;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 1.1rem;
    }
    .close {
      border: 1px solid rgba(128, 128, 128, 0.4);
      border-radius: 0.3rem;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 0.75rem;
      padding: 0.1rem 0.4rem;
      cursor: pointer;
    }

    .body {
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0.5rem;
    }
    li a {
      display: block;
      padding: 0.55rem 0.75rem;
      border-radius: 0.5rem;
      color: inherit;
      text-decoration: none;
    }
    li[aria-selected="true"] a {
      background: var(--docs-search-accent);
      color: var(--dile-on-primary-color, #fff);
    }
    .title {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0.25rem 0.5rem;
      font-weight: 600;
    }
    .title code {
      font-size: 0.85em;
      font-weight: 400;
      opacity: 0.85;
    }
    .badge {
      font-size: 0.7rem;
      font-weight: 500;
      padding: 0.05rem 0.4rem;
      border: 1px solid currentColor;
      border-radius: 1rem;
      opacity: 0.75;
    }
    .badge.status {
      text-transform: capitalize;
    }
    .hint, .summary {
      margin-top: 0.15rem;
      font-size: 0.85rem;
      opacity: 0.85;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .hint {
      font-weight: 500;
    }
    .message {
      margin: 0;
      padding: 1.5rem 1rem;
      text-align: center;
      opacity: 0.8;
    }
    footer {
      display: flex;
      gap: 1rem;
      padding: 0.5rem 1rem;
      border-top: 1px solid rgba(128, 128, 128, 0.3);
      font-size: 0.75rem;
      opacity: 0.75;
    }
    @media (pointer: coarse) {
      footer {
        display: none;
      }
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
  `;

  static properties = {
    _query: { state: true },
    _results: { state: true },
    _activeIndex: { state: true },
    _status: { state: true },
  };

  constructor() {
    super();
    this._query = '';
    this._results = [];
    this._activeIndex = 0;
    this._status = 'idle'; // idle | loading | ready | error
    this._engine = null;
    this._onDocumentKeydown = this._onDocumentKeydown.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('keydown', this._onDocumentKeydown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('keydown', this._onDocumentKeydown);
  }

  get _dialog() {
    return this.shadowRoot.querySelector('dialog');
  }

  get _input() {
    return this.shadowRoot.querySelector('input');
  }

  render() {
    const active = this._results[this._activeIndex];
    return html`
      <button class="trigger" type="button" @click=${this.open} aria-haspopup="dialog"
        aria-keyshortcuts=${isMac ? 'Meta+K' : 'Control+K'}>
        <dile-icon icon="lucide.search"></dile-icon>
        <span class="label">Search components…</span>
        <kbd>${isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      <dialog aria-label="Search the documentation" @click=${this._onDialogClick} @keydown=${this._onDialogKeydown}
        @cancel=${this._onCancel}>
        <div class="search-box">
          <dile-icon icon="lucide.search"></dile-icon>
          <input
            type="text"
            role="combobox"
            aria-label="Search components, mixins, CRUD and guides"
            aria-autocomplete="list"
            aria-controls="results"
            aria-expanded=${this._results.length > 0 ? 'true' : 'false'}
            aria-activedescendant=${active ? `result-${this._activeIndex}` : nothing}
            placeholder="Search components, mixins, CRUD and guides"
            autocomplete="off"
            spellcheck="false"
            .value=${this._query}
            @input=${this._onInput}
          >
          <button class="close" type="button" @click=${this.close} aria-label="Close the search">Esc</button>
        </div>
        <div class="body">
          ${this._renderBody()}
        </div>
        <footer aria-hidden="true">
          <span>↑ ↓ to move</span>
          <span>Enter to open</span>
          <span>Esc to close</span>
        </footer>
        <div class="visually-hidden" role="status">${this._statusMessage()}</div>
      </dialog>
    `;
  }

  _renderBody() {
    if (this._status === 'error') {
      return html`<p class="message">The search could not be loaded. Check your connection and try again.</p>`;
    }
    if (!this._query.trim()) {
      return html`<p class="message">Type the name of a component, a property, an event or a topic.</p>`;
    }
    if (this._status !== 'ready') {
      return html`<p class="message">Loading the search…</p>`;
    }
    if (!this._results.length) {
      return html`<p class="message">No results for “${this._query.trim()}”.</p>`;
    }
    return html`
      <ul id="results" role="listbox" aria-label="Results">
        ${this._results.map((result, index) => this._renderResult(result, index))}
      </ul>
    `;
  }

  _renderResult({ doc, hint, anchor }, index) {
    return html`
      <li id="result-${index}" role="option" aria-selected=${index === this._activeIndex ? 'true' : 'false'}
        @mousemove=${() => this._activate(index, false)}>
        <a href=${this._href(doc, anchor)} tabindex="-1" @click=${this._onResultClick}>
          <div class="title">
            <span>${doc.title}</span>
            ${doc.element ? html`<code>&lt;${doc.element}&gt;</code>` : nothing}
            <span class="badge">${doc.section}</span>
            ${doc.status ? html`<span class="badge status">${doc.status}</span>` : nothing}
          </div>
          ${hint
            ? html`<div class="hint">› ${hint}</div>`
            : doc.summary ? html`<div class="summary">${doc.summary}</div>` : nothing}
        </a>
      </li>
    `;
  }

  _statusMessage() {
    if (this._status !== 'ready' || !this._query.trim()) return '';
    const count = this._results.length;
    return count ? `${count} result${count === 1 ? '' : 's'}` : 'No results';
  }

  _href(doc, anchor) {
    return anchor ? `${doc.url}#${anchor}` : doc.url;
  }

  async open() {
    await this.updateComplete;
    if (!this._dialog.open) {
      this._dialog.showModal();
    }
    this._input.focus();
    this._input.select();
    this._loadEngine();
  }

  close() {
    this._dialog?.close();
  }

  async _loadEngine() {
    if (this._engine) return;
    this._status = 'loading';
    try {
      this._engine = await loadEngine();
      this._status = 'ready';
      this._runSearch();
    } catch (error) {
      console.error('The search index could not be loaded', error);
      this._status = 'error';
    }
  }

  _onInput(event) {
    this._query = event.target.value;
    if (this._status === 'error') {
      this._loadEngine();
    }
    this._runSearch();
  }

  _runSearch() {
    if (!this._engine) return;
    const query = this._query.trim();
    this._results = query ? search(this._engine, query) : [];
    this._activeIndex = 0;
    this.shadowRoot.querySelector('.body').scrollTop = 0;
  }

  _activate(index, scroll = true) {
    if (index === this._activeIndex) return;
    this._activeIndex = index;
    if (scroll) {
      this.updateComplete.then(() => {
        this.shadowRoot.getElementById(`result-${index}`)?.scrollIntoView({ block: 'nearest' });
      });
    }
  }

  _onDocumentKeydown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this._dialog?.open ? this.close() : this.open();
      return;
    }
    if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !this._isEditable(event.composedPath()[0])) {
      event.preventDefault();
      this.open();
    }
  }

  _isEditable(element) {
    return element instanceof HTMLElement
      && (element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName));
  }

  _onDialogKeydown(event) {
    const count = this._results.length;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (count) this._activate((this._activeIndex + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (count) this._activate((this._activeIndex - 1 + count) % count);
        break;
      case 'Enter': {
        const result = this._results[this._activeIndex];
        if (result && event.target === this._input) {
          event.preventDefault();
          this._navigate(this._href(result.doc, result.anchor));
        }
        break;
      }
      case 'Escape':
        // Some embedded browsers don't fire `cancel` on Escape.
        event.preventDefault();
        this.close();
        break;
    }
  }

  _onCancel(event) {
    event.preventDefault();
    this.close();
  }

  // A click on the backdrop lands on the dialog itself.
  _onDialogClick(event) {
    if (event.target === this._dialog) {
      const rect = this._dialog.getBoundingClientRect();
      const inside = event.clientX >= rect.left && event.clientX <= rect.right
        && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) this.close();
    }
  }

  _onResultClick(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    this._navigate(event.currentTarget.getAttribute('href'));
  }

  _navigate(href) {
    this.close();
    const url = new URL(href, location.href);
    if (url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '') && url.hash) {
      location.hash = url.hash;
      document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView();
    } else {
      location.href = url.href;
    }
  }
}

customElements.define('dile-docs-search', DileDocsSearch);

import { LitElement, html, css } from 'lit';

let idCounter = 0;
const generateId = (prefix) => `${prefix}-${++idCounter}`;

/**
 * Shows one of its child elements (pages) at a time, with a fade transition. The active page is set
 * by `selected`, matched by index or by the `attrForSelected` attribute. It can be linked to a selector
 * like `dile-tabs` or `dile-selector` with `selectorId`, and selects the page of a field that asks to be
 * revealed (`dile-reveal` event, e.g. a field with a validation error inside a hidden page).
 *
 * @slot - The pages. Only the selected one is displayed. They can be added or removed at any time.
 */
export class DilePages extends LitElement {
  static get properties() {
    return {
      /** Name of the attribute of the pages matched with `selected`. When empty, `selected` is the index of the page. Attribute: `attrforselected`. */
      attrForSelected: { type: String },
      /** The selected page: its index, or the value of its `attrForSelected` attribute. */
      selected: { type: String },
      /** Links the pages to a selector (`dile-tabs`, `dile-selector`) with the same `selectorId`, which changes the selected page. Attribute: `selectorid`. */
      selectorId: { type: String },
      /** CSS `display` value set on the visible page. Attribute: `showdisplay`. */
      showDisplay: { type: String },
      /** Tabs mode: marks each page as `role="tabpanel"` and links it with its `dile-tab` of the `dile-tabs` with the same `selectorId` (`aria-labelledby` / `aria-controls`). */
      tabpanels: { type: Boolean },
    };
  }
  render() {
    return html`
    <slot @slotchange="${this._onSlotChange}"></slot>
    `;
  }

  constructor() {
    super();
    /** Duration of the fade transition of the pages, in milliseconds. Applied when the pages are initialized. */
    this.transitionTime = 1000;
    this.selected = 0;
    this._pageInitialization();
    this._onSelectorIdChangedHandler = this._onSelectorIdChanged.bind(this);
    this.showDisplay = 'block';
    this.tabpanels = false;
    this._ariaPages = new Set();
    this._ariaTabs = new Set();
    this.addEventListener('dile-reveal', (e) => this._onReveal(e));
  }

  /**
   * `dile-reveal` from a field inside a hidden page: selects that page (and the linked dile-tabs).
   * Only the first page of a batch of reveals (the ones dispatched in the same task, like
   * showErrors()) is selected: the page of the first errored field.
   */
  _onReveal(e) {
    const path = e.composedPath();
    const index = this.pages.findIndex((page) => path.includes(page));
    if (index === -1) {
      return;
    }
    const page = this.pages[index];
    const value = this.attrForSelected ? page.getAttribute(this.attrForSelected) : index;
    if (value == this.selected) {
      return;
    }
    if (this._revealClaimed) {
      return;
    }
    this._revealClaimed = true;
    setTimeout(() => {
      this._revealClaimed = false;
    });
    this.selected = value;
    const tabs = this._findTabs();
    if (tabs) {
      tabs.selected = value;
      tabs.dispatchSelectedChanged?.();
    }
    e.detail?.waitFor?.push(this.updateComplete);
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }
    `;
  }
  /**
   * Private method to process the light DOM and it's elements, creating and updating necesary styles 
   *
   * @return {void}
   */
  _pageInitialization() {
    this.pages = [...this.children];
    this.pages.forEach((page) => this._initPage(page));
  }

  _initPage(page) {
    page.style.display = 'none';
    page.style.transition = `opacity ${this.transitionTime}ms`;
    page.style.opacity = '0';
  }

  _onSlotChange() {
    const pages = [...this.children];
    // It also runs for the initial pages and for the slots inside the pages (slotchange bubbles).
    if (pages.length === this.pages.length && pages.every((page, index) => page === this.pages[index])) {
      return;
    }
    this._updatePages(pages);
  }

  /**
   * Private method to register the current children as the pages. Only the selected one is left visible: with
   * `selected` as an index, it can be another one after adding, removing or moving pages.
   */
  _updatePages(pages) {
    const previousPages = new Set(this.pages);
    this.pages = pages;
    const currentPage = this._selectPage(this.selected, this.attrForSelected);
    pages.forEach((page) => {
      // The page that was already visible is not touched, so it doesn't fade in again.
      if (page !== currentPage || !previousPages.has(page)) {
        this._initPage(page);
      }
    });
    this._showCurrentPage();
    this.linkTabs();
  }

  /**
   * Replaces the content of the component with the given HTML and uses its elements as the pages.
   *
   * @param {string} htmlElements - HTML of the new pages.
   * @return {void}
   */
  initializeExternalPages(htmlElements) {
    this.innerHTML = htmlElements;
    this._updatePages([...this.children]);
  }

  /**
   * Livecycle method to ensure the view of the correct page in start 
   *
   * @return {void}
   */
  firstUpdated() {
    let page = this._selectPage(this.selected, this.attrForSelected);
    if (page) {
      page.style.display = this.showDisplay;
    }
    if(this.selectorId) {
      document.addEventListener('dile-selected-changed', this._onSelectorIdChangedHandler);
    }
    this._linkTabsWhenReady();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if(this.selectorId) {
      document.removeEventListener('dile-selected-changed', this._onSelectorIdChangedHandler);
    }
  }

  /**
   * Livecycle method. Listening changes in selected and attrForSelected properties
   *
   * @return {void}
   */
  updated(changedProperties) {
    if (this._updatedAndNotUndefined(changedProperties, 'selected') || this._updatedAndNotUndefined(changedProperties, 'attrForSelected')) {
      let lastSelected = this._getLastValueProperty(changedProperties, 'selected');
      let lastAttrForSelected = this._getLastValueProperty(changedProperties, 'attrForSelected');
      this.hidePage(lastSelected, lastAttrForSelected);
    }
    this._showCurrentPage();
    if (this.hasUpdated && (changedProperties.has('tabpanels') || changedProperties.has('attrForSelected') || changedProperties.has('selectorId'))) {
      this.linkTabs();
    }
  }

  /**
   * Private method to get the current active page
   *
   * @return {page}
   */
  _selectPage(selected, attrForSelected) {
    let page;
    if (!attrForSelected) {
      page = this.pages[selected];
    } else {
      for (let ele of this.pages) {
        if (ele.getAttribute(attrForSelected) == selected) {
          page = ele;
          break;
        }
      }
    }
    return page;
  }

  /**
   * Private method to show the current active page
   *
   * @return {page}
   */
  _showCurrentPage() {
    let page = this._selectPage(this.selected, this.attrForSelected)
    if (page) {
      page.style.display = this.showDisplay;
      setTimeout(() => {
        page.style.opacity = '1';
      }, 50);
    }
  }

  /**
   * Hides a page.
   *
   * @param {string|number} selected - The page to hide: its index, or the value of its `attrForSelected` attribute.
   * @param {string} [attrForSelected] - Attribute to match `selected`. When empty, `selected` is an index.
   * @return {void}
   */
  hidePage(selected, attrForSelected) {
    let page = this._selectPage(selected, attrForSelected)
    if (page) {
      page.style.display = 'none';
      page.style.opacity = '0';
    }
  }

  /**
   * Private method to know when a property is changed, and its value is not undefined
   * 
   * @param {changedProperties} map of the properties changed (same as you get in updated livecycle method)
   * @param {field} the name of the property you need to know is updated
   * @return {boolean}
   */
  _updatedAndNotUndefined(changedProperties, field) {
    return (changedProperties.has(field) && changedProperties.get(field) != undefined)
  }

  /**
   * Private method to get the last value of a property
   * 
   * @param {changedProperties} map of the properties changed (same as you get in updated livecycle method)
   * @param {field} the name of the property you need to know it's last value
   * @return {boolean}
   */
  _getLastValueProperty(changedProperties, field) {
    return (changedProperties.has(field)) ? changedProperties.get(field) : this[field];
  }

  _onSelectorIdChanged(e) {
    if(e.detail.selectorId == this.selectorId) {
      this.selected = e.detail.selected;
    }
  }

  async _linkTabsWhenReady() {
    this.linkTabs();
    const tabs = this._findTabs();
    if (tabs) {
      await customElements.whenDefined('dile-tabs');
      await tabs.updateComplete;
      this.linkTabs();
    }
  }

  _findTabs() {
    if (!this.selectorId) {
      return null;
    }
    const root = this.getRootNode();
    return [...root.querySelectorAll('dile-tabs')]
      .find((tabs) => tabs.selectorId === this.selectorId || tabs.getAttribute('selectorid') === this.selectorId) ?? null;
  }

  /**
   * Applies (tabpanels mode) or removes the tab panel semantics on the pages: role="tabpanel",
   * aria-labelledby pointing to the dile-tab and aria-controls from the tab to the page.
   *
   * @return {void}
   */
  linkTabs() {
    this._unlinkTabs();
    if (!this.tabpanels) {
      return;
    }
    const tabs = this._findTabs();
    const tabItems = tabs?.hasUpdated ? tabs.getItems() : [];
    this.pages.forEach((page, index) => {
      page.setAttribute('role', 'tabpanel');
      if (!page.id) {
        page.id = generateId('dile-tabpanel');
      }
      this._ariaPages.add(page);
      const pageValue = this.attrForSelected ? page.getAttribute(this.attrForSelected) : index;
      const tab = tabItems.find((item, tabIndex) => tabs.getItemValueComputed(item, tabIndex) == pageValue);
      if (tab) {
        if (!tab.id) {
          tab.id = generateId('dile-tab');
        }
        page.setAttribute('aria-labelledby', tab.id);
        tab.controlsElement = page;
        this._ariaTabs.add(tab);
      }
    });
  }

  _unlinkTabs() {
    this._ariaPages.forEach((page) => {
      page.removeAttribute('role');
      page.removeAttribute('aria-labelledby');
    });
    this._ariaTabs.forEach((tab) => {
      tab.controlsElement = undefined;
    });
    this._ariaPages.clear();
    this._ariaTabs.clear();
  }
}

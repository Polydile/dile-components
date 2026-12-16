import { LitElement, html, css } from 'lit';

const ITEM_SELECTOR = 'dile-menu-item';
const TYPEAHEAD_TIMEOUT = 500;

/**
 * List of actions and options with the keyboard navigation of the ARIA menu pattern: the menu is a
 * single tab stop, the arrow keys, Home, End and the first letters of a label move the focus, and
 * Enter or Space activate the item. It has no floating panel: place it in the page or in the
 * `content` slot of a `dile-menu-overlay`. In the `submenu` slot of a `dile-menu-item` it is a submenu.
 *
 * Name it with the `aria-label` or `aria-labelledby` attribute.
 *
 * @slot - The `dile-menu-item`, `dile-menu-group` and `dile-menu-divider` elements. Items can also be inside elements with `role="group"`.
 * @cssprop [--dile-menu-padding=0.25rem 0] - Space around the items.
 */
export class DileMenu extends LitElement {
  static get styles() {
    return css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      div {
        padding: var(--dile-menu-padding, 0.25rem 0);
      }
      /* Inherited by the items, to align the labels of the action items with the others. */
      div {
        --_dile-menu-indicator-display: none;
      }
      .checkable {
        --_dile-menu-indicator-display: block;
      }
    `;
  }

  static get properties() {
    return {
      _checkable: { state: true },
    };
  }

  constructor() {
    super();
    this._checkable = false;
    this._typeahead = '';
    this._typeaheadTimer = null;
    this._observer = new MutationObserver(() => this._syncItems());
    this.addEventListener('keydown', this._onKeydown);
    this.addEventListener('focusin', this._onFocusin);
    this.addEventListener('focusout', this._onFocusout);
    // In the capture phase, so the listeners of the app find the radio group already updated.
    this.addEventListener('dile-menu-item-selected', this._onItemSelected, true);
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'menu');
    // slotchange only tells about the direct children, not about the items inside groups.
    this._observer.observe(this, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['type', 'hidden'],
    });
    if (this.hasUpdated) {
      this._syncItems();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._observer.disconnect();
    clearTimeout(this._typeaheadTimer);
    this._typeahead = '';
  }

  render() {
    return html`
      <div class="${this._checkable ? 'checkable' : ''}" role="none">
        <slot @slotchange="${this._syncItems}"></slot>
      </div>
    `;
  }

  /**
   * Moves the focus to the item in the tab sequence: the first one, unless the focus is already in the menu.
   * @param {FocusOptions} [options] - Native focus options.
   */
  focus(options) {
    const items = this._items;
    (items.find((item) => item.tabIndex === 0) || items[0])?.focus(options);
  }

  /** Items that are not hidden, in document order, without the ones of the submenus. */
  get _items() {
    const assigned = this.shadowRoot?.querySelector('slot')?.assignedElements({ flatten: true }) || [];
    return assigned
      .flatMap((element) => element.matches(ITEM_SELECTOR) ? [element] : [...element.querySelectorAll(ITEM_SELECTOR)])
      .filter((item) => {
        if (!this._owns(item)) {
          return false;
        }
        const hidden = item.closest('[hidden]');
        // A hidden ancestor of the menu says nothing about its items.
        return !hidden || hidden.contains(this);
      });
  }

  /** False for the elements inside a submenu. */
  _owns(element) {
    const menu = element.closest('dile-menu');
    return !menu || menu === this;
  }

  _syncItems() {
    const items = this._items;
    this._checkable = items.some((item) => item.type === 'checkbox' || item.type === 'radio');
    this._setTabbable(items.find((item) => item.tabIndex === 0) || items[0], items);
  }

  _setTabbable(current, items = this._items) {
    items.forEach((item) => {
      item.tabIndex = item === current ? 0 : -1;
    });
  }

  _onFocusin(e) {
    const items = this._items;
    if (items.includes(e.target)) {
      this._setTabbable(e.target, items);
    }
  }

  _onFocusout(e) {
    const items = this._items;
    // The focus in a submenu is still inside of the menu.
    if (!items.includes(e.relatedTarget) && !this.contains(e.relatedTarget)) {
      // Every visit to the menu starts in its first item, with the submenus closed.
      this._setTabbable(items[0], items);
      items.forEach((item) => item._closeSubmenu());
    }
  }

  _onKeydown(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    const items = this._items;
    const index = items.indexOf(e.target);
    if (index === -1) {
      return;
    }
    let target;
    switch (e.key) {
      case 'ArrowDown':
        target = items[(index + 1) % items.length];
        break;
      case 'ArrowUp':
        target = items[(index - 1 + items.length) % items.length];
        break;
      case 'Home':
        target = items[0];
        break;
      case 'End':
        target = items[items.length - 1];
        break;
      default:
        if (e.key.length !== 1 || !e.key.trim()) {
          return;
        }
        target = this._searchItem(e.key, items, index);
    }
    e.preventDefault();
    target?.focus();
  }

  /** Next item whose label starts with the typed characters, ignoring case and accents. */
  _searchItem(char, items, index) {
    clearTimeout(this._typeaheadTimer);
    this._typeaheadTimer = setTimeout(() => {
      this._typeahead = '';
    }, TYPEAHEAD_TIMEOUT);
    this._typeahead += char.toLowerCase();
    // The same character again goes through its matches. A longer search keeps the current item while it matches.
    const cycling = [...this._typeahead].every((typed) => typed === this._typeahead[0]);
    const search = cycling ? this._typeahead[0] : this._typeahead;
    const start = cycling ? index + 1 : index;
    return [...items.slice(start), ...items.slice(0, start)].find((item) =>
      item._labelText.slice(0, search.length)
        .localeCompare(search, undefined, { sensitivity: 'base' }) === 0);
  }

  _onItemSelected(e) {
    // The radios of a submenu are managed by the submenu.
    if (e.target.type === 'radio' && this._items.includes(e.target)) {
      this._radioGroupOf(e.target).forEach((item) => {
        item.checked = item === e.target;
      });
    }
  }

  /** Consecutive radio items around the given one: a divider, another type of item or a `role="group"` delimit them. */
  _radioGroupOf(radio) {
    const items = this._items;
    const groupElement = radio.closest('[role="group"]');
    const sameGroup = (item, previous) => item?.type === 'radio'
      && item.closest('[role="group"]') === groupElement
      && !this._hasDividerBetween(item, previous);
    const group = [radio];
    const index = items.indexOf(radio);
    for (let i = index - 1; sameGroup(items[i], items[i + 1]); i--) {
      group.push(items[i]);
    }
    for (let i = index + 1; sameGroup(items[i], items[i - 1]); i++) {
      group.push(items[i]);
    }
    return group;
  }

  _hasDividerBetween(a, b) {
    const [first, last] = a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? [a, b] : [b, a];
    return [...this.querySelectorAll('dile-menu-divider, hr, [role="separator"]')].some((divider) =>
      this._owns(divider)
      && first.compareDocumentPosition(divider) & Node.DOCUMENT_POSITION_FOLLOWING
      && divider.compareDocumentPosition(last) & Node.DOCUMENT_POSITION_FOLLOWING);
  }
}

import { LitElement, html, css, nothing } from 'lit';
import '@dile/ui/components/icon/icon.js';
import '@dile/iconlib/lucide-icons/chevron-left.js';
import '@dile/iconlib/lucide-icons/chevron-right.js';
import { DileSmoothScroll } from '../../../mixins/smooth-scroll/index.js';

// Time without scroll events to consider that the scroll has ended.
const SCROLL_END_DELAY = 150;

// Subpixel differences between positions that are the same for the user.
const TOLERANCE = 2;

/**
 * Shows its slotted elements (cards, images, chips or any other element) in one row that scrolls
 * horizontally, with a button on each side to move to the previous or the next elements. It can also be
 * scrolled by touch, with the trackpad or with the arrow keys. Each button is only shown when there is
 * more content on its side.
 *
 * The buttons are a help for the pointer, hidden from the keyboard and screen readers: the keyboard scrolls the
 * row itself, which gets the focus when there is something to scroll, and screen readers reach all the elements.
 *
 * @fires dile-horizontal-scroll-end - When the scroll stops, whatever started it. `detail`: `{ atStart, atEnd }`: whether the row is at its start or at its end. Bubbles and is composed.
 * @slot - Elements of the row. They keep their width: they don't shrink to fit.
 * @cssprop [--dile-horizontal-scroll-gap=1rem] - Space between the elements.
 * @cssprop [--dile-horizontal-scroll-padding=0px] - Space around the elements, inside the scrolling area. Use it when their shadows or outlines are cut.
 * @cssprop [--dile-horizontal-scroll-align-items=stretch] - Vertical alignment of the elements.
 * @cssprop [--dile-horizontal-scroll-scrollbar-width=none] - `scrollbar-width` of the row: `none`, `thin` or `auto`.
 * @cssprop [--dile-horizontal-scroll-focus-outline=2px solid currentColor] - Outline of the row when it has the keyboard focus.
 * @cssprop [--dile-horizontal-scroll-button-size=40px] - Width and height of the buttons.
 * @cssprop [--dile-horizontal-scroll-button-offset=0.5rem] - Distance from the buttons to the sides.
 * @cssprop [--dile-horizontal-scroll-button-background-color=#fff] - Background color of the buttons. Falls back to `--dile-background-color`.
 * @cssprop [--dile-horizontal-scroll-button-color=#303030] - Color of the icon of the buttons. Falls back to `--dile-on-background-color`.
 * @cssprop [--dile-horizontal-scroll-button-icon-size=24px] - Size of the icon of the buttons.
 * @cssprop [--dile-horizontal-scroll-button-border=none] - Border of the buttons.
 * @cssprop [--dile-horizontal-scroll-button-border-radius=50%] - Border radius of the buttons.
 * @cssprop [--dile-horizontal-scroll-button-box-shadow=0 1px 6px rgba(0, 0, 0, 0.35)] - Shadow of the buttons.
 * @csspart scroller - The scrolling area.
 * @csspart button - Both buttons.
 * @csspart previous - The button to the previous elements.
 * @csspart next - The button to the next elements.
 */
export class DileHorizontalScroll extends DileSmoothScroll(LitElement) {
  static get styles() {
    return css`
      :host {
        display: block;
        position: relative;
        min-width: 0;
      }
      :host([hidden]) {
        display: none;
      }
      .scroller {
        display: flex;
        align-items: var(--dile-horizontal-scroll-align-items, stretch);
        gap: var(--dile-horizontal-scroll-gap, 1rem);
        padding: var(--dile-horizontal-scroll-padding, 0px);
        scroll-padding: var(--dile-horizontal-scroll-padding, 0px);
        overflow-x: auto;
        overflow-y: hidden;
        overscroll-behavior-x: contain;
        scrollbar-width: var(--dile-horizontal-scroll-scrollbar-width, none);
      }
      .scroller:focus-visible {
        outline: var(--dile-horizontal-scroll-focus-outline, 2px solid currentColor);
        outline-offset: -2px;
      }
      ::slotted(*) {
        flex-shrink: 0;
      }
      .snap {
        scroll-snap-type: x mandatory;
      }
      .snap ::slotted(*) {
        scroll-snap-align: start;
      }
      button {
        position: absolute;
        inset-block: 0;
        margin-block: auto;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        width: var(--dile-horizontal-scroll-button-size, 40px);
        height: var(--dile-horizontal-scroll-button-size, 40px);
        padding: 0;
        border: var(--dile-horizontal-scroll-button-border, none);
        border-radius: var(--dile-horizontal-scroll-button-border-radius, 50%);
        background-color: var(--dile-horizontal-scroll-button-background-color, var(--dile-background-color, #fff));
        color: var(--dile-horizontal-scroll-button-color, var(--dile-on-background-color, #303030));
        box-shadow: var(--dile-horizontal-scroll-button-box-shadow, 0 1px 6px rgba(0, 0, 0, 0.35));
        cursor: pointer;
        --dile-icon-size: var(--dile-horizontal-scroll-button-icon-size, 24px);
        --dile-icon-color: var(--dile-horizontal-scroll-button-color, var(--dile-on-background-color, #303030));
      }
      button[hidden] {
        display: none;
      }
      .previous {
        inset-inline-start: var(--dile-horizontal-scroll-button-offset, 0.5rem);
      }
      .next {
        inset-inline-end: var(--dile-horizontal-scroll-button-offset, 0.5rem);
      }
      :host(:dir(rtl)) dile-icon {
        transform: scaleX(-1);
      }
      @media (forced-colors: active) {
        button {
          border: 1px solid ButtonText;
        }
      }
    `;
  }

  static get properties() {
    return {
      /** Accessible name of the row for screen readers, like `"Related products"`. Attribute `accessible-label`. */
      accessibleLabel: { type: String, attribute: 'accessible-label' },
      /** Number of elements that each button, `scrollToNext()` and `scrollToPrevious()` move. With `0`, they move all the visible ones. */
      step: { type: Number },
      /** When the scroll stops, also after a swipe, the row always rests with an element aligned to its start. */
      snap: { type: Boolean },
      /**
       * Icon of the previous button: a `"family.name"` string of `@dile/iconlib` (e.g. `"lucide.arrow-left"`; import its module),
       * or a Lit template set as a property. In right to left pages it is mirrored. Attribute `previous-icon`.
       * @type {string|import('lit').TemplateResult}
       */
      previousIcon: { type: String, attribute: 'previous-icon' },
      /**
       * Icon of the next button, with the same values as `previousIcon`. Attribute `next-icon`.
       * @type {string|import('lit').TemplateResult}
       */
      nextIcon: { type: String, attribute: 'next-icon' },
      _atStart: { state: true },
      _atEnd: { state: true },
    };
  }

  constructor() {
    super();
    this.accessibleLabel = '';
    this.step = 0;
    this.snap = false;
    /** @type {string|import('lit').TemplateResult} */
    this.previousIcon = 'lucide.chevron-left';
    /** @type {string|import('lit').TemplateResult} */
    this.nextIcon = 'lucide.chevron-right';
    this._atStart = true;
    this._atEnd = true;
    this._items = [];
    // Destination of a scroll that is still moving, so quick clicks add up
    this._destination = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this._resizeObserver = new ResizeObserver(() => this._updateEdges());
    if (this.hasUpdated) {
      this._observe();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._resizeObserver.disconnect();
    clearTimeout(this._scrollEndTimer);
    this._destination = null;
  }

  firstUpdated() {
    this._observe();
  }

  render() {
    return html`
      <div
        class="scroller ${this.snap ? 'snap' : ''}"
        part="scroller"
        role=${this.accessibleLabel ? 'group' : nothing}
        aria-label=${this.accessibleLabel || nothing}
        tabindex=${this._atStart && this._atEnd ? nothing : '0'}
        @scroll=${this._onScroll}
        @wheel=${this._forgetDestination}
        @touchstart=${this._forgetDestination}
        @keydown=${this._forgetDestination}
      >
        <slot @slotchange=${this._observe}></slot>
      </div>
      ${this._buttonTemplate('previous', this.previousIcon, this._atStart, this.scrollToPrevious)}
      ${this._buttonTemplate('next', this.nextIcon, this._atEnd, this.scrollToNext)}
    `;
  }

  // Without the default action of mousedown, the button doesn't take the focus
  _buttonTemplate(name, icon, hidden, action) {
    return html`
      <button
        type="button"
        class=${name}
        part="button ${name}"
        tabindex="-1"
        aria-hidden="true"
        ?hidden=${hidden}
        @mousedown=${(e) => e.preventDefault()}
        @click=${() => action.call(this)}
      ><dile-icon .icon=${icon}></dile-icon></button>
    `;
  }

  /** Scrolls to the next elements: `step` elements or, without it, until the first one that is not fully visible is at the start of the row. */
  scrollToNext() {
    const { start, end, boxes } = this._measure();
    const stepBox = this._stepBox(boxes.filter((box) => box.start > start + TOLERANCE));
    if (stepBox) {
      this._scrollToBox(stepBox, 'start');
      return;
    }
    const box = boxes.find((box) => box.end > end + TOLERANCE);
    if (box) {
      // An element wider than the row, already at its start: shows its end
      this._scrollToBox(box, Math.abs(box.start - start) <= TOLERANCE ? 'end' : 'start');
    }
  }

  /** Scrolls to the previous elements: `step` elements or, without it, until the last one that is not fully visible is at the end of the row. */
  scrollToPrevious() {
    const { start, end, boxes } = this._measure();
    const hiddenBoxes = boxes.filter((box) => box.start < start - TOLERANCE).reverse();
    const stepBox = this._stepBox(hiddenBoxes);
    if (stepBox) {
      this._scrollToBox(stepBox, 'start');
      return;
    }
    const [box] = hiddenBoxes;
    if (box && this.snap && box.end - box.start <= end - start) {
      // Snap aligns the start of the elements: the first one that keeps the last hidden one fully visible
      this._scrollToBox(boxes.find(({ start: boxStart }) => boxStart >= box.end - (end - start) - TOLERANCE) ?? box, 'start');
    } else if (box) {
      this._scrollToBox(box, Math.abs(box.end - end) <= TOLERANCE ? 'start' : 'end');
    }
  }

  // Element that `step` takes to the start of the row, from the ones on a side sorted by distance. None without `step`.
  _stepBox(boxes) {
    return this.step >= 1 ? boxes[Math.min(Math.floor(this.step), boxes.length) - 1] : undefined;
  }

  get _scroller() {
    return this.shadowRoot.querySelector('.scroller');
  }

  _scrollToBox({ item }, inline) {
    this._destination = { item, inline };
    this._waitScrollEnd();
    // block: 'nearest' doesn't move the page while the element is visible
    this.smoothScrollElementIntoView(item, { block: 'nearest', inline });
  }

  // Visible area and elements, as distances from the start of the content in the text direction. With
  // a scroll in progress, the visible area is the one it will have when it ends.
  _measure() {
    const scroller = this._scroller;
    const style = getComputedStyle(scroller);
    const paddingStart = parseFloat(style.paddingInlineStart) || 0;
    const paddingEnd = parseFloat(style.paddingInlineEnd) || 0;
    const rtl = style.direction === 'rtl';
    const area = scroller.getBoundingClientRect();
    const scrolled = Math.abs(scroller.scrollLeft);

    const boxes = this._items
      .map((item) => {
        const rect = item.getBoundingClientRect();
        const start = scrolled + (rtl ? area.right - rect.right : rect.left - area.left);
        return { item, start, end: start + rect.width };
      })
      .filter((box) => box.end > box.start);

    let position = scrolled;
    const destination = boxes.find(({ item }) => item === this._destination?.item);
    if (destination) {
      position = this._destination.inline === 'start'
        ? destination.start - paddingStart
        : destination.end + paddingEnd - scroller.clientWidth;
      position = Math.max(0, Math.min(position, scroller.scrollWidth - scroller.clientWidth));
    }
    return {
      start: position + paddingStart,
      end: position + scroller.clientWidth - paddingEnd,
      boxes,
    };
  }

  // The observer always calls _updateEdges() after observing, before the next paint
  _observe() {
    if (!this.isConnected) {
      return;
    }
    this._items = this.shadowRoot.querySelector('slot').assignedElements({ flatten: true });
    this._resizeObserver.disconnect();
    [this._scroller, ...this._items].forEach((element) => this._resizeObserver.observe(element));
  }

  _updateEdges() {
    const { scrollLeft, scrollWidth, clientWidth } = this._scroller;
    const scrolled = Math.abs(scrollLeft);
    this._atStart = scrolled <= TOLERANCE;
    this._atEnd = scrolled + clientWidth >= scrollWidth - TOLERANCE;
  }

  _onScroll() {
    this._updateEdges();
    this._scrolled = true;
    this._waitScrollEnd();
  }

  // The native scrollend event is not available in all the browsers
  _waitScrollEnd() {
    clearTimeout(this._scrollEndTimer);
    this._scrollEndTimer = setTimeout(() => this._onScrollEnd(), SCROLL_END_DELAY);
  }

  _onScrollEnd() {
    this._forgetDestination();
    if (this._scrolled) {
      this._scrolled = false;
      this.dispatchEvent(new CustomEvent('dile-horizontal-scroll-end', {
        bubbles: true,
        composed: true,
        detail: { atStart: this._atStart, atEnd: this._atEnd },
      }));
    }
  }

  _forgetDestination() {
    this._destination = null;
  }
}

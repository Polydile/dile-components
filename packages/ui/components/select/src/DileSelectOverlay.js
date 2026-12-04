import { LitElement, html, css } from "lit";
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileNativeValidity, DileEmmitChange } from '../../../mixins/form/index.js';
import { DileOverlay } from '../../../mixins/overlay/index.js';
import { DileCloseDocumentClick } from '../../../mixins/close-document-click/index.js';
import { labelStyles, messageStyles } from '../../input/index.js';
import '@dile/iconlib/dile-iconlib.js';

const TYPEAHEAD_RESET_DELAY = 500;
// Mirrors DileSelectorItem's renderIconlibIcon() folder map/registration-warning convention.
const ICONLIB_FOLDERS = { material: 'material-icons', lucide: 'lucide-icons', fontawesome: 'fontawesome-icons' };
const warnedIcons = new Set();

/**
 * Select with the same API as `dile-select` (properties, methods and `element-changed`), but its
 * options are shown in a custom, accessible overlay popup (ARIA combobox + listbox pattern, with
 * keyboard navigation and typeahead) instead of the browser's native dropdown.
 *
 * The options are read from a native `<select slot="select">` placed in the light DOM, which is
 * never displayed: it is only the data source, and it is observed so options added or changed
 * later are picked up. Use `data-icon="family.name"` (dile-iconlib) on an `<option>`, or on the
 * `<select>` as a default for all options, to show an icon. `optionRenderer` renders custom
 * option content.
 *
 * @cssprop [--dile-input-width=100%] - Width of the trigger.
 * @cssprop [--dile-input-padding=7px 5px] - Padding of the trigger.
 * @cssprop [--dile-input-line-height=1.5em] - Line height of the trigger.
 * @cssprop [--dile-select-font-size=0.875em] - Font size of the trigger.
 * @cssprop [--dile-input-border-radius=5px] - Border radius of the trigger.
 * @cssprop [--dile-input-border-width=1px] - Border width of the trigger.
 * @cssprop [--dile-input-border-color=#888] - Border color of the trigger.
 * @cssprop [--dile-input-background-color=#fff] - Background color of the trigger.
 * @cssprop [--dile-input-color=#303030] - Text color of the trigger.
 * @cssprop [--dile-input-placeholder-color=#ccc] - Color of the `placeholder` text in the trigger.
 * @cssprop [--dile-select-arrow-color=#303030] - Color of the arrow icon. Change it on dark backgrounds.
 * @cssprop [--dile-input-focus-ring-width=3px] - Width of the focus ring.
 * @cssprop [--dile-input-focus-ring-color=rgba(102, 170, 255, 0.5)] - Color of the focus ring.
 * @cssprop --dile-input-focus-border-color - Border color of the trigger on focus. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop --dile-link-color - Theme color used as fallback of `--dile-input-focus-border-color`.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color of the trigger when `errored`.
 * @cssprop [--dile-input-disabled-border-color=#eee] - Border color of the trigger when `disabled`.
 * @cssprop [--dile-select-overlay-z-index=999] - z-index of the options popup.
 * @cssprop [--dile-select-overlay-color=#303030] - Text color of the options popup.
 * @cssprop [--dile-select-overlay-background-color=#fff] - Background color of the options popup.
 * @cssprop [--dile-select-overlay-border-radius=5px] - Border radius of the options popup.
 * @cssprop [--dile-select-overlay-min-width=0px] - Minimum width of the popup, which otherwise takes the trigger width. Never wider than the viewport.
 * @cssprop [--dile-select-overlay-max-height=260px] - Maximum height of the popup before it scrolls.
 * @cssprop [--dile-select-overlay-box-shadow=0 4px 10px rgba(0, 0, 0, 0.15)] - Box shadow of the popup.
 * @cssprop [--dile-select-overlay-padding=4px 0] - Padding of the popup.
 * @cssprop [--dile-select-overlay-transition=ease 0.2s] - Transition of the popup when it opens and closes.
 * @cssprop [--dile-select-overlay-option-padding=7px 10px] - Padding of each option.
 * @cssprop [--dile-select-overlay-highlighted-background-color=#eef6ff] - Background color of the highlighted option.
 * @cssprop [--dile-select-overlay-selected-font-weight=600] - Font weight of the selected option.
 * @cssprop [--dile-select-overlay-option-icon-size=16px] - Size of the option icons (trigger and popup).
 * @cssprop [--dile-select-overlay-option-icon-color=currentColor] - Color of the option icons (trigger and popup).
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the trigger.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop --dile-on-background-color - Theme color used as fallback of `--dile-input-label-color`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator added after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Left margin of the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-input-message-padding-top=4px] - Space between the trigger and the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 * @csspart option - Each option of the popup (`<li role="option">`).
 * @csspart option-highlighted - Added to the highlighted option.
 * @csspart option-selected - Added to the selected option.
 * @csspart option-content - Wrapper of the content rendered by `optionRenderer`. Any `part` declared inside the `optionRenderer` template is exposed too.
 */
export class DileSelectOverlay extends DileOverlay(DileCloseDocumentClick(DileNativeValidity(DileEmmitChange(LitElement)))) {
  static get styles() {
    return [
      labelStyles,
      messageStyles,
      css`
      * {
        box-sizing: border-box;
      }
      :host {
        display: block;
        margin-bottom: 10px;
      }
      .select-wrapper {
        position: relative;
        display: block;
        width: 100%;
      }
      #trigger {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        width: var(--dile-input-width, 100%);
        padding: var(--dile-input-padding, 7px 5px);
        line-height: var(--dile-input-line-height, 1.5em);
        font-size: var(--dile-select-font-size, 0.875em);
        font-family: inherit;
        border-radius: var(--dile-input-border-radius, 5px);
        border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
        background-color: var(--dile-input-background-color, #fff);
        color: var(--dile-input-color, #303030);
        cursor: pointer;
        text-align: left;
      }
      #trigger:disabled {
        background-color: #f5f5f5;
        border-color: var(--dile-input-disabled-border-color, #eee);
        cursor: not-allowed;
      }
      #trigger:focus-visible {
        outline: var(--dile-input-focus-ring-width, 3px) solid var(--dile-input-focus-ring-color, rgba(102, 170, 255, 0.5));
        outline-offset: calc(-1 * var(--dile-input-focus-ring-width, 3px));
        border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
      }
      #trigger.errored {
        border-color: var(--dile-input-error-border-color, #c00);
      }
      :host([hideTrigger]) #trigger {
        /* Keep the full width (used to size/position the popup) but collapse
           vertically and hide visually, since a parent composer supplies its
           own visible control and drives open()/close() directly. */
        height: 0;
        padding-top: 0;
        padding-bottom: 0;
        border-top: 0;
        border-bottom: 0;
        overflow: hidden;
        opacity: 0;
        pointer-events: none;
      }
      .trigger-text {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        overflow: hidden;
      }
      .trigger-text.placeholder {
        color: var(--dile-input-placeholder-color, #ccc);
      }
      .trigger-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .option-icon {
        display: flex;
        align-items: center;
        flex: none;
      }
      .option-icon dile-iconlib {
        --dile-icon-size: var(--dile-select-overlay-option-icon-size, 16px);
        --dile-icon-color: var(--dile-select-overlay-option-icon-color, currentColor);
      }
      .arrow-icon {
        width: 18px;
        height: 18px;
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .arrow-icon svg {
        width: 100%;
        height: 100%;
      }
      .arrow-icon path {
        fill: var(--dile-select-arrow-color, #303030);
      }
      #overlay {
        margin: 0;
        list-style: none;
        display: none;
        position: absolute;
        opacity: 0;
        box-sizing: border-box;
        z-index: var(--dile-select-overlay-z-index, 999);
        color: var(--dile-select-overlay-color, #303030);
        background-color: var(--dile-select-overlay-background-color, #fff);
        border-radius: var(--dile-select-overlay-border-radius, 5px);
        /* The popup takes the trigger width (set in updatePosition()), but it can be wider
           in compositions with a narrow trigger. Never wider than the viewport. */
        min-width: min(var(--dile-select-overlay-min-width, 0px), calc(100vw - 25px));
        max-height: var(--dile-select-overlay-max-height, 260px);
        overflow-y: auto;
        box-shadow: var(--dile-select-overlay-box-shadow, 0 4px 10px rgba(0, 0, 0, 0.15));
        padding: var(--dile-select-overlay-padding, 4px 0);
        transition: var(--dile-select-overlay-transition, ease 0.2s);
        transition-property: transform, opacity;
        transform: translateY(-6px);
      }
      #overlay.opened {
        opacity: 1;
        transform: translateY(0);
      }
      .option {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        padding: var(--dile-select-overlay-option-padding, 7px 10px);
        cursor: pointer;
        color: var(--dile-select-overlay-color, #303030);
      }
      .option.highlighted {
        background-color: var(--dile-select-overlay-highlighted-background-color, #eef6ff);
      }
      .option[aria-selected="true"] {
        font-weight: var(--dile-select-overlay-selected-font-weight, 600);
      }
      .option-content {
        display: block;
        flex: 1 1 auto;
        min-width: 0;
      }
      @media (forced-colors: active) {
        #trigger {
          border-width: var(--dile-input-border-width, 1px);
        }
        #trigger:focus-visible {
          outline: 3px solid;
        }
        .arrow-icon {
          forced-color-adjust: none;
          color: CanvasText;
        }
      }
    `];
  }

  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Text of the visible label, associated with the trigger button. */
      label: { type: String },
      /** Accessible name of the combobox trigger and the listbox, applied as aria-label only when there is no visible label */
      accessibleLabel: { type: String },
      /** Value of the selected option. */
      value: { type: String },
      /** Name of the field, sent in the `element-changed` event and used in form submissions. Reflected. */
      name: { type: String, reflect: true },
      /** Marks the field as required: shows the required indicator in the label and sets aria-required */
      required: { type: Boolean, reflect: true },
      /** Disables the trigger. */
      disabled: { type: Boolean },
      /** Shows the error state: error border color and `aria-invalid="true"` on the trigger. */
      errored: { type: Boolean },
      /** Message shown under the component (an error message when `errored`), linked to the trigger with `aria-describedby`. */
      message: { type: String },
      /** Clears `errored` and `message` when the user selects an option. */
      hideErrorOnInput: { type: Boolean },
      /** Does not dispatch `element-changed` for the initial value, when the component starts. */
      quietOnStart: { type: Boolean },
      /** Text shown on the trigger when no option is selected. Empty by default, matching
       *  dile-select's native <select> (which shows whichever option ends up selected). */
      placeholder: { type: String },
      /** Suppresses the visible trigger box, letting a parent component drive open()/close()
       *  and forward keyboard events via handleExternalKeydown() while supplying its own visible control. */
      hideTrigger: { type: Boolean, reflect: true },
      /** Optional custom renderer for the content of each option in the popup:
       *  `(option, index) => TemplateResult | string`, where `option` is `{ value, text, icon, element }`
       *  and `element` is the native <option> (useful to read its dataset). The <li role="option">
       *  itself (ids, aria-selected, highlight, click) is still managed by the component, and the
       *  trigger, typeahead, accessible name and highlightedText keep using the plain option text. */
      optionRenderer: { attribute: false },
      _activeIndex: { state: true },
      /** Display text of the currently highlighted option, readable by an external composer. */
      highlightedText: { state: true },
    };
  }

  constructor() {
    super();
    this.errored = false;
    this.hideErrorOnInput = false;
    this.hideTrigger = false;
    this.placeholder = '';
    // Sit closer to the trigger than DileOverlay's 10px default gap.
    this.moveTop = -8;
    /** @private */
    this.quiet = false;
    this._activeIndex = -1;
    this.highlightedText = '';
    this._typeaheadQuery = '';
    this._typeaheadTimeout = null;
    /** @private */
    this.internals = this.attachInternals();
    /** @private */
    this.selectId = `dile-select-overlay-${Math.random().toString(36).substr(2, 9)}`;
  }

  /** The native `<select>` in the light DOM used as the source of the options. */
  get elselect() {
    return this.querySelector("select");
  }

  /** Whether the options popup is open (or opening). Read-only. */
  get opened() {
    return this._overlayClass === 'opened' || this._opening;
  }

  /**
   * Whether the options come from the native `<select>` in the "select" slot (the default).
   * Subclasses that build `options` another way (e.g. dile-color-select, from a `colors`
   * array) return false, so the slotted `<select>` is not required nor observed.
   */
  get usesSelectElement() {
    return true;
  }

  /**
   * Available options, as `{ value, text, icon, element }` objects (`element` is the native
   * `<option>`). Read from the slotted `<select>` by default; subclasses can override it to build
   * them from another source (then return `false` from `usesSelectElement`).
   * @returns {Array<{value: string, text: string, icon: string, element: HTMLOptionElement}>}
   */
  get options() {
    return this.elselect
      ? Array.from(this.elselect.options).map(o => ({ value: o.value, text: o.textContent, icon: o.dataset.icon || this.elselect.dataset.icon, element: o }))
      : [];
  }

  /** The option object (see `options`) matching the current `value`, or `undefined`. */
  get selectedOption() {
    return this.options.find(o => o.value === (this.value ?? ''));
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.usesSelectElement) {
      return;
    }
    if (!this.elselect) {
      throw new Error('Use dile-select-overlay with a select element in the slot "select"');
    }
    if (!this.elselect.id) {
      this.elselect.id = this.selectId;
    }
    // Unlike dile-select, the native <select> is never slotted for display (it's only
    // read as the data source), so browser-native slot projection can't keep the popup
    // in sync when a consumer regenerates its <option> children (e.g. dile-select-ajax-overlay
    // re-rendering options after each search). Watch it directly instead.
    this._optionsObserver = new MutationObserver(() => {
      this.requestUpdate();
      // The option count/height can change (e.g. a search narrowing from many results down
      // to one), but DileOverlay only repositions on open/scroll/resize — without this, a
      // popup that flipped above the trigger for a tall list stays anchored at that old top
      // position once it shrinks, leaving it floating detached from the trigger.
      this.updateComplete.then(() => {
        if (this.opened) {
          this.updatePosition();
        }
      });
    });
    this._optionsObserver.observe(this.elselect, { childList: true, subtree: true, characterData: true });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._optionsObserver) {
      this._optionsObserver.disconnect();
    }
    if (this._typeaheadTimeout) {
      clearTimeout(this._typeaheadTimeout);
    }
  }

  firstUpdated() {
    super.firstUpdated();
    this.quiet = this.quietOnStart;
    if (!this.elselect) {
      return;
    }
    if (this.value) {
      this.elselect.value = this.value;
    } else {
      this.value = this.elselect.value;
    }
  }

  /**
   * Points positioning (open()/updatePosition()'s flip-to-top-or-bottom math) at an external
   * element instead of this component's own trigger. Meant for hideTrigger compositions where
   * a parent's own visible control (e.g. a search field) is the thing the popup should actually
   * avoid covering — the internal trigger is a zero-height point, so flipping "above" it doesn't
   * know to leave room for the parent's real, taller control sitting right before it.
   * Pass no argument (or a falsy value) to revert to this component's own trigger.
   */
  setTriggerElement(el) {
    this.trigger = el || this.shadowRoot.getElementById('trigger');
  }

  updatePosition() {
    // DileOverlay switches #overlay to position:fixed, so a CSS percentage width
    // would resolve against the viewport instead of the trigger. Match it in JS instead.
    if (this.trigger) {
      this.overlay.style.width = `${this.trigger.getBoundingClientRect().width}px`;
    }
    super.updatePosition();
  }

  updated(changedProperties) {
    if (changedProperties.has("value")) {
      if (this.elselect) {
        this.elselect.value = this.value ?? '';
      }
      if (this.quiet) {
        this.quiet = false;
      } else {
        this.emmitChange();
      }
      this.internals.setFormValue(this.value);
    }
  }

  render() {
    const messageId = this.message ? `${this.selectId}-message` : null;
    return html`
      <div>${this.label
          ? html`<label for="trigger" class="field-label">${this.label}</label>`
          : ""
        }<div class="select-wrapper">
          ${this.triggerTemplate}
          ${this.overlayTemplate}
        </div></div>
      ${this.message
        ? html`<div class="message ${this.errored ? 'errored-msg' : ''}" id="${messageId}" role="status" aria-live="polite"><span>${this.message}</span></div>`
        : ''
      }
    `;
  }

  /** aria-label for the trigger and the listbox: accessibleLabel, only when there is no visible label */
  get controlAriaLabel() {
    return !this.label && this.accessibleLabel ? this.accessibleLabel : undefined;
  }

  /**
   * Template of the trigger button (`role="combobox"`).
   * @protected
   */
  get triggerTemplate() {
    const selected = this.selectedOption;
    return html`
      <button
        type="button"
        id="trigger"
        role="combobox"
        aria-label="${ifDefined(this.controlAriaLabel)}"
        aria-haspopup="listbox"
        aria-expanded="${this.opened}"
        aria-controls="overlay"
        aria-activedescendant="${ifDefined(this._activeIndex >= 0 ? this._optionId(this._activeIndex) : undefined)}"
        aria-invalid="${this.errored}"
        aria-required="${ifDefined(this.required ? 'true' : undefined)}"
        aria-describedby="${ifDefined(this.message ? `${this.selectId}-message` : undefined)}"
        ?disabled="${this.disabled}"
        tabindex="${this.hideTrigger ? '-1' : '0'}"
        class="${this.errored ? 'errored' : ''}"
        @click="${this._onTriggerClick}"
        @keydown="${this.handleExternalKeydown}"
      >
        <span class="trigger-text ${selected ? '' : 'placeholder'}">${this.triggerContentTemplate(selected)}</span>
        <span class="arrow-icon" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 448" enable-background="new 0 0 256 448">
            <path d="M255.9 168c0-4.2-1.6-7.9-4.8-11.2-3.2-3.2-6.9-4.8-11.2-4.8H16c-4.2 0-7.9 1.6-11.2 4.8S0 163.8 0 168c0 4.4 1.6 8.2 4.8 11.4l112 112c3.1 3.1 6.8 4.6 11.2 4.6 4.4 0 8.2-1.5 11.4-4.6l112-112c3-3.2 4.5-7 4.5-11.4z"></path>
          </svg>
        </span>
      </button>
    `;
  }

  /**
   * Template of the options popup (`role="listbox"`).
   * @protected
   */
  get overlayTemplate() {
    const options = this.options;
    return html`
      <ul id="overlay" class="${this._overlayClass}" role="listbox" aria-label="${ifDefined(this.controlAriaLabel)}">
        ${options.map((opt, index) => {
          const highlighted = index === this._activeIndex;
          const selected = opt.value === (this.value ?? '');
          const parts = ['option', highlighted ? 'option-highlighted' : '', selected ? 'option-selected' : ''].filter(Boolean).join(' ');
          return html`
          <li
            id="${this._optionId(index)}"
            role="option"
            part="${parts}"
            class="option ${highlighted ? 'highlighted' : ''}"
            aria-selected="${selected}"
            aria-label="${ifDefined(this.optionRenderer ? opt.text.trim() : undefined)}"
            @click="${() => this.selectOption(index)}"
            @mousemove="${() => this._setActiveIndex(index, false)}"
          >${this.optionContentTemplate(opt, index)}</li>
        `;
        })}
      </ul>
    `;
  }

  /**
   * Content of the trigger: the selected option (icon + text) or the placeholder. Subclasses
   * can override it to show the selected option differently (e.g. a color swatch).
   */
  triggerContentTemplate(selected) {
    return html`${selected && selected.icon ? html`<span class="option-icon">${this.renderIconlibIcon(selected.icon)}</span>` : ''}<span class="trigger-label">${selected ? selected.text : this.placeholder}</span>`;
  }

  /** Content of each <li role="option">: optionRenderer's output when set, icon + text otherwise. */
  optionContentTemplate(opt, index) {
    if (typeof this.optionRenderer === 'function') {
      return html`<span class="option-content" part="option-content">${this.optionRenderer(opt, index)}</span>`;
    }
    return html`${opt.icon ? html`<span class="option-icon">${this.renderIconlibIcon(opt.icon)}</span>` : ''}${opt.text}`;
  }

  /**
   * Renders a dile-iconlib icon (`"family.name"`). When the icon element is not
   * registered yet it warns once in the console and re-renders when it is defined.
   * @protected
   * @param {string} icon - Icon string in the `"family.name"` format.
   */
  renderIconlibIcon(icon) {
    const dotIndex = icon.indexOf('.');
    if (dotIndex === -1) {
      return html`<dile-iconlib icon="${icon}" aria-hidden="true"></dile-iconlib>`;
    }
    const family = icon.slice(0, dotIndex);
    const name = icon.slice(dotIndex + 1);
    const tagName = `dile-${family}-icon-${name}`;
    if (customElements.get(tagName)) {
      return html`<dile-iconlib icon="${icon}" aria-hidden="true"></dile-iconlib>`;
    }
    if (!warnedIcons.has(icon)) {
      warnedIcons.add(icon);
      const folder = ICONLIB_FOLDERS[family] || family;
      console.warn(`dile-select-overlay: icon "${icon}" is not registered. Import "@dile/iconlib/${folder}/${name}.js" before using it.`);
    }
    customElements.whenDefined(tagName).then(() => this.requestUpdate());
    return '';
  }

  _optionId(index) {
    return `${this.selectId}-option-${index}`;
  }

  _indexForValue(value) {
    return this.options.findIndex(o => o.value === (value ?? ''));
  }

  _setActiveIndex(index, scroll = true) {
    this._activeIndex = index;
    const opt = this.options[index];
    this.highlightedText = opt ? opt.text : '';
    if (scroll) {
      this.updateComplete.then(() => {
        const el = this.shadowRoot.getElementById(this._optionId(index));
        if (el) {
          el.scrollIntoView({ block: 'nearest' });
        }
      });
    }
  }

  _moveActiveIndex(delta, options = this.options) {
    if (!options.length) return;
    let next = this._activeIndex;
    if (next < 0) {
      next = delta > 0 ? 0 : options.length - 1;
    } else {
      next = Math.min(Math.max(next + delta, 0), options.length - 1);
    }
    this._setActiveIndex(next);
  }

  _onTriggerClick() {
    if (this.disabled) return;
    const wasOpen = this.opened;
    this.toggle();
    if (!wasOpen) {
      this._setActiveIndex(this._indexForValue(this.value), false);
    }
  }

  /**
   * Runs the keyboard navigation of the trigger (arrows, Home/End, Enter/Space, Escape, Tab
   * and typeahead) for a `keydown` event coming from another element, e.g. the search field of
   * a component that composes this one with `hideTrigger`.
   * @param {KeyboardEvent} e - The keydown event.
   */
  handleExternalKeydown(e) {
    if (this.disabled) return;
    const options = this.options;

    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        e.preventDefault();
        const wasOpen = this.opened;
        if (!wasOpen) {
          this.open();
          this._setActiveIndex(this._indexForValue(this.value), false);
        }
        this._moveActiveIndex(e.key === 'ArrowDown' ? 1 : -1, options);
        break;
      }
      case 'Home':
        e.preventDefault();
        if (!this.opened) this.open();
        this._setActiveIndex(0);
        break;
      case 'End':
        e.preventDefault();
        if (!this.opened) this.open();
        this._setActiveIndex(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (this.opened) {
          if (this._activeIndex >= 0) {
            this.selectOption(this._activeIndex);
          } else {
            this.close();
          }
        } else {
          this._onTriggerClick();
        }
        break;
      case 'Escape':
        if (this.opened) {
          e.preventDefault();
          this.close();
        }
        break;
      case 'Tab':
        this.close();
        break;
      default:
        if (e.key && e.key.length === 1 && /\S/.test(e.key)) {
          this._handleTypeahead(e.key, options);
        }
        break;
    }
  }

  _handleTypeahead(char, options = this.options) {
    if (!options.length) return;
    if (this._typeaheadTimeout) {
      clearTimeout(this._typeaheadTimeout);
    }
    this._typeaheadQuery += char.toLowerCase();
    this._typeaheadTimeout = setTimeout(() => {
      this._typeaheadQuery = '';
    }, TYPEAHEAD_RESET_DELAY);

    const currentIndex = this.opened ? this._activeIndex : this._indexForValue(this.value);
    const startFrom = currentIndex >= 0 ? currentIndex + 1 : 0;
    const ordered = [...options.slice(startFrom), ...options.slice(0, startFrom)];
    const relativeMatch = ordered.findIndex(o => o.text.toLowerCase().startsWith(this._typeaheadQuery));
    if (relativeMatch < 0) return;

    const matchIndex = (startFrom + relativeMatch) % options.length;
    if (this.opened) {
      this._setActiveIndex(matchIndex);
    } else {
      this.selectOption(matchIndex);
    }
  }

  /**
   * Selects the option at the given index of `options`, closes the popup and, with
   * `hideErrorOnInput`, clears the error.
   * @param {number} index - Index of the option.
   */
  selectOption(index) {
    const opt = this.options[index];
    if (!opt) return;
    this.value = opt.value;
    this.close();
    this.hideErrorOnInteraction();
  }

  /** Clears `errored` and `message` when `hideErrorOnInput` is set and the field is errored. */
  hideErrorOnInteraction() {
    if (this.hideErrorOnInput && this.errored) {
      this.errored = false;
      this.message = '';
    }
  }

  /** Closes the options popup and removes the highlight. */
  close() {
    super.close();
    this._activeIndex = -1;
    this.highlightedText = '';
  }

  /** Sets the value to `undefined`. */
  clear() {
    this.value = undefined;
  }

  /**
   * Returns the native `<option>` of the slotted select with the given value.
   * @param {string} id - Value of the option.
   * @returns {HTMLOptionElement|undefined}
   */
  getOptionByValue(id) {
    if (!this.elselect) {
      return undefined;
    }
    let options = this.elselect.options;
    for (let i = 0; i < options.length; i++) {
      if (options[i].value === id) {
        return options[i];
      }
    }
  }

  /**
   * Sets the value without dispatching `element-changed`.
   * @param {string} value - The new value.
   */
  quietChange(value) {
    if (value != this.value) {
      this.quiet = true;
      this.value = value;
    }
  }
}

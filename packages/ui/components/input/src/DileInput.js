import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileNativeValidity, DileEmitChange, DileFieldMessage, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';
import { labelStyles } from './label-styles.js';
import { messageStyles } from './message-styles.js';

/**
 * Text input field with label, message and error state. It is form-associated, so it
 * works inside native `<form>` elements (value, reset, disabled fieldsets and native
 * validity) and inside `DileForm` components. It is the base class of the other
 * `dile-input-*` components, which customize it through its template getters.
 *
 * @fires dile-enter-pressed - When the user presses the Enter key in the input. Does not bubble. No `detail`.
 * @fires enter-pressed - Deprecated: same as `dile-enter-pressed`, dispatched too during 4.x. Removed in the next major version.
 * @fires input - Native `input` event of the inner input, on every keystroke. Composed, so it can be listened on the component.
 * @cssprop [--dile-input-section-width=100%] - Width of the field (label, input and message).
 * @cssprop [--dile-input-border-width=1px] - Border width of the input.
 * @cssprop [--dile-input-border-color=#888] - Border color of the input.
 * @cssprop [--dile-input-border-radius=5px] - Border radius of the input.
 * @cssprop [--dile-input-font-size=1em] - Font size of the input.
 * @cssprop [--dile-input-line-height=1.5em] - Line height of the input.
 * @cssprop [--dile-input-padding=5px] - Padding of the input.
 * @cssprop [--dile-input-background-color=#fff] - Background color of the input.
 * @cssprop [--dile-input-color=#303030] - Text color of the input.
 * @cssprop [--dile-input-text-align=left] - Text alignment of the input.
 * @cssprop [--dile-input-placeholder-color=#666] - Color of the placeholder.
 * @cssprop [--dile-input-focus-ring-width=3px] - Width of the focus outline.
 * @cssprop [--dile-input-focus-ring-color=rgba(102, 170, 255, 0.5)] - Color of the focus outline.
 * @cssprop --dile-input-focus-border-color - Border color of the focused input. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop [--dile-input-disabled-background-color=#f5f5f5] - Background of the disabled input.
 * @cssprop [--dile-input-disabled-border-color=#eee] - Border color of the disabled input.
 * @cssprop --dile-input-disabled-color - Text color when disabled. Defaults to a soft tone of `--dile-input-color`.
 * @cssprop --dile-input-disabled-placeholder-color - Color of the placeholder when disabled. Defaults to a soft tone of `--dile-input-placeholder-color`.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color when `errored`.
 * @cssprop --dile-input-error-background-color - Background color when `errored`. Defaults to `--dile-input-background-color`, then `#fff`.
 * @cssprop --dile-input-label-color - Color of the label and the `labelRight` text. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the input.
 * @cssprop [--dile-input-label-right-margin-left=10px] - Space between the input and the `labelRight` text.
 * @cssprop [--dile-input-label-right-font-size=1.2em] - Font size of the `labelRight` text.
 * @cssprop [--dile-input-addon-background-color=#f3f4f6] - Background color of the `addonStart` and `addonEnd` boxes.
 * @cssprop --dile-input-addon-color - Text color of the addons. Defaults to `--dile-input-color`, then `#303030`.
 * @cssprop [--dile-input-addon-padding=5px 12px] - Padding of the addons.
 * @cssprop --dile-input-addon-font-size - Font size of the addons. Defaults to `--dile-input-font-size`, then `1em`.
 * @cssprop --dile-input-addon-border-color - Border color of the addons. Defaults to `--dile-input-border-color`, then `#888`.
 * @csspart addon-start - The `addonStart` box.
 * @csspart addon-end - The `addonEnd` box.
 * @cssprop [--dile-input-message-padding-top=4px] - Space between the input and the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 * @cssprop [--dile-required-indicator="*"] - Text of the required indicator after the label (a CSS string, with quotes).
 * @cssprop [--dile-required-indicator-margin=0.2em] - Space between the label and the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 */
export class DileInput extends DileFieldMessage(DileNativeValidity(DileEmitChange(LitElement))) {

    static get properties() {
        return {
          /** Text of the label shown above the input. */
          label: { type: String },

          /** Accessible name of the input, applied as `aria-label` only when there is no visible `label`. Attribute `accessiblelabel`. */
          accessibleLabel: { type: String },

          /** Type of the native input: `text`, `password`, `email`, `number`, `tel`, `url`, `search`, `date`, `time`, `datetime`, `datetime-local`, `month` or `week`. Other values render a `text` input. */
          type: { type: String },

          /** Placeholder of the input. */
          placeholder: { type: String },

          /** Disables the input. */
          disabled: { type: Boolean },

          /** Marks the field as required: shows the required indicator in the label and sets `aria-required`. The component does not show an error by itself. */
          required: { type: Boolean, reflect: true },

          /** Value of the input. Every change dispatches `element-changed` and updates the form value. */
          value: { type: String },

          /** Name of the field, used by forms (`DileForm`, native `<form>`) and in the `element-changed` detail. */
          name: { type: String, reflect: true },

          /** Disables the autocomplete of the input (`autocomplete="off"`). Attribute `disableautocomplete`. */
          disableAutocomplete: { type: Boolean },

          /** Value of the `autocomplete` attribute of the input (e.g. `"email"`, `"new-password"`). Defaults to `"on"`. Ignored when `disableAutocomplete` is set. */
          autocomplete: { type: String },

          /** Virtual keyboard shown on touch devices, applied as the `inputmode` attribute of the input: `none`, `text`, `decimal`, `numeric`, `tel`, `search`, `email` or `url`. It does not change `type` nor restrict what can be typed. Attribute `inputmode`. `dile-input-number` (`decimal`) and `dile-input-phone` (`tel`) ignore it and keep their own. */
          inputMode: { type: String, reflect: true },

          /** Makes the input read only. */
          readonly: { type: Boolean },

          /** Selects all the content of the input when it gets the focus. Attribute `selectonfocus`. */
          selectOnFocus: { type: Boolean },

          /** Text placed on the right side of the input (e.g. a unit). Attribute `labelright`. */
          labelRight: { type: String },

          /** Text shown in a box joined to the start of the input (left in left-to-right pages), like `@` or `https://`. Attribute `addonstart`. */
          addonStart: { type: String },

          /** Text shown in a box joined to the end of the input (right in left-to-right pages), like `@example.com` or `€`. Attribute `addonend`. */
          addonEnd: { type: String },

          /** Clears the error (`errored` and `message`) when the user types. Attribute `hideerroroninput`. */
          hideErrorOnInput: { type: Boolean },

          /** Moves the focus to the input after the first render. Attribute `focusonstart`. */
          focusOnStart: { type: Boolean },

          /** Disabled state inherited from an ancestor fieldset or form */
          _formDisabled: { state: true },
        };
    }

    static get formAssociated() {
      return true;
    }

    constructor() {
        super();
        this.placeholder = '';
        this.label = '';
        this.labelRight = '';
        this.addonStart = '';
        this.addonEnd = '';
        this.value = '';
        this.disabled = false;
        this.required = false;
        this.disableAutocomplete = false;
        this.name = '';
        this.type = 'text';
        /** Input types accepted by `type`; other values render a `text` input. */
        this.types = ['text', 'password', 'email', 'number', 'tel', 'url', 'search', 'date', 'time', 'datetime', 'datetime-local', 'month', 'week'];
        this._formDisabled = false;
        /** `ElementInternals` of the form-associated element. */
        this.internals = this.attachInternals();
    }

    /** Called by the browser when the owner form is reset: restores the value of the value attribute */
    formResetCallback() {
      super.formResetCallback?.();
      this.value = this.getAttribute('value') ?? '';
      this.clearError();
    }

    /** Called by the browser when an ancestor fieldset or form is disabled or enabled */
    formDisabledCallback(disabled) {
      this._formDisabled = disabled;
    }

    firstUpdated() {
      if(this.focusOnStart) {
        this.focus();
      }
    }

    updated(changedProperties) {
      if(changedProperties.has('value')) {
        this.emitChange();
        this.internals.setFormValue(this.value ?? '');
      }
    }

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
            :host([type="hidden"]) {
              display: none;
            }
            main {
              width: var(--dile-input-section-width, 100%);
            }
            input {
              box-sizing: border-box;
              border-radius: var(--dile-input-border-radius, 5px);
              border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
              font-size: var(--dile-input-font-size, 1em);
              line-height: var(--dile-input-line-height, 1.5em);
              padding: var(--dile-input-padding, 5px);
              background-color: var(--dile-input-background-color, #fff);
              color: var(--dile-input-color, #303030);
              text-align: var(--dile-input-text-align, left);
              width: 100%;
              flex-grow: 1;
            }
            input:focus {
              outline: var(--dile-input-focus-ring-width, 3px) solid var(--dile-input-focus-ring-color, rgba(102, 170, 255, 0.5));
              outline-offset: calc(-1 * var(--dile-input-focus-ring-width, 3px));
              border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
            }
            input::placeholder {
              color: var(--dile-input-placeholder-color, #666);
            }
            input:disabled {
              background-color: var(--dile-input-disabled-background-color, #f5f5f5);
              border-color: var(--dile-input-disabled-border-color, #eee);
              color: var(--dile-input-disabled-color, color-mix(in srgb, var(--dile-input-color, #303030) 72%, transparent));
            }
            input:disabled::placeholder {
              color: var(--dile-input-disabled-placeholder-color, color-mix(in srgb, var(--dile-input-placeholder-color, #666) 75%, transparent));
            }
            .errored {
              border-color: var(--dile-input-error-border-color, #c00);
              background-color: var(--dile-input-error-background-color, var(--dile-input-background-color, #fff));
            }
            section.for-input {
              display: flex;
              align-items: center;
              width: 100%;
            }
            .input-group {
              display: flex;
              align-items: stretch;
              flex-grow: 1;
              min-width: 0;
            }
            .input-group input {
              min-width: 0;
            }
            .addon {
              display: flex;
              align-items: center;
              white-space: nowrap;
              padding: var(--dile-input-addon-padding, 5px 12px);
              font-size: var(--dile-input-addon-font-size, var(--dile-input-font-size, 1em));
              line-height: var(--dile-input-line-height, 1.5em);
              color: var(--dile-input-addon-color, var(--dile-input-color, #303030));
              background-color: var(--dile-input-addon-background-color, #f3f4f6);
              border: var(--dile-input-border-width, 1px) solid var(--dile-input-addon-border-color, var(--dile-input-border-color, #888));
            }
            .addon-start {
              border-inline-end: none;
              border-start-start-radius: var(--dile-input-border-radius, 5px);
              border-end-start-radius: var(--dile-input-border-radius, 5px);
            }
            .addon-end {
              border-inline-start: none;
              border-start-end-radius: var(--dile-input-border-radius, 5px);
              border-end-end-radius: var(--dile-input-border-radius, 5px);
            }
            .has-addon-start input {
              border-start-start-radius: 0;
              border-end-start-radius: 0;
            }
            .has-addon-end input {
              border-start-end-radius: 0;
              border-end-end-radius: 0;
            }
            .addon.errored {
              border-color: var(--dile-input-error-border-color, #c00);
            }
            .addon.disabled {
              border-color: var(--dile-input-disabled-border-color, #eee);
              color: var(--dile-input-disabled-color, color-mix(in srgb, var(--dile-input-color, #303030) 72%, transparent));
            }
            .labelright {
              margin-left: var(--dile-input-label-right-margin-left, 10px);
              color: var(--dile-input-label-color, var(--dile-on-background-color, #59e));
              font-size: var(--dile-input-label-right-font-size, 1.2em);
            }
          `
        ];
    }

    render() {
        return html`
          <main>
            ${this.labelTemplate}
            <section class="for-input">
              ${this.fieldStartTemplate}
              ${this.inputGroupTemplate}
              ${this.fieldEndTemplate}
              ${this.labelRightTemplate}
            </section>
            ${this.messageTemplate}
          </main>
        `;
    }

    /** Template of the visible label. Override to customize it. */
    get labelTemplate() {
      return this.label
        ? html`<label for="textField" class="field-label">${this.label}</label>`
        : '';
    }

    /**
     * Template of the native input. Subclasses should reuse it instead of copying it,
     * customizing it through `inputType`, `computeValue()`, `computeAutocomplete()`,
     * `inputModeValue` and the event handlers (`_input`, `doKeydown`, `doBlur`, `doFocus`).
     */
    get inputTemplate() {
      return html`
        <input
          type="${this.inputType}"
          id="textField"
          name="${this.name}"
          inputmode="${ifDefined(this.inputModeValue)}"
          aria-label="${ifDefined(this.inputAriaLabel)}"
          aria-invalid="${ifDefined(this.errored ? 'true' : undefined)}"
          aria-required="${ifDefined(this.required ? 'true' : undefined)}"
          aria-describedby="${ifDefined(this.inputDescribedBy)}"
          placeholder="${this.placeholder}"
          ?disabled="${this.isDisabled}"
          ?readonly="${this.readonly}"
          autocomplete="${this.computeAutocomplete()}"
          .value="${this.computeValue(this.value)}"
          class="${this.errored ? 'errored' : ''}"
          @keypress="${this._lookForEnter}"
          @keydown="${this.doKeydown}"
          @input="${this._input}"
          @blur="${this.doBlur}"
          @focus="${this.doFocus}"
        />
      `;
    }

    /**
     * The input with its `addonStart` and `addonEnd` boxes. Without addons it is just `inputTemplate`.
     */
    get inputGroupTemplate() {
      if (!this.addonStart && !this.addonEnd) {
        return this.inputTemplate;
      }
      const classes = [
        'input-group',
        this.addonStart ? 'has-addon-start' : '',
        this.addonEnd ? 'has-addon-end' : '',
      ].join(' ');
      return html`
        <div class=${classes}>
          ${this.addonTemplate(this.addonStart, 'start')}
          ${this.inputTemplate}
          ${this.addonTemplate(this.addonEnd, 'end')}
        </div>
      `;
    }

    /**
     * Template of an addon box. Override to customize it.
     * @param {string} text - Text of the addon.
     * @param {'start'|'end'} position - Side of the input.
     */
    addonTemplate(text, position) {
      if (!text) {
        return '';
      }
      const state = this.errored ? 'errored' : (this.isDisabled ? 'disabled' : '');
      return html`<span id="addon-${position}" part="addon-${position}" class="addon addon-${position} ${state}">${text}</span>`;
    }

    /** Content placed inside the field row, before the input (e.g. a prefix selector) */
    get fieldStartTemplate() {
      return '';
    }

    /** Content placed inside the field row, after the input (e.g. an action button) */
    get fieldEndTemplate() {
      return '';
    }

    /** Template of the `labelRight` text. Override to customize it. */
    get labelRightTemplate() {
      return this.labelRight
        ? html`<span class="labelright">${this.labelRight}</span>`
        : '';
    }

    /** Type applied to the native input */
    get inputType() {
      return this.availableType(this.type);
    }

    /** inputmode applied to the native input: the `inputMode` property. Undefined means no attribute. Override it to set a fixed one. */
    get inputModeValue() {
      return this.inputMode || undefined;
    }

    /**
     * Value of the `autocomplete` attribute of the native input: `off` with
     * `disableAutocomplete`, else `autocomplete` or `on`.
     * @returns {string}
     */
    computeAutocomplete() {
      if (this.disableAutocomplete) {
        return 'off';
      }
      return this.autocomplete || 'on';
    }

    /** True when the field is disabled by its own property or by a disabled ancestor fieldset/form */
    get isDisabled() {
      return this.disabled || this._formDisabled;
    }

    /** Id of the element describing the input (the message), if any */
    get messageDescribedBy() {
      return this.message ? FIELD_MESSAGE_ID : undefined;
    }

    /** Ids of the elements describing the input: the addons and the message */
    get inputDescribedBy() {
      const ids = [
        this.addonStart ? 'addon-start' : '',
        this.addonEnd ? 'addon-end' : '',
        this.messageDescribedBy ?? '',
      ].filter(Boolean);
      return ids.length ? ids.join(' ') : undefined;
    }

    /** aria-label for the inner input: accessibleLabel, only when there is no visible label */
    get inputAriaLabel() {
      return !this.label && this.accessibleLabel ? this.accessibleLabel : undefined;
    }

    /**

     * Dispatches `dile-enter-pressed` (and the deprecated `enter-pressed`) when the key is Enter.

     * @private

     */
    _lookForEnter(e) {
        let keycode = (e.keyCode ? e.keyCode : e.which);
        if (keycode == '13') {
            this.dispatchEvent(new CustomEvent('dile-enter-pressed'));
            // Deprecated name, dispatched too during 4.x. Removed in the next major version.
            this.dispatchEvent(new CustomEvent('enter-pressed'));
        }
    }
    _input(e) {
        this.value = e.target.value;
        if (this.hideErrorOnInput && this.errored) {
          this.clearError();
        }
    }

    /**
     * Returns the type if it is one of the accepted `types`, or `text`.
     * @param {string} type - Requested input type.
     * @returns {string}
     */
    availableType(type) {
        if(this.types.includes(type)) {
            return type;
        }
        return 'text';
    }

    /** The native `<input>` element, or `null` before the first render. */
    get el() {
        return this.shadowRoot?.querySelector('input') ?? null;
    }

    /**
     * Hook for the `keydown` event of the native input. Empty; override it in subclasses.
     * @param {KeyboardEvent} e - The event.
     */
    doKeydown() {
      //
    }

    /**
     * Hook for the `blur` event of the native input. Empty; override it in subclasses.
     * @param {FocusEvent} e - The event.
     */
    doBlur() {
      //
    }

    /**
     * Hook for the `focus` event of the native input. Selects the content when `selectOnFocus` is set.
     * @param {FocusEvent} e - The event.
     */
    doFocus() {
      if(this.selectOnFocus) {
        this.el.select();
      }
    }

    /**
     * Value shown in the native input for a `value`. Returns the value, or `''` for
     * `null` / `undefined`; subclasses override it to format the value.
     * @param {*} value - The `value` property.
     * @returns {string}
     */
    computeValue(value) {
      return value ?? '';
    }

    /**
     * Moves the focus to the native input. Waits for the first render if needed.
     * @param {FocusOptions} [options] - Native focus options.
     */
    focus(options) {
      if (this.el) {
        this.el.focus(options);
      } else {
        this.updateComplete.then(() => this.el?.focus(options));
      }
    }
}

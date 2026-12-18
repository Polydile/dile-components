import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileEmitChange, DileFieldMessage, DileNativeValidity, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';
import { messageStyles } from '../../input/src/message-styles.js';
import { labelStyles } from '../../input/src/label-styles.js';

/**
 * Group of joined buttons (`dile-segment`) to choose one of a few options, like the view of a list
 * or the period of a report. The background of the selected option slides to the new one.
 *
 * It is also a form field: form associated (it sends its `value` in a native `<form>`), with `name`,
 * `label`, `required` and a help / error message below it. It follows the ARIA radiogroup pattern:
 * one tab stop, and the arrow keys, Home and End change the selection.
 *
 * @fires dile-segmented-control-changed - When the user selects another option. Not fired when `value` is set from outside. Bubbles and is composed. `detail`: `{ name, value }`.
 * @fires element-changed - When the value changes after the first render, also from outside. Bubbles and is composed. `detail`: `{ name, value }`.
 * @slot - The `dile-segment` elements.
 * @cssprop --dile-segmented-control-background-color - Background color of the control. Defaults to 8% of `--dile-on-background-color`.
 * @cssprop [--dile-segmented-control-border=none] - Border of the control.
 * @cssprop [--dile-segmented-control-border-radius=0.6rem] - Border radius of the control.
 * @cssprop [--dile-segmented-control-padding=0.25rem] - Space between the edge of the control and the options.
 * @cssprop [--dile-segmented-control-gap=0] - Space between the options.
 * @cssprop [--dile-segmented-control-option-padding=0.4rem 0.8rem] - Padding of the options.
 * @cssprop [--dile-segmented-control-option-border-radius=0.35rem] - Border radius of the options.
 * @cssprop [--dile-segmented-control-font-size=0.9rem] - Font size of the options.
 * @cssprop [--dile-segmented-control-font-weight=bold] - Font weight of the options.
 * @cssprop [--dile-segmented-control-icon-size=1.2em] - Size of the icons.
 * @cssprop [--dile-segmented-control-icon-separation=0.4em] - Space between the icon and the text.
 * @cssprop --dile-segmented-control-text-color - Text and icon color of the options. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-segmented-control-selected-text-color - Text and icon color of the selected option. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop --dile-segmented-control-selected-background-color - Background color of the selected option. Defaults to `--dile-primary-color`, then `#7BB93D`.
 * @cssprop [--dile-segmented-control-selected-box-shadow=0 1px 2px rgba(0, 0, 0, 0.2)] - Box shadow of the selected option.
 * @cssprop --dile-segmented-control-focus-color - Color of the keyboard focus ring. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-segmented-control-disabled-opacity=0.4] - Opacity of the disabled options, or of the whole control when it is disabled.
 * @cssprop [--dile-segmented-control-transition-duration=0.25s] - Duration of the change between options. `0s` removes the animation, like the reduced motion setting of the system.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space below the label.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator shown after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Left margin of the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 */
export class DileSegmentedControl extends DileFieldMessage(DileNativeValidity(DileEmitChange(LitElement))) {
  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Value of the selected option. Without a value, or with one that no option has, none is selected. */
      value: { type: String },
      /** Name of the field, sent in the events and used in the form submissions. Reflected. */
      name: { type: String, reflect: true },
      /** Label shown above the options. It is also the accessible name of the group. */
      label: { type: String },
      /** Accessible name of the group when there is no visible `label`. Attribute `accessiblelabel`. */
      accessibleLabel: { type: String },
      /** Shows only the icons of the options that have one. Their texts are still the accessible names, and appear as tooltips. Attribute `icon-only`. */
      iconOnly: { type: Boolean, attribute: 'icon-only' },
      /** The control takes all the available width, with options of the same size. Attribute `full-width`. Reflected. */
      fullWidth: { type: Boolean, reflect: true, attribute: 'full-width' },
      /** Marks the field as required: shows the required indicator in the label and sets `aria-required`. Reflected. */
      required: { type: Boolean, reflect: true },
      /** Disables the control and all its options. A disabled ancestor `<fieldset>` disables it too. Reflected. */
      disabled: { type: Boolean, reflect: true },
      /** Clears the error message when the user selects an option. Attribute `hideerroroninput`. */
      hideErrorOnInput: { type: Boolean },
      _formDisabled: { state: true },
    };
  }

  static get styles() {
    return [
      labelStyles,
      messageStyles,
      css`
        :host {
          display: inline-block;
          max-width: 100%;
          vertical-align: middle;
        }
        :host([full-width]) {
          display: block;
        }
        .track {
          display: inline-flex;
          flex-wrap: wrap;
          gap: var(--dile-segmented-control-gap, 0);
          box-sizing: border-box;
          max-width: 100%;
          padding: var(--dile-segmented-control-padding, 0.25rem);
          border: var(--dile-segmented-control-border, none);
          border-radius: var(--dile-segmented-control-border-radius, 0.6rem);
          background-color: var(--dile-segmented-control-background-color, color-mix(in srgb, var(--dile-on-background-color, #303030) 8%, transparent));
          vertical-align: top;
          /* Keeps the background of the selected option, with a negative z-index, over this one */
          isolation: isolate;
        }
        :host([full-width]) .track {
          display: flex;
        }
        :host([full-width]) ::slotted(dile-segment) {
          flex: 1 1 0;
        }
        .track.disabled {
          opacity: var(--dile-segmented-control-disabled-opacity, 0.4);
        }
      `,
    ];
  }

  constructor() {
    super();
    this.iconOnly = false;
    this.fullWidth = false;
    this.required = false;
    this.disabled = false;
    this._formDisabled = false;
    /** @private */
    this.internals = this.attachInternals();
  }

  render() {
    return html`
      ${this.label ? html`<span id="label" class="label field-label">${this.label}</span>` : ''}
      <div
        class="track ${this.isDisabled ? 'disabled' : ''}"
        role="radiogroup"
        aria-labelledby=${ifDefined(this.label ? 'label' : undefined)}
        aria-label=${ifDefined(this.label ? undefined : this.accessibleLabel || undefined)}
        aria-required=${ifDefined(this.required ? 'true' : undefined)}
        aria-invalid=${ifDefined(this.errored ? 'true' : undefined)}
        aria-disabled=${ifDefined(this.isDisabled ? 'true' : undefined)}
        aria-describedby=${ifDefined(this.message ? FIELD_MESSAGE_ID : undefined)}
        @dile-segment-selected=${this._segmentSelected}
        @keydown=${this._onKeydown}
      >
        <slot @slotchange=${this._updateSegments}></slot>
      </div>
      ${this.messageTemplate}
    `;
  }

  firstUpdated() {
    this._defaultValue = this.value;
  }

  updated(changedProperties) {
    this._updateSegments();
    if (changedProperties.has('value')) {
      this.internals.setFormValue(this.isEmpty() ? null : String(this.value));
      if (this._initialized) {
        this.emitChange();
      }
    }
    this._initialized = true;
  }

  /** The `dile-segment` elements of the control. */
  get segments() {
    return [...this.querySelectorAll('dile-segment')];
  }

  /** `true` when the field is disabled by its own property or by a disabled ancestor fieldset. */
  get isDisabled() {
    return this.disabled || this._formDisabled;
  }

  /** Inner element the browser points to when it reports a validation error: the option in the tab order. */
  get el() {
    return this.segments.find((segment) => segment.tabbable)?.el ?? null;
  }

  /** Returns `true` when there is no value. */
  isEmpty() {
    return this.value === undefined || this.value === null || this.value === '';
  }

  /** Removes the selection. */
  clear() {
    this.value = '';
  }

  /**
   * Moves the focus to the selected option, or to the first one.
   * @param {FocusOptions} [options] - Native focus options.
   */
  focus(options) {
    this.el?.focus(options);
  }

  /** Called by the browser when an ancestor fieldset is disabled or enabled. */
  formDisabledCallback(disabled) {
    this._formDisabled = disabled;
  }

  /** Called by the browser when the owner form is reset: restores the initial value. */
  formResetCallback() {
    super.formResetCallback?.();
    this.value = this._defaultValue;
  }

  /** Called by the browser when it restores the form, for example after going back to the page. */
  formStateRestoreCallback(state) {
    this.value = state ?? '';
  }

  /** @private Copies the state of the control to its options, and animates the change of the selected one. */
  _updateSegments() {
    const segments = this.segments;
    const selected = this.isEmpty() ? undefined : segments.find((segment) => segment.value === String(this.value));
    const tabbable = selected && !selected.disabled ? selected : segments.find((segment) => !segment.disabled);
    const previous = segments.find((segment) => segment.selected);
    const from = previous?.capsuleRect;
    for (const segment of segments) {
      segment.selected = segment === selected;
      segment.tabbable = segment === tabbable;
      segment.controlDisabled = this.isDisabled;
      segment.iconOnly = this.iconOnly;
    }
    if (this._initialized && selected && selected !== previous) {
      selected.updateComplete.then(() => selected.slideFrom(from));
    }
  }

  /** @private */
  _segmentSelected(e) {
    e.stopPropagation();
    this._pick(e.detail.value);
  }

  /** @private Arrow keys, Home and End: move the selection and the focus, skipping the disabled options. */
  _onKeydown(e) {
    const segments = this.segments.filter((segment) => !segment.disabled);
    if (this.isDisabled || !segments.length || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    const last = segments.length - 1;
    const current = segments.indexOf(e.target.closest?.('dile-segment'));
    const rtl = getComputedStyle(this).direction === 'rtl';
    let index;
    switch (e.key) {
      case 'ArrowDown':
      case rtl ? 'ArrowLeft' : 'ArrowRight':
        index = current === last ? 0 : current + 1;
        break;
      case 'ArrowUp':
      case rtl ? 'ArrowRight' : 'ArrowLeft':
        index = current <= 0 ? last : current - 1;
        break;
      case 'Home':
        index = 0;
        break;
      case 'End':
        index = last;
        break;
      default:
        return;
    }
    e.preventDefault();
    segments[index].focus();
    this._pick(segments[index].value);
  }

  /** @private Sets the value chosen by the user. */
  _pick(value) {
    if (this.isDisabled || (!this.isEmpty() && String(this.value) === value)) {
      return;
    }
    this.value = value;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
    this.dispatchEvent(new CustomEvent('dile-segmented-control-changed', {
      bubbles: true,
      composed: true,
      detail: { name: this.name, value },
    }));
  }
}

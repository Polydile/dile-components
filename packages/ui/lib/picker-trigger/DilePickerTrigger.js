import { css, html, nothing } from 'lit';
import { TRIGGER_ID, pickerTriggerStyles, pickerTriggerTemplate, clearFooterTemplate, openOnArrowKeys } from './picker-trigger.js';

/**
 * Mixin for the fields based on `DileInputIcon` that open a picker in a `dile-menu-overlay`
 * (`dile-datepicker`, `dile-time-picker`). It adds the mode where nothing can be typed: the input and
 * the icon button are replaced by a button that looks like an input and opens the picker.
 *
 * The component has the `opened` property and implements:
 * - `_usesTrigger`: whether the mode is on.
 * - `_overlayTemplate(trigger)`: the overlay with the given trigger. In this mode it needs the
 *   `trigger-only` class, and `PANEL_ID` as the id of its content.
 * - `_triggerTexts`: `{ placeholder, dialogLabel, clear }`.
 * - `_openPicker()` and `_clearFromPicker()`, called from the trigger and from the clear button.
 * @internal
 */
export const DilePickerTrigger = (superclass) => class extends superclass {
  static get styles() {
    return [
      super.styles,
      pickerTriggerStyles,
      css`
        dile-menu-overlay.trigger-only {
          display: block;
          flex-grow: 1;
          min-width: 0;
        }
        .trigger-only .trigger-container {
          display: block;
          width: 100%;
        }
        .trigger[aria-readonly="true"] {
          cursor: default;
        }
        .trigger-text {
          flex-grow: 1;
          text-align: var(--dile-input-text-align, left);
        }
        .has-addon-start .trigger {
          border-start-start-radius: 0;
          border-end-start-radius: 0;
        }
        .has-addon-end .trigger {
          border-start-end-radius: 0;
          border-end-end-radius: 0;
        }
        .footer {
          margin: 0 0.5rem 0.5rem;
        }
      `,
    ];
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    const usesTrigger = this._usesTrigger;
    // The overlay is removed or replaced without closing it
    if (this.opened && (usesTrigger !== this._usedTrigger || (usesTrigger && !this._canOpenPicker))) {
      this.opened = false;
    }
    this._usedTrigger = usesTrigger;
  }

  /** @private Whether the trigger can open the picker. */
  get _canOpenPicker() {
    return !this.isDisabled && !this.readonly;
  }

  /** @protected Without an icon button when the trigger is used: the icon is inside the field. */
  get fieldEndTemplate() {
    return this._usesTrigger ? '' : super.fieldEndTemplate;
  }

  /** @protected The native input, or the button that opens the picker. */
  get inputTemplate() {
    if (!this._usesTrigger) {
      return super.inputTemplate;
    }
    return this._canOpenPicker ? this._overlayTemplate(this.triggerTemplate) : this.triggerTemplate;
  }

  /** @protected Template of the visible label. */
  get labelTemplate() {
    if (!this._usesTrigger || !this.label) {
      return super.labelTemplate;
    }
    return html`<label id="label" for="${TRIGGER_ID}" class="field-label">${this.label}</label>`;
  }

  /** @protected Template of the button that replaces the input. */
  get triggerTemplate() {
    return pickerTriggerTemplate({
      text: this.computeValue(this.value),
      placeholder: this.placeholder || this._triggerTexts.placeholder,
      icon: this.icon,
      opened: this.opened,
      disabled: this.isDisabled,
      readonly: this.readonly,
      required: this.required,
      errored: this.errored,
      labelledBy: this.label ? 'label' : undefined,
      label: this.inputAriaLabel,
      describedBy: this.inputDescribedBy,
      onKeydown: this._onTriggerKeydown,
    });
  }

  /** @private Role of the content of the overlay: the trigger announces a dialog. */
  get _panelRole() {
    return this._usesTrigger ? 'dialog' : undefined;
  }

  /** @private Accessible name of that dialog. */
  get _panelLabel() {
    return this._usesTrigger ? this.label || this.accessibleLabel || this._triggerTexts.dialogLabel : undefined;
  }

  /** @private Footer with the clear button: without an input there is no other way to remove the value. */
  get _clearTemplate() {
    if (!this._usesTrigger || this.required || String(this.value ?? '').trim() === '') {
      return nothing;
    }
    return clearFooterTemplate({ clearable: true, clearText: this._triggerTexts.clear, onClear: this._clearFromPicker });
  }

  /** The native input, or the button that opens the picker when nothing can be typed. `null` before the first render. */
  get el() {
    return this._usesTrigger ? this.shadowRoot?.querySelector('.trigger') ?? null : super.el;
  }

  _onTriggerKeydown(e) {
    openOnArrowKeys(e, this.opened, () => this._openPicker());
  }
};

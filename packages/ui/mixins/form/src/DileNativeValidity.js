import { FORM_VALIDATION_MESSAGES, isEmptyValue } from './DileForm.js';

const FOCUSABLE_SELECTOR = 'input:not([type="hidden"]), select, textarea, button, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/**
 *
 * # DileNativeValidity
 *
 * Mixin for form-associated fields (`static formAssociated = true` and `this.internals`).
 * It keeps the native validity of the field up to date, so the field behaves like a native
 * control inside a plain `<form>`:
 *
 * - `valueMissing` when the field is `required` and empty (the field's `isEmpty()` or `isEmptyValue()`).
 * - `customError` with the message of `setCustomValidity()` or the field's `getValidationError()`.
 *
 * It also exposes the standard API: `validity`, `validationMessage`, `willValidate`,
 * `checkValidity()`, `reportValidity()` and `setCustomValidity()`.
 *
 * The validity is updated after every render of the field. The rules of `@dile/validation`
 * are not used here: they need a DileForm with the DileFormValidation mixin.
 *
 */
export const DileNativeValidity = (superclass) => class extends superclass {

  constructor() {
    super();
    this._customValidityMessage = '';
    this._validityRun = 0;
    // A controller runs after every update, even when a subclass does not call super.updated()
    this.addController({
      hostUpdated: () => this.updateValidity(),
    });
  }

  /** The ValidityState of the field */
  get validity() {
    return this.internals?.validity;
  }

  /** The message of the current validation error, or '' */
  get validationMessage() {
    return this.internals?.validationMessage ?? '';
  }

  /** True when the field takes part in the constraint validation of its form */
  get willValidate() {
    return this.internals?.willValidate ?? false;
  }

  /** Returns true when the field is valid. Otherwise dispatches an `invalid` event and returns false */
  checkValidity() {
    this.updateValidity();
    return this.internals?.checkValidity() ?? true;
  }

  /** Like checkValidity(), and the browser shows the error message to the user */
  reportValidity() {
    this.updateValidity();
    return this.internals?.reportValidity() ?? true;
  }

  /** Sets a custom error message, like in native controls. An empty string removes it */
  setCustomValidity(message) {
    this._customValidityMessage = message ? String(message) : '';
    this.updateValidity();
  }

  /** Element the browser points to when it reports the error: the inner control of the field */
  get validityAnchor() {
    const el = this.el;
    if (el instanceof HTMLElement) {
      return el;
    }
    return this.shadowRoot?.querySelector(FOCUSABLE_SELECTOR) ?? undefined;
  }

  /** True when the field is disabled or readonly, so it is not validated */
  get _isValidityBarred() {
    return Boolean(this.disabled || this.isDisabled || this.readonly);
  }

  /** True when the field has no value, using its isEmpty() method if it has one */
  get _isEmptyForValidity() {
    return typeof this.isEmpty === 'function' ? this.isEmpty() : isEmptyValue(this.value);
  }

  /** Message of the native valueMissing error, in the language of the field or the document */
  get requiredValidationMessage() {
    const lang = this.closest?.('[lang]')?.getAttribute('lang') || document.documentElement.lang || 'en';
    const messages = FORM_VALIDATION_MESSAGES[lang.slice(0, 2).toLowerCase()] || FORM_VALIDATION_MESSAGES.en;
    return messages.required;
  }

  /** Recomputes the native validity of the field */
  updateValidity() {
    const internals = this.internals;
    if (!internals || typeof internals.setValidity !== 'function') {
      return;
    }
    const run = ++this._validityRun;
    if (this._isValidityBarred) {
      this._setValidity({});
      return;
    }
    if (this.required && this._isEmptyForValidity) {
      this._setValidity({ valueMissing: true }, this.requiredValidationMessage);
      return;
    }
    if (this._customValidityMessage) {
      this._setValidity({ customError: true }, this._customValidityMessage);
      return;
    }
    const ownError = typeof this.getValidationError === 'function' ? this.getValidationError() : '';
    if (ownError && typeof ownError.then === 'function') {
      ownError.then((message) => {
        if (run === this._validityRun) {
          this._setOwnError(message);
        }
      });
      return;
    }
    this._setOwnError(ownError);
  }

  _setOwnError(message) {
    if (message) {
      this._setValidity({ customError: true }, String(message));
    } else {
      this._setValidity({});
    }
  }

  _setValidity(flags, message) {
    const hasError = Object.values(flags).some(Boolean);
    if (!hasError) {
      this.internals.setValidity({});
      return;
    }
    const text = message || 'Invalid value.';
    try {
      this.internals.setValidity(flags, text, this.validityAnchor);
    } catch (error) {
      // The anchor must be inside the field: fall back to the field itself
      this.internals.setValidity(flags, text);
    }
  }
}

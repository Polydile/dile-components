import { DileInput } from './DileInput.js';
import { parseNumericText, numericFieldMessage, isBlankNumericValue } from './numeric-text.js';

/**
 * Base of the numeric text inputs (dile-input-money, dile-input-integer, dile-input-percentage).
 *
 * - `value` is always normalized: while typing it is the number with "." as decimal separator
 *   (`10,5` → `10.5`) when the text can be read as a number, or the raw text otherwise.
 *   The visible text is kept as typed, so the cursor does not move.
 * - On blur, a readable text is formatted (`formatParsed()`). A text that is not a number is left
 *   as it is, so validation can detect it: `getValidationError()` returns an error message.
 *
 * Subclasses define `formatParsed(parsed)`, and may override `parseText(text)`,
 * `getParsedError(parsed)` and `invalidMessageKey`.
 */
export class DileInputNumericText extends DileInput {

  static get properties() {
    return {
      /** Decimal separator shown in the field. `.` is always accepted too. Attribute `decimalseparator`. */
      decimalSeparator: { type: String },
    };
  }

  constructor() {
    super();
    this.decimalSeparator = '.';
    // Text typed by the user, shown while value is the one computed from it
    this._typedText = null;
    this._typedValue = null;
  }

  /**
   * Reads a text as a number. Override it to change the accepted format.
   * @param {string} text - The text.
   * @returns {{ canonical: string, fractionDigits: number }|null} `null` when it is not a number.
   */
  parseText(text) {
    return parseNumericText(text, { decimalSeparator: this.decimalSeparator });
  }

  /**
   * Text of the value on blur or `doFormat()`, from a parsed number. Override in subclasses.
   * @param {{ canonical: string, fractionDigits: number }} parsed - Result of `parseText()`.
   * @returns {string}
   */
  formatParsed(parsed) {
    return parsed.canonical;
  }

  /**
   * Error of a value that is a number (e.g. too many decimals), or ''. Override in subclasses.
   * @param {{ canonical: string, fractionDigits: number }} parsed - Result of `parseText()`.
   * @returns {string}
   */
  getParsedError(parsed) {
    return '';
  }

  /**

   * Key of the message in `NUMERIC_FIELD_MESSAGES` when the value is not a number.

   * @protected

   */
  get invalidMessageKey() {
    return 'number';
  }

  /**
   * Normalized value of a text: the canonical number, or the raw text when it is not a number.
   * @param {string} text - The typed text.
   * @returns {string}
   */
  normalizeTyped(text) {
    const parsed = this.parseText(text);
    return parsed ? parsed.canonical : text;
  }

  /**
   * Formats a value: empty stays empty, a number is formatted with `formatParsed()`, other text is left as it is.
   * @param {*} value - The value.
   * @returns {string}
   */
  formatValue(value) {
    if (isBlankNumericValue(value)) {
      return value === null || value === undefined ? '' : String(value);
    }
    const parsed = this.parseText(value);
    return parsed ? this.formatParsed(parsed) : String(value);
  }

  _input(e) {
    const text = e.target.value;
    const value = this.normalizeTyped(text);
    this._typedText = text;
    this._typedValue = value;
    this.value = value;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
  }

  /** Normalizes the typed text on blur. The element-changed event is dispatched by DileInput when the value changes */
  doBlur(e) {
    this._typedText = null;
    this._typedValue = null;
    const formatted = this.formatValue(e.target.value);
    this.value = formatted;
    const shown = this.computeValue(formatted);
    if (this.el && this.el.value !== shown) {
      this.el.value = shown;
    }
  }

  /** Formats the current `value` as on blur. Text that is not a number and empty values are not changed. */
  doFormat() {
    this._typedText = null;
    this._typedValue = null;
    this.value = this.formatValue(this.value);
  }

  computeValue(value) {
    if (this._typedText !== null && value === this._typedValue) {
      return this._typedText;
    }
    if (isBlankNumericValue(value)) {
      return value === null || value === undefined ? '' : String(value);
    }
    const text = String(value);
    // Only a number is shown with the decimal separator; other text is shown as it is
    return /^-?\d+(\.\d+)?$/.test(text) ? text.replace('.', this.decimalSeparator || '.') : text;
  }

  formResetCallback() {
    this._typedText = null;
    this._typedValue = null;
    super.formResetCallback();
  }

  /**
   * Error of the current value, without changing the component state (used by DileForm and
   * DileNativeValidity). An empty value is valid: use `required` for that.
   * @returns {string} the error message, or '' when the value is valid
   */
  getValidationError() {
    if (isBlankNumericValue(this.value)) {
      return '';
    }
    const parsed = this.parseText(this.value);
    if (!parsed) {
      return numericFieldMessage(this, this.invalidMessageKey);
    }
    return this.getParsedError(parsed);
  }
}

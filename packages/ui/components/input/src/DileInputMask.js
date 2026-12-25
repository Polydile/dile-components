import { DileInput } from '../../input/index.js';
import { MaskPattern } from './MaskPattern.js';
import { resolveLanguageCode } from '../../../lib/language/language.js';

/**
 * `dile-input` that formats the text with a mask of letters, digits and fixed text, like
 * separators or a prefix (IBAN, codes, phone numbers...). `value` holds the characters without
 * the fixed text; `maskedValue` the text shown. On blur it shows an error when a character
 * breaks the mask; for `DileForm` and native validity an incomplete value is an error too.
 * When the mask only has digits (`0`), letters cannot be typed and are removed from pasted text.
 */
export class DileInputMask extends DileInput {

  static get properties() {
    return {
      ...super.properties,
      /**
       * Mask pattern: `A` uppercase letter, `a` lowercase letter, `X` letter (uppercased) or digit,
       * `x` letter (lowercased) or digit, `0` digit. Any other character is fixed text
       * (e.g. `"AA00 XXXX XXXX"`, `"+34 000 000 000"`). A backslash makes the next character fixed text: `"+3\0 000"`.
       */
      mask: { type: String },
      /** The value formatted with the mask, as shown in the input. Read only: computed from `value`. Attribute `maskedvalue`. */
      maskedValue: { type: String },
      /** Language of the error messages (`en`, `es`, `fr`, `de`, `ca`). Defaults to the language of the form, the default language of Dile, the document or English. */
      language: { type: String },
      /** Shows each separator only when the next block starts filling, instead of as soon as the previous block is complete. Attribute `lazyseparators`. */
      lazySeparators: { type: Boolean },
      /** Minimum number of characters (letters and digits, without separators) for a complete value. All the positions of the mask by default. Attribute `minchars`. */
      minChars: { type: Number },
      /** Messages of the field's own validation, by reason: `invalid` (a character breaks the mask) and `incomplete`. They win over the messages of the form. Attribute `validationmessages` (JSON). */
      validationMessages: { type: Object },
    };
  }

  constructor() {
    super();
    this.mask = '';
    this.maskedValue = '';
    /**
     * Value without separators, transformed by the mask (case).
     * @private
     */
    this.content = '';
    this.language = '';
    this.lazySeparators = false;
    this.minChars = undefined;
    this.validationMessages = {};
    /**
     * Messages returned by the validation of the mask, to tell its errors from the ones set from outside.
     * @private
     */
    this._maskMessages = new Set();
    /**
     * `message` of the field without error (its help text), restored by `clearError()`.
     * @private
     */
    this._helpMessage = '';
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (!this.errored) {
      this._helpMessage = this.message ?? '';
    }
  }

  /** Language of the messages: `language`, the language of the form, the default language of Dile, the document or English */
  get messagesLanguage() {
    return resolveLanguageCode(this, this.language);
  }

  firstUpdated() {
    super.firstUpdated();
    this.createMaskController(this.mask);
    // The text of the input doesn't say what was selected when it was replaced.
    this.el.addEventListener('beforeinput', (e) => {
      this._selectionBeforeInput = e.target.selectionStart;
    });
  }

  doKeydown(e) {
    this.handleKeyDown(e);
  }

  doBlur(e) {
    this.handleBlur(e);
  }

  /**
   * Creates the `MaskPattern` that formats and validates the value.
   * @param {string} mask - The mask pattern.
   * @protected
   */
  createMaskController(mask) {
    this.maskController = new MaskPattern(mask, this.messagesLanguage, this.lazySeparators);
    this.maxChars = this.maskController.getTotalCharactersExpected();
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (changedProperties.has('mask')) {
      this.maskController.setPattern(this.mask);
      this.maxChars = this.maskController.getTotalCharactersExpected();
      this.updateMaskedValue();
    }
    if (changedProperties.has('language')) {
      this.maskController.setLanguage(this.messagesLanguage);
    }
    if (changedProperties.has('lazySeparators')) {
      this.maskController.setLazySeparators(this.lazySeparators);
      this.updateMaskedValue();
    }
    if (changedProperties.has('value')) {
      const transformedValue = this.maskController.transformValue(String(this.value ?? '').slice(0, this.maxChars));
      this.content = transformedValue;
      this.updateMaskedValue();
    }
  }

  /**

   * Recomputes `maskedValue` from the current content.

   * @protected

   */
  updateMaskedValue() {
    this.maskedValue = this.maskController.maskIt(this.content);
  }

  computeValue(value) {
    return this.maskedValue;
  }

  _input(e) {
    const inputElement = e.target;
    
    const inputValue = inputElement.value;
    const oldCursorPos = inputElement.selectionStart;
    
    const edit = this.getEditedText(inputValue, oldCursorPos);
    const afterCursor = edit.after;
    const available = this.maxChars - edit.before.length - afterCursor.length;
    let beforeCursor = edit.before + this.maskController.unmask(edit.inserted, edit.before.length, available);
    if (/^delete.*Backward$/.test(e.inputType) && beforeCursor + afterCursor === this.content) {
      // Only a separator was deleted, and the mask would add it again: delete the character before it.
      beforeCursor = beforeCursor.slice(0, -1);
    }
    const cleanValue = (beforeCursor + afterCursor).slice(0, this.maxChars);
    const transformedValue = this.maskController.transformValue(cleanValue);

    this.content = transformedValue;
    this.updateMaskedValue();
    this.value = transformedValue;

    inputElement.value = this.maskedValue;

    this.restoreCursorPosition(inputElement, beforeCursor, beforeCursor.length);

    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
  }

  /**
   * Compares the text of the input with the masked text it had before the edit, to know which
   * characters belong to the value and which ones are fixed text of the mask.
   * @param {string} text - Text of the input after the edit.
   * @param {number} cursor - Position of the cursor after the edit.
   * @returns {{ before: string, inserted: string, after: string }} Kept characters of the value,
   *   before and after the edit, and the text typed or pasted between them.
   * @private
   */
  getEditedText(text, cursor) {
    const previous = this.maskController.getMaskedChars(this.content);
    const previousText = previous.map(({ char }) => char).join('');
    const selectionStart = this._selectionBeforeInput ?? Infinity;
    this._selectionBeforeInput = undefined;

    const textAfter = text.slice(cursor);
    if (!previousText.endsWith(textAfter)) {
      // The whole text was replaced from code
      return { before: '', inserted: text.slice(0, cursor), after: this.maskController.getCleanValue(textAfter) };
    }

    const end = previousText.length - textAfter.length;
    const maxStart = Math.min(selectionStart, cursor, end);
    let start = 0;
    while (start < maxStart && text[start] === previousText[start]) start++;

    const valueOf = (chars) => this.maskController.getCleanValue(
      chars.filter(({ slot }) => slot).map(({ char }) => char).join(''),
    );
    return {
      before: valueOf(previous.slice(0, start)),
      inserted: text.slice(start, cursor),
      after: valueOf(previous.slice(end)),
    };
  }

  /**
   * Restores cursor position after formatting the value.
   * Positions it based on the count of characters of the value before it, without the fixed text.
   * @protected
   */
  restoreCursorPosition(inputElement, oldValue, oldCursorPos) {
    const beforeCursor = oldValue.substring(0, oldCursorPos);
    const charsBeforeCursor = this.maskController.getCleanValue(beforeCursor).length;
    const slots = this.maskController.getMaskedChars(this.content)
      .flatMap(({ slot }, position) => (slot ? [position] : []));
    const newCursorPos = slots[charsBeforeCursor] ?? this.maskedValue.length;

    inputElement.setSelectionRange(newCursorPos, newCursorPos);
  }

  /**
   * Prevents the keys that cannot be typed in the mask (extra characters, symbols).
   * @param {KeyboardEvent} e - The `keydown` event.
   * @protected
   */
  handleKeyDown(e) {
    const inputElement = this.el;
    if (e.target !== inputElement) return;

    const key = e.key;

    // Keys with a name (Backspace, Tab, Escape, F5...) don't type any character.
    if (!key || key.length > 1) return;

    if (this.isAllowedCharacter(key, inputElement)) return;

    if (e.ctrlKey || e.metaKey) return;

    e.preventDefault();
  }

  /**
   * On blur, shows the error when a character breaks the mask, or clears it when the value is valid.
   * Errors set from outside (server errors, other rules of the form...) are kept.
   * @param {FocusEvent} e - The `blur` event.
   * @protected
   */
  handleBlur(e) {
    if (!this.maskController) return;

    const result = this.getMaskValidation();

    if (result.reason === 'invalid') {
      this.errored = true;
      this.message = this.getValidationMessage(result);
    } else if (result.valid && this.content && this.errored && this._maskMessages.has(this.message)) {
      this.clearError();
    }
  }

  /** Clears the error state. A help text that the field had in `message` before the error is shown again. */
  clearError() {
    const helpMessage = this.errored ? this._helpMessage : '';
    super.clearError();
    this.message = helpMessage;
  }

  /**
   * Checks the current value against the mask, without changing the component state.
   * @returns {{ valid: boolean, reason?: 'invalid'|'incomplete', error?: string }}
   */
  getMaskValidation() {
    if (!this.maskController || !this.content) {
      return { valid: true };
    }
    this.maskController.setLanguage(this.messagesLanguage);
    const validation = this.maskController.validate(this.content);
    if (!validation.valid) {
      return { valid: false, reason: 'invalid', error: validation.error };
    }
    if (!this.maskController.isComplete(this.content, this.minChars)) {
      return { valid: false, reason: 'incomplete' };
    }
    return { valid: true };
  }

  /**
   * Error of the current value, without changing the component state (used by DileForm).
   * A value that breaks the mask, or with fewer characters than the mask (or `minChars`), is not
   * valid. An empty value is valid.
   * @param {{ messages?: Object<string, string> }} [options] - messages of the form by reason
   *   (`invalid`, `incomplete`), used before the defaults. `validationMessages` still wins.
   * @returns {string} the error message, or '' when the value is valid
   */
  getValidationError({ messages } = {}) {
    const result = this.getMaskValidation();
    return result.valid ? '' : this.getValidationMessage(result, messages);
  }

  /**
   * Message of a failed validation. `invalid` defaults to the message of the position that breaks
   * the mask; `incomplete`, to the description of the expected format.
   * @param {{ reason: 'invalid'|'incomplete', error?: string }} result - Result of `getMaskValidation()`.
   * @param {Object<string, string>} [formMessages] - Messages of the form by reason.
   * @returns {string}
   */
  getValidationMessage(result, formMessages) {
    const custom = { ...formMessages, ...this.validationMessages };
    const message = custom[result.reason]
      || (result.reason === 'invalid' && result.error)
      || this.getInvalidFormatMessage();
    this._maskMessages.add(message);
    return message;
  }

  /**
   * Default message of an incomplete or invalid value: "Invalid format. Expected: ..." with the
   * description of the format, in the language of the field.
   * @returns {string}
   */
  getInvalidFormatMessage() {
    const description = this.maskController.getFormatDescription(this.minChars);
    const messages = {
      en: `Invalid format. Expected: ${description}.`,
      es: `Formato no válido. Se espera: ${description}.`,
      fr: `Format invalide. Attendu : ${description}.`,
      de: `Ungültiges Format. Erwartet: ${description}.`,
      ca: `Format no vàlid. S'espera: ${description}.`,
    };

    return messages[this.messagesLanguage] || messages.en;
  }

  /**
   * Whether a typed key is a letter (if the mask has any) or a digit, and still fits in the mask.
   * @param {string} char - The key.
   * @param {HTMLInputElement} inputElement - The native input.
   * @returns {boolean}
   * @protected
   */
  isAllowedCharacter(char, inputElement) {
    if (this.maskController.getCleanValue(char)) {
      // If there's a selection, user is replacing text, so allow it
      if (inputElement.selectionStart !== inputElement.selectionEnd) {
        return true;
      }
      // Otherwise only allow if we haven't reached max chars
      if (this.content.length < this.maxChars) {
        return true;
      }
    }
    return false;
  }
}

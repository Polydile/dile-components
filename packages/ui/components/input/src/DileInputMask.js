import { DileInput } from '../../input/index.js';
import { MaskPattern } from './MaskPattern.js';
import { resolveLanguageCode } from '../../../lib/language/language.js';

export class DileInputMask extends DileInput {

  static get properties() {
    return {
      ...super.properties,
      mask: { type: String },
      maskedValue: { type: String },
      language: { type: String },
      lazySeparators: { type: Boolean },
      /** Minimum number of characters (letters and digits, without separators) for a complete value. All the positions of the mask by default */
      minChars: { type: Number },
      /** Messages of the field's own validation, by reason (`invalid`, `incomplete`) */
      validationMessages: { type: Object },
    };
  }

  constructor() {
    super();
    this.mask = '';
    this.maskedValue = '';
    this.content = '';
    this.language = '';
    this.lazySeparators = false;
    this.minChars = undefined;
    this.validationMessages = {};
  }

  /** Language of the messages: `language`, the language of the form, the default language of Dile, the document or English */
  get messagesLanguage() {
    return resolveLanguageCode(this, this.language);
  }

  firstUpdated() {
    super.firstUpdated();
    this.createMaskController(this.mask);
  }

  doKeydown(e) {
    this.handleKeyDown(e);
  }

  doBlur(e) {
    this.handleBlur(e);
  }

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
    
    const cleanValue = this.maskController.getCleanValue(inputValue).slice(0, this.maxChars);
    const transformedValue = this.maskController.transformValue(cleanValue);

    this.content = transformedValue;
    this.updateMaskedValue();
    this.value = transformedValue;

    inputElement.value = this.maskedValue;

    this.restoreCursorPosition(inputElement, inputValue, oldCursorPos);

    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
  }

  /**
   * Restores cursor position after formatting the value.
   * Positions it based on the count of alphanumeric characters entered.
   */
  restoreCursorPosition(inputElement, oldValue, oldCursorPos) {
    const beforeCursor = oldValue.substring(0, oldCursorPos);
    const cleanCharsBeforeCursor = beforeCursor.replace(/[^a-zA-Z0-9]/g, '').length;

    let charsFound = 0;
    let newCursorPos = 0;

    for (let i = 0; i < this.maskedValue.length; i++) {
      if (/[a-zA-Z0-9]/.test(this.maskedValue[i])) {
        if (charsFound === cleanCharsBeforeCursor) {
          newCursorPos = i;
          break;
        }
        charsFound++;
      }
      newCursorPos = i + 1;
    }

    inputElement.setSelectionRange(newCursorPos, newCursorPos);
  }

  handleKeyDown(e) {
    const inputElement = this.el;
    if (e.target !== inputElement) return;

    const key = e.key;

    if (this.isAllowedCharacter(key, inputElement)) return;

    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Tab', 'Enter'];
    if (allowedKeys.includes(key)) return;

    if (e.ctrlKey || e.metaKey) return;

    e.preventDefault();
  }

  handleBlur(e) {
    if (!this.maskController) return;

    const result = this.getMaskValidation();

    if (result.reason === 'invalid') {
      this.errored = true;
      this.message = this.getValidationMessage(result);
    } else if (result.valid && this.content) {
      this.clearError();
    }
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
   * @param {{ reason: 'invalid'|'incomplete', error?: string }} result
   * @param {Object<string, string>} [formMessages]
   * @returns {string}
   */
  getValidationMessage(result, formMessages) {
    const custom = { ...formMessages, ...this.validationMessages };
    if (custom[result.reason]) {
      return custom[result.reason];
    }
    return (result.reason === 'invalid' && result.error) || this.getInvalidFormatMessage();
  }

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

  isAllowedCharacter(char, inputElement) {
    if (/[a-zA-Z0-9]/.test(char)) {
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

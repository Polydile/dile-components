import { DileInput } from '../../input/index.js';
import { Mask } from './Mask.js';

/**
 * `dile-input` for numeric codes with a fixed format (phones, postal codes...). Only
 * digits can be typed; they fill the `0` positions of the mask. `value` holds the digits
 * only; `maskedValue` the text shown.
 *
 * @deprecated Use `dile-input-mask` with the same `mask`, `lazySeparators` and `minChars="1"`. Removed in the next major version.
 */
export class DileInputNumberMask extends DileInput {

  static get properties() {
    return {
      ...super.properties,
      /** Mask pattern: `0` is a digit position, any other character is a literal (e.g. `"00 000-00-00"`). */
      mask: { type: String },
      /** The value formatted with the mask, as shown in the input. Read only: computed from `value`. Attribute `maskedvalue`. */
      maskedValue: { type: String },
    };
  }

  constructor() {
    super();
    this.mask = ''; 
    this.maskedValue = '';
    /**
     * Digits of the value, limited to the positions of the mask.
     * @private
     */
    this.content = '';
  }

  firstUpdated() {
    super.firstUpdated();
    this.createMaskController(this.mask);
  }

  doKeydown(e) {
    this.handleKeyDown(e);
  }

  /**
   * Creates the `Mask` that formats the value.
   * @param {string} mask - The mask pattern.
   * @protected
   */
  createMaskController(mask) {
    this.maskController = new Mask(mask);
    this.maxChars = this.maskController.getNumberCharactersOnPattern();
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    if (changedProperties.has('mask')) {
      this.maskController.setPattern(this.mask);
      this.updateMaskedValue();
    }
    if (changedProperties.has('value')) {
      this.content = String(this.value ?? '').slice(0, this.maxChars);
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
    const cursorPos = inputElement.selectionStart;
    
    const inputValue = inputElement.value;
    const numericOnly = inputValue.replace(/\D/g, '').slice(0, this.maxChars);
    
    this.content = numericOnly;
    this.updateMaskedValue();
    this.value = numericOnly;
    
    inputElement.value = this.maskedValue;
    
    this.restoreCursorPosition(inputElement, inputValue, cursorPos);
    
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
  }

  /**
   * Restores cursor position after formatting the value.
   * Counts how many numeric digits were before the cursor and positions it at the same count in the masked value.
   * @protected
   */
  restoreCursorPosition(inputElement, oldValue, oldCursorPos) {
    const beforeCursor = oldValue.substring(0, oldCursorPos);
    const numericBeforeCursor = beforeCursor.replace(/\D/g, '').length;
    
    let numbersFound = 0;
    let newCursorPos = 0;
    
    for (let i = 0; i < this.maskedValue.length; i++) {
      if (this.isNumeric(this.maskedValue[i])) {
        if (numbersFound === numericBeforeCursor) {
          newCursorPos = i;
          break;
        }
        numbersFound++;
      }
      newCursorPos = i + 1;
    }
    
    inputElement.setSelectionRange(newCursorPos, newCursorPos);
  }

  /**
   * Prevents the keys that are not digits nor navigation / editing keys.
   * @param {KeyboardEvent} e - The `keydown` event.
   * @protected
   */
  handleKeyDown(e) {
    const inputElement = this.el;
    if (e.target !== inputElement) return;
    
    const key = e.key;
    
    if (this.isNumeric(key)) return;
    
    const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Tab', 'Enter'];
    if (allowedKeys.includes(key)) return;
    
    if (e.ctrlKey || e.metaKey) return;
    
    e.preventDefault();
  }

  /**
   * Whether a character is a digit.
   * @param {string} char - The character.
   * @returns {boolean}
   * @protected
   */
  isNumeric(char) {
    return !isNaN(char - parseInt(char));
  }

}

import { css } from 'lit';
import { DileInput } from './DileInput.js';
import { DileInputNumericText } from './DileInputNumericText.js';
import { parseNumericText } from './numeric-text.js';

/**
 * `dile-input` for integers. While typing, `value` is the integer when the text can be
 * read as one, or the raw text otherwise; on blur (or `doFormat()`) it is normalized.
 * A text that is not an integer is kept and reported by `getValidationError()`.
 *
 * @cssprop --dile-input-integer-text-align - Text alignment of the input. Defaults to `--dile-input-text-align`, then `right`.
 */
export class DileInputInteger extends DileInputNumericText {
    static styles = [
        DileInput.styles,
        css`
            :host {
                display: block;
            }
            input {
              text-align: var(--dile-input-integer-text-align, var(--dile-input-text-align, right));
            }
        `
    ];

    get invalidMessageKey() {
        return 'integer';
    }

    parseText(text) {
        return parseNumericText(text, { integer: true });
    }

    computeValue(value) {
        // Integers have no decimal separator: show the value as it is
        if (this._typedText !== null && value === this._typedValue) {
            return this._typedText;
        }
        return value === null || value === undefined ? '' : String(value);
    }

    /**
     * Returns the integer as a string. A text that is not an integer is returned as it is.
     * @param {*} num - The value.
     * @returns {string}
     */
    formatInteger(num) {
        return this.formatValue(num);
    }
}

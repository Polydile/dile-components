import { css } from 'lit';
import { DileInput } from './DileInput.js';
import { DileInputNumericText } from './DileInputNumericText.js';

/**
 * `dile-input` for percentages: a decimal number with a `%` sign as `labelRight`.
 * `value` uses `.` as decimal separator while the field shows `decimalSeparator`; on blur
 * (or `doFormat()`) the number is normalized (`12,50` becomes `"12.5"`). A text that is
 * not a number is kept and reported by `getValidationError()`.
 */
export class DileInputPercentage extends DileInputNumericText {
    static styles = [
        DileInput.styles,
        css`
            :host {
                display: block;
            }
        `
    ];

    constructor() {
        super();
        this.labelRight = '%';
    }

    /**
     * Returns the number as a string with "." as decimal separator. A text that is not a number is returned as it is.
     * @param {*} num - The value.
     * @returns {string}
     */
    formatFloat(num) {
        return this.formatValue(num);
    }

    formatParsed(parsed) {
        return String(parseFloat(parsed.canonical));
    }
}

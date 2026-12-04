import { css } from 'lit';
import { DileInput } from './DileInput.js';
import { DileInputNumericText } from './DileInputNumericText.js';
import { numericFieldMessage } from './numeric-text.js';

/**
 * `dile-input` for amounts of money. `value` uses `.` as decimal separator while the field
 * shows `decimalSeparator`; on blur (or `doFormat()` / `set()`) the amount is formatted
 * with `decimals` decimals. A text that is not an amount is kept and reported by
 * `getValidationError()`, as an amount with too many decimals when `roundDecimals` is false.
 *
 * @cssprop --dile-input-money-text-align - Text alignment of the input. Defaults to `--dile-input-text-align`, then `right`.
 */
export class DileInputMoney extends DileInputNumericText {
    static styles = [
        DileInput.styles,
        css`
            :host {
                display: block;
            }
            input {
              text-align: var(--dile-input-money-text-align, var(--dile-input-text-align, right));
            }
        `
    ];

    static get properties() {
      return {
        /** Decimal separator shown in the field. `.` is always accepted too. Attribute `decimalseparator`. */
        decimalSeparator: { type: String },
        /** Number of decimals of the amount. Invalid values fall back to 2. */
        decimals: { type: Number },
        /**
         * Round the amount to `decimals` on blur. When false, an amount with more decimals is an error.
         * Default true, so the attribute is false only with the "false" value: roundDecimals="false".
         * Attribute `rounddecimals`.
         */
        roundDecimals: {
          type: Boolean,
          converter: {
            fromAttribute: (value) => value !== 'false',
            toAttribute: (value) => (value ? '' : 'false'),
          },
        },
      };
    }

    constructor() {
        super();
        this.decimals = 2;
        this.roundDecimals = true;
    }

    /**

     * `decimals` when it is a non-negative integer, otherwise 2.

     * @protected

     */
    get safeDecimals() {
        const decimals = Number(this.decimals);
        return Number.isInteger(decimals) && decimals >= 0 ? decimals : 2;
    }

    get invalidMessageKey() {
        return 'money';
    }

    /**
     * Sets the value and formats it as an amount.
     * @param {*} value - The new value.
     */
    set(value) {
        this.value = value;
        this.doFormat();
    }

    /**
     * Formats a number as an amount. A text that is not a number is returned as it is.
     * @param {*} num - The value.
     * @returns {string}
     */
    formatMoney(num) {
        return this.formatValue(num);
    }

    formatParsed(parsed) {
        const decimals = this.safeDecimals;
        if (parsed.fractionDigits > decimals && !this.roundDecimals) {
            return parsed.canonical;
        }
        return parseFloat(parsed.canonical).toFixed(decimals);
    }

    getParsedError(parsed) {
        const decimals = this.safeDecimals;
        if (!this.roundDecimals && parsed.fractionDigits > decimals) {
            return numericFieldMessage(this, 'moneyDecimals', { decimals });
        }
        return '';
    }
}

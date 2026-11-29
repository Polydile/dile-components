import { css } from 'lit';
import { DileInput } from './DileInput.js';
import { DileInputNumericText } from './DileInputNumericText.js';
import { numericFieldMessage } from './numeric-text.js';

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
        /** Decimal separator shown in the field. "." is always accepted too */
        decimalSeparator: { type: String },
        /** Number of decimals of the amount */
        decimals: { type: Number },
        /**
         * Round the amount to `decimals` on blur. When false, an amount with more decimals is an error.
         * Default true, so the attribute is false only with the "false" value: roundDecimals="false"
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

    get safeDecimals() {
        const decimals = Number(this.decimals);
        return Number.isInteger(decimals) && decimals >= 0 ? decimals : 2;
    }

    get invalidMessageKey() {
        return 'money';
    }

    set(value) {
        this.value = value;
        this.doFormat();
    }

    /** Formats a number as an amount. A text that is not a number is returned as it is */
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

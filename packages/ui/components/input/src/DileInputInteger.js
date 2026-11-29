import { css } from 'lit';
import { DileInput } from './DileInput.js';
import { DileInputNumericText } from './DileInputNumericText.js';
import { parseNumericText } from './numeric-text.js';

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

    /** Returns the integer as a string. A text that is not an integer is returned as it is */
    formatInteger(num) {
        return this.formatValue(num);
    }
}

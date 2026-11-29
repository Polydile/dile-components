import { css } from 'lit';
import { DileInput } from './DileInput.js';
import { DileInputNumericText } from './DileInputNumericText.js';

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

    /** Returns the number as a string with "." as decimal separator. A text that is not a number is returned as it is */
    formatFloat(num) {
        return this.formatValue(num);
    }

    formatParsed(parsed) {
        return String(parseFloat(parsed.canonical));
    }
}

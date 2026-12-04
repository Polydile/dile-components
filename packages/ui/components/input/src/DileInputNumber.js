import { css } from 'lit';
import { DileInput } from './DileInput.js';
import { numericFieldMessage, isBlankNumericValue } from './numeric-text.js';

/**
 * `dile-input` for decimal numbers. Only digits, one decimal separator and (with
 * `allowNegative`) a leading `-` can be typed. `value` always uses `.` as decimal
 * separator; the input shows `decimalSeparator`. `min`, `max`, `step` and `decimals` are
 * applied silently on blur. A value that is not a number is reported by `getValidationError()`.
 *
 * @cssprop --dile-input-number-text-align - Text alignment of the input. Defaults to `--dile-input-text-align`, then `right`.
 */
export class DileInputNumber extends DileInput {
    static styles = [
        DileInput.styles,
        css`
            :host {
                display: block;
            }
            input {
              text-align: var(--dile-input-number-text-align, var(--dile-input-text-align, right));
            }
        `
    ];

    static get properties() {
        return {
            /** Decimal separator shown in the input: `.` or `,` (any other value is treated as `.`). Both are accepted while typing. Attribute `decimalseparator`. */
            decimalSeparator: { type: String },
            /** Allows a leading minus sign. Attribute `allownegative`. */
            allowNegative: { type: Boolean },
            /** Minimum value. A lower number is replaced by `min` on blur, silently. */
            min: { type: Number },
            /** Maximum value. A higher number is replaced by `max` on blur, silently. */
            max: { type: Number },
            /** Step to round the value on blur, from `min` (or 0). `any` disables it. */
            step: { type: String },
            /** Number of decimal positions kept on blur; extra decimals are rounded. */
            decimals: { type: Number },
            /** When the typed text is normalized (separator, format): `input` (while typing) or `blur`. Other values fall back to `input`. Attribute `normalizeon`. */
            normalizeOn: { type: String },
        };
    }

    constructor() {
        super();
        this.type = 'text';
        this.decimalSeparator = '.';
        this.allowNegative = true;
        this.min = null;
        this.max = null;
        this.step = 'any';
        this.decimals = null;
        this.normalizeOn = 'input';
        /**
         * Text shown while the input is focused, with `normalizeOn="blur"`.
         * @private
         */
        this.viewValueOnFocus = null;
        /**
         * Whether the native input has the focus.
         * @private
         */
        this.isInputFocused = false;
    }

    firstUpdated() {
        super.firstUpdated();
        this.syncNativeInputConstraints();
    }

    get inputModeValue() {
        return 'decimal';
    }

    /**

     * The `decimalSeparator` in use: `,` or `.`.

     * @protected

     */
    get safeDecimalSeparator() {
        return this.decimalSeparator === ',' ? ',' : '.';
    }

    /**

     * The decimal separator that is not in use.

     * @protected

     */
    get alternateDecimalSeparator() {
        return this.safeDecimalSeparator === ',' ? '.' : ',';
    }

    /**

     * Removes the characters that are not digits, the first decimal separator or a leading `-` (when allowed).

     * @protected

     */
    sanitizeValue(value, options = {}) {
        const normalizeSeparator = options.normalizeSeparator !== false;
        if (value === null || value === undefined) {
            return '';
        }

        const decimalChars = normalizeSeparator
            ? [this.safeDecimalSeparator]
            : [this.safeDecimalSeparator, this.alternateDecimalSeparator];
        let text = value.toString();

        if (normalizeSeparator) {
            text = text.replaceAll(this.alternateDecimalSeparator, this.safeDecimalSeparator);
        }

        let sanitized = '';
        let hasSeparator = false;

        for (const char of text) {
            if (char >= '0' && char <= '9') {
                sanitized += char;
                continue;
            }
            if (decimalChars.includes(char) && !hasSeparator) {
                sanitized += char;
                hasSeparator = true;
                continue;
            }
            if (char === '-' && this.allowNegative && sanitized.length === 0) {
                sanitized += char;
            }
        }

        return sanitized;
    }

    /**

     * Sanitized value with `.` as decimal separator.

     * @protected

     */
    normalizeToCanonical(value) {
        return this.sanitizeValue(value, { normalizeSeparator: false }).replace(',', '.');
    }

    /**

     * Sanitized value keeping the typed decimal separator.

     * @protected

     */
    sanitizeForView(value) {
        return this.sanitizeValue(value, { normalizeSeparator: false });
    }

    /**

     * Value sent to the native form: `.` as decimal separator.

     * @protected

     */
    normalizeForForm(value) {
        if (!value) {
            return '';
        }
        return value
            .toString()
            .replace(',', '.');
    }

    /**

     * Whether the value is normalized on blur instead of while typing.

     * @protected

     */
    get normalizeOnBlur() {
        return this.safeNormalizeOn === 'blur';
    }

    /**

     * The `normalizeOn` in use: `input` or `blur`.

     * @protected

     */
    get safeNormalizeOn() {
        return this.normalizeOn === 'blur' ? 'blur' : 'input';
    }

    /**

     * Parses a value as a number; `NaN` for empty values or a lone `-`.

     * @protected

     */
    toNumber(value) {
        if (value === '' || value === '-' || value === null || value === undefined) {
            return NaN;
        }
        return parseFloat(this.normalizeForForm(value));
    }

    /**

     * Whether `min` is set.

     * @protected

     */
    hasMinConstraint() {
        return this.min !== null && this.min !== undefined && !isNaN(this.min);
    }

    /**

     * Whether `max` is set.

     * @protected

     */
    hasMaxConstraint() {
        return this.max !== null && this.max !== undefined && !isNaN(this.max);
    }

    /**

     * Whether `decimals` is set.

     * @protected

     */
    hasDecimalsConstraint() {
        return this.decimals !== null && this.decimals !== undefined && !isNaN(this.decimals) && this.decimals >= 0;
    }

    /**

     * Whether `step` is a positive number.

     * @protected

     */
    hasStepConstraint() {
        if (this.step === null || this.step === undefined || this.step === '' || this.step === 'any') {
            return false;
        }
        const numericStep = parseFloat(this.step);
        return !isNaN(numericStep) && numericStep > 0;
    }

    /**

     * Rounds floating point noise (12 decimals).

     * @protected

     */
    roundFloating(value) {
        return parseFloat(value.toFixed(12));
    }

    /**

     * Rounds a number to the closest `step` from `min` (or 0).

     * @protected

     */
    applyStep(number) {
        if (!this.hasStepConstraint()) {
            return number;
        }
        const numericStep = parseFloat(this.step);
        const base = this.hasMinConstraint() ? this.min : 0;
        const stepped = base + Math.round((number - base) / numericStep) * numericStep;
        return this.roundFloating(stepped);
    }

    /**

     * Limits a number to `min` and `max`.

     * @protected

     */
    clamp(number) {
        let result = number;
        if (this.hasMinConstraint() && result < this.min) {
            result = this.min;
        }
        if (this.hasMaxConstraint() && result > this.max) {
            result = this.max;
        }
        return result;
    }

    /**

     * Formats a number with `decimals` positions, when set.

     * @protected

     */
    formatNumber(number) {
        if (this.hasDecimalsConstraint()) {
            return number.toFixed(this.decimals);
        }
        return number.toString();
    }

    /**
     * Normalizes a number and applies min, max, step and decimals (silently).
     * A text that can't be read as a number is returned as it is, so getValidationError() reports it.
     * @param {*} value - The value to normalize.
     * @returns {string}
     */
    normalizeAndConstrain(value) {
        if (isBlankNumericValue(value)) {
            return '';
        }
        const sanitized = this.normalizeToCanonical(value);
        const parsed = this.toNumber(sanitized);

        if (isNaN(parsed) || !this.isReadableNumber(value)) {
            return String(value);
        }

        let constrained = this.clamp(parsed);
        constrained = this.applyStep(constrained);
        constrained = this.clamp(constrained);

        if (this.hasDecimalsConstraint()) {
            constrained = parseFloat(constrained.toFixed(this.decimals));
        }

        return this.formatNumber(constrained);
    }

    /**

     * Copies `min`, `max` and `step` to the native input.

     * @protected

     */
    syncNativeInputConstraints() {
        if (!this.el) {
            return;
        }

        this.el.setAttribute('inputmode', 'decimal');

        if (this.hasMinConstraint()) {
            this.el.setAttribute('min', this.min.toString());
        } else {
            this.el.removeAttribute('min');
        }

        if (this.hasMaxConstraint()) {
            this.el.setAttribute('max', this.max.toString());
        } else {
            this.el.removeAttribute('max');
        }

        if (this.hasStepConstraint()) {
            this.el.setAttribute('step', this.step.toString());
        } else {
            this.el.setAttribute('step', 'any');
        }
    }

    _input(e) {
        const sanitizedForView = this.sanitizeForView(e.target.value);
        if (sanitizedForView !== e.target.value) {
            e.target.value = sanitizedForView;
        }
        this.viewValueOnFocus = sanitizedForView;
        this.value = this.normalizeToCanonical(sanitizedForView);

        if (!this.normalizeOnBlur) {
            const formatted = this.computeValue(this.value);
            if (e.target.value !== formatted) {
                e.target.value = formatted;
                this.viewValueOnFocus = formatted;
            }
        }

        if (this.hideErrorOnInput && this.errored) {
          this.clearError();
        }
    }

    doBlur(e) {
        this.isInputFocused = false;
        this.viewValueOnFocus = null;
        // element-changed is dispatched by DileInput when the value changes
        this.value = this.normalizeAndConstrain(e.target.value);

        if (this.normalizeOnBlur) {
            this.el.value = this.computeValue(this.value);
        }
    }

    doFocus() {
        this.isInputFocused = true;
        super.doFocus();
    }

    updated(changedProperties) {
        super.updated(changedProperties);

        if (changedProperties.has('normalizeOn') && this.normalizeOn !== this.safeNormalizeOn) {
            this.normalizeOn = this.safeNormalizeOn;
            return;
        }

        if (changedProperties.has('min') || changedProperties.has('max') || changedProperties.has('step') || changedProperties.has('decimals')) {
            if (this.value) {
                const normalized = this.normalizeAndConstrain(this.value);
                if (normalized !== this.value) {
                    this.value = normalized;
                    return;
                }
            }
            this.syncNativeInputConstraints();
        }

        if (changedProperties.has('value') || changedProperties.has('decimalSeparator')) {
            this.internals.setFormValue(this.normalizeForForm(this.value));
        }

        if (changedProperties.has('decimalSeparator') || changedProperties.has('normalizeOn')) {
            this.syncNativeInputConstraints();
        }
    }

    computeValue(value) {
        if (this.normalizeOnBlur && this.isInputFocused && this.viewValueOnFocus !== null) {
            return this.viewValueOnFocus;
        }
        if (!isBlankNumericValue(value) && !this.isReadableNumber(value)) {
            // Text that is not a number is shown as it is, so the user can see and fix it
            return String(value);
        }
        const canonical = this.normalizeToCanonical(value);
        return canonical.replace('.', this.safeDecimalSeparator);
    }

    /**
     * True when the value is a number: digits, one decimal separator ("." or ",") and an optional leading "-".
     * @param {*} value - The value to check.
     * @returns {boolean}
     */
    isReadableNumber(value) {
        if (value === null || value === undefined) {
            return false;
        }
        return /^-?(\d+([.,]\d*)?|[.,]\d+)$/.test(String(value).trim());
    }

    /**
     * Error of the current value, without changing the component state (used by DileForm and
     * DileNativeValidity). An empty value is valid: use `required` for that.
     * min, max, step and decimals are applied silently on blur, so they never give an error.
     * @returns {string} the error message, or '' when the value is valid
     */
    getValidationError() {
        if (isBlankNumericValue(this.value) || this.isReadableNumber(this.value)) {
            return '';
        }
        return numericFieldMessage(this, 'number');
    }
}
import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DileEmitChange, DileFieldMessage, DileNativeValidity } from '../../../mixins/form/index.js';
import { messageStyles } from '../../input/src/message-styles.js';
import { requiredIndicatorStyles } from '../../input/src/label-styles.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Form-associated rating scale question (agree / neutral / disagree style), with 3, 5 or 7
 * points, a label and a help / error message below it. The options are a group of radios: Tab
 * reaches the selected one (or the first one) and the arrow keys select the previous or the next one.
 *
 * @fires dile-rating-scale-question-changed - When the value changes after the first render. Bubbles and is composed. `detail`: `{ name, value }`: the `name` of the question and the new `value`.
 * @cssprop [--dile-rating-scale-color-left=#4db6ac] - Color of the left options and caption.
 * @cssprop [--dile-rating-scale-color-neutral=#9b9faa] - Color of the neutral option.
 * @cssprop [--dile-rating-scale-color-right=#ff8a65] - Color of the right options and caption.
 * @cssprop [--dile-rating-scale-option-size-bigger=45px] - Size of the outermost circles.
 * @cssprop [--dile-rating-scale-option-size-big=35px] - Size of the second circles.
 * @cssprop [--dile-rating-scale-option-size-small=28px] - Size of the third circles.
 * @cssprop [--dile-rating-scale-option-size-smaller=25px] - Size of the innermost circles.
 * @cssprop [--dile-rating-scale-option-checked-color=#fff] - Color of the check icon of the selected option.
 * @cssprop [--dile-rating-scale-option-focus-outline=2px solid #4A90E2] - Outline of the circle of the focused option.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#576071`.
 * @cssprop [--dile-input-message-padding-top=4px] - Space above the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 * @cssprop [--dile-required-indicator="*"] - Content of the required indicator shown after the label.
 * @cssprop [--dile-required-indicator-margin=0.2em] - Space between the label and the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 */
export class DileRatingScaleQuestion extends DileFieldMessage(DileNativeValidity(DileEmitChange(LitElement)))  {
  static get formAssociated() {
    return true;
  }

  static styles = [
    messageStyles,
    requiredIndicatorStyles,
    css`
      :host {
        display: block;
        width: 100%;
      }
      :host([disabled]) {
        opacity: .3;
      }
      * {
        box-sizing: border-box;
        scrollbar-width: thin;
      }
      fieldset {
        display: flex;
        flex-direction: column;
        align-items: center;
        border: none;
        //border-bottom: 1px solid #dddfe2;
        max-width: 400px;
        min-width: 0;
        margin: 35px 0 0;
        padding: 0 0 20px;
        transition: opacity .5s ease-in-out;
        width: 100%;
      }
      legend {
        display: table;
        scrollbar-width: thin;
        text-align: center;
        box-sizing: border-box;
        color: inherit;
        max-width: 100%;
        padding: 0;
        white-space: normal;
        font-weight: 600;
        font-size: 1.125rem;
        line-height: 1.5;
        margin-bottom: 0;
      }
      legend span {
        color: var(--dile-input-label-color, var(--dile-on-background-color, #576071));
        font-weight: 600;
        line-height: 1.5;
        text-align: center;
      }
      .group_options {
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        margin: 30px 0 0;
      }
      .radios {
        flex: 0 0 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .captions {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-grow: 1;
        margin: 15px 0;
        text-transform: uppercase;
      }
      .caption-mobile {
        font-size: .8em;
        letter-spacing: 0;
        line-height: normal;
        max-width: 47%;
        font-weight: 600;
      }
      .caption-desktop {
        display: none;
      }
      .text-leftColor {
        color: var(--dile-rating-scale-color-left,#4db6ac);
      }
      .text-rightColor {
        color: var(--dile-rating-scale-color-right,#ff8a65);
      }

      @media (min-width: 768px){
        fieldset {
          max-width: none;
        }
        .group_options {
           flex-wrap: nowrap;
           margin-bottom: 20px;
        }
        .caption-mobile {
          display: none;
        }
        .caption-desktop{
          display: block;
          font-size: 1em;
          letter-spacing: 0;
          line-height: normal;
          font-weight: 600;
          flex-shrink:0;
        }
        .radios {
          flex: 0 0 10rem;
          margin: 0 30px;
        }
        legend span {
          font-size: 1.2em;
        }
      }
    `
  ];

  static get properties() {
    return {
      /** Text of the question, shown above the scale. */
      label: { type: String },
      /**
       * Selected option: a number from `-scalePoint` to `scalePoint` in odd steps (positive on the
       * left side), `0` for neutral. `undefined` when there is no answer. It is the form value of the element.
       */
      value: { type: String },
      /** Name of the field, sent in the events and used as the form field name. */
      name: { type: String },
      /** Caption of the left end of the scale. Default: "Agree", translated to the language of the element (see `DILE_TEXTS`). Up to version 3 it was `scale_left_label`. */
      scaleLeftLabel: { type: String },
      /** Accessible text of the neutral option. Default: "Neutral", translated to the language of the element (see `DILE_TEXTS`). Up to version 3 it was `scale_neutral_label`. */
      scaleNeutralLabel: { type: String },
      /** Caption of the right end of the scale. Default: "Disagree", translated to the language of the element (see `DILE_TEXTS`). Up to version 3 it was `scale_right_label`. */
      scaleRightLabel: { type: String },
      /** Number of points of each side of the scale: `7`, `5` or `3`. Up to version 3 it was `scale_point`. */
      scalePoint: { type: Number },
      /** Disables the question: the user cannot change the value. */
      disabled: { 
        type: Boolean,
        reflect: true
      },
      /** Marks the field as required: shows the required indicator in the label. In a form, an answer is needed */
      required: { type: Boolean, reflect: true },
      /** Clears the error message when the user selects an option */
      hideErrorOnInput: { type: Boolean },
    };
  }

  constructor() {
    super();
    /** @private */
    this.init = false;
    this.disabled = false;
    this.scalePoint = 7; // 7, 5, 3
    /** @private */
    this.internals = this.attachInternals();
  }

  updated(changedProperties) {
    if (changedProperties.has('value')) {
      this.internals.setFormValue(this.value === undefined || this.value === null ? null : String(this.value));
    }
    if(changedProperties.has('value') && this.init) {
      this.emitChange();
      this.dispatchChangeEvent();
    }
  }

  firstUpdated() {
    this._defaultValue = this.value;
    this.init = true;
  }

  /** @private Caption of the left end, the property or the translated default. */
  get _leftLabel() {
    return this.scaleLeftLabel ?? dileText(this, 'ratingScale.left');
  }

  /** @private Text of the neutral option, the property or the translated default. */
  get _neutralLabel() {
    return this.scaleNeutralLabel ?? dileText(this, 'ratingScale.neutral');
  }

  /** @private Caption of the right end, the property or the translated default. */
  get _rightLabel() {
    return this.scaleRightLabel ?? dileText(this, 'ratingScale.right');
  }

  render() {
    this.getOptions();
    return html`<fieldset @dile-rating-scale-option-selected=${this.changeValue}>
                    <legend><span class="field-label" id="label">${this.label}</span></legend>
                    <div class="group_options">
                    <div class="caption-desktop text-leftColor">${this._leftLabel}</div>
                    <div class="radios" role="radiogroup" aria-labelledby="label" @keydown=${this.onKeydown}>
                      ${this.options.map((option, index) => html`
                            <dile-rating-scale-option
                              role="radio"
                              aria-checked="${this.isSelected(option) ? 'true' : 'false'}"
                              aria-label="${option.label || String(index + 1)}"
                              aria-disabled="${ifDefined(this.disabled ? 'true' : undefined)}"
                              tabindex="${index === this.tabbableIndex ? '0' : '-1'}"
                              ?selected=${this.isSelected(option)}
                              label="${option.label}"
                              value="${option.value}"
                              size="${option.size}"
                              color="${option.color}"
                            ></dile-rating-scale-option>`
                      )}
                    </div>
                    <div class="caption-desktop text-rightColor">${this._rightLabel}</div>
                    <div class="captions">
                      <div class="caption-mobile text-leftColor">${this._leftLabel}</div>
                      <div class="caption-mobile text-rightColor">${this._rightLabel}</div>
                    </div>
                  </div>
                </fieldset>
                ${this.messageTemplate}
    `;
  }

  /** @private Builds the list of options for the current `scalePoint`. */
  getOptions(){
    let values = [3];
    if (this.scalePoint>3){
      values.unshift(5);
    }
    if (this.scalePoint>5){
      values.unshift(7);
    }
    let sizes = ["sizeBigger", "sizeBig", "sizeSmall", "sizeSmaller"];
    let sizeIndex = 0;
    this.options = []
    for(let i = 0; i < values.length; i++ ){
      this.options.push({
        label: '',
        value: values[i],
        size: sizes[sizeIndex],
        color: "leftColor"
      });
      sizeIndex++;
    }
    this.options[0].label = this._leftLabel;

    this.options.push({
      label: this._neutralLabel,
      value: 0,
      size: sizes[sizeIndex],
      color: "neutralColor"
    });
    sizeIndex--;

    for(let i = values.length-1; i >= 0; i--){
      this.options.push({
        label: '',
        value: values[i]*-1,
        size: sizes[sizeIndex],
        color: "rightColor"
      });
      sizeIndex--;
    }
    this.options[this.options.length-1].label = this._rightLabel;
  }

  /** @private Handles the selection of an option. */
  changeValue(e) {
    if(!this.disabled) {
      this.value = e.detail.value;
      if (this.hideErrorOnInput && this.errored) {
        this.clearError();
      }
    }
  }

  /** Inner control the browser points to when it reports a validation error: the option that Tab reaches */
  get el() {
    return this.shadowRoot?.querySelectorAll('dile-rating-scale-option')[this.tabbableIndex] ?? null;
  }

  /** @private True when the option is the selected one. */
  isSelected(option) {
    return this.value !== undefined && this.value !== null && String(option.value) === String(this.value);
  }

  /** @private Index of the option that Tab reaches: the selected one or the first one. -1 when disabled. */
  get tabbableIndex() {
    if (this.disabled) {
      return -1;
    }
    const selected = (this.options ?? []).findIndex((option) => this.isSelected(option));
    return selected === -1 ? 0 : selected;
  }

  /** @private Keyboard of a radio group: the arrows select the previous or the next option, Space the focused one. */
  async onKeydown(e) {
    const options = [...this.shadowRoot.querySelectorAll('dile-rating-scale-option')];
    const current = options.indexOf(e.target);
    if (current === -1 || this.disabled) {
      return;
    }
    const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, ' ': 0 };
    if (!(e.key in steps)) {
      return;
    }
    e.preventDefault();
    const next = options[(current + steps[e.key] + options.length) % options.length];
    next.select();
    await this.updateComplete;
    next.focus();
  }

  /** Called by the browser when the owner form is reset: restores the initial value */
  formResetCallback() {
    super.formResetCallback?.();
    this.value = this._defaultValue;
  }

  /** @private Dispatches the `dile-rating-scale-question-changed` event. */
  dispatchChangeEvent() {
    this.dispatchEvent(new CustomEvent('dile-rating-scale-question-changed', {
      bubbles: true,
      composed: true,
      detail: {
        name: this.name,
        value: this.value
      }
    }));
  }
}

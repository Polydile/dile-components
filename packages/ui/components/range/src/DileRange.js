import { LitElement, html, css } from 'lit';
import { DileEmmitChange } from '../../../mixins/form/index.js';
import '../../input/input-message.js';
import { labelStyles } from '../../input/index.js';

/**
 * Form-associated range slider, based on a native `<input type="range">`, with an optional
 * label and a help / error message below it.
 *
 * The native `input` event of the inner input bubbles out of the component and can be listened to as well.
 *
 * @cssprop --dile-range-line-color - Color of the slider track. Defaults to `--dile-primary-color`, then `#7BB93D`.
 * @cssprop [--dile-range-line-errored-color=#c00] - Color of the slider track when the component is `errored`.
 * @cssprop [--dile-range-line-height=0.5rem] - Height of the slider track.
 * @cssprop --dile-range-thumb-color - Color of the slider thumb and its focus outline. Defaults to `--dile-on-background-color`, then `#303030` (Firefox uses `#303030` directly).
 * @cssprop [--dile-range-thumb-border-radius=2rem] - Border radius of the slider thumb.
 * @cssprop [--dile-range-thumb-height=1.5rem] - Height of the slider thumb.
 * @cssprop [--dile-range-thumb-width=1.5rem] - Width of the slider thumb.
 * @cssprop [--dile-range-thumb-margin-top=-8px] - Top margin of the thumb, used to center it on the track (Chromium / Safari).
 * @cssprop --dile-primary-color - Theme color, fallback of `--dile-range-line-color`.
 * @cssprop --dile-on-background-color - Theme text color, fallback of `--dile-range-thumb-color` and of the label color.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space below the label.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 */
export class DileRange extends DileEmmitChange(LitElement) {

  static get styles() {
    return [
      labelStyles,
      css`
      :host {
        display: block;
        margin-bottom: 10px;
      }

      :host([errored]) {
        --dile-range-line-color: var(--dile-range-line-errored-color, #c00);
      }

      /*********** Baseline, reset styles ***********/
      input[type="range"] {
        -webkit-appearance: none;
        -moz-appearance: none;
            appearance: none;
        background: transparent;
        cursor: pointer;
        width: 100%;
      }

      /* Removes default focus */
      input[type="range"]:focus {
        outline: none;
      }

      

      /******** Chrome, Safari, Opera and Edge Chromium styles ********/
      /* slider track */
      input[type="range"]::-webkit-slider-runnable-track {
        background-color: var(--dile-range-line-color, var(--dile-primary-color, #7BB93D));
        border-radius: 0.5rem;
        height: var(--dile-range-line-height, 0.5rem);
      }

      /* slider thumb */
      input[type="range"]::-webkit-slider-thumb {
        -webkit-appearance: none; /* Override default look */
        appearance: none;
        margin-top: var(--dile-range-thumb-margin-top, -8px); /* Centers thumb on the track */
        background-color: var(--dile-range-thumb-color, var(--dile-on-background-color, #303030));
        border-radius: var(--dile-range-thumb-border-radius, 2rem);
        height: var(--dile-range-thumb-height, 1.5rem);
        width: var(--dile-range-thumb-width, 1.5rem);
      }

      input[type="range"]:focus::-webkit-slider-thumb {
        outline: 3px solid var(--dile-range-thumb-color, var(--dile-on-background-color, #303030));
        outline-offset: 0.125rem;
      }

      /*********** Firefox styles ***********/
      /* slider track */
      input[type="range"]::-moz-range-track {
        background-color: var(--dile-range-line-color, var(--dile-primary-color, #7BB93D));
        border-radius: 0.5rem;
        height: var(--dile-range-line-height, 0.5rem);
      }

      /* slider thumb */
      input[type="range"]::-moz-range-thumb {
        background-color: var(--dile-range-thumb-color, #303030);
        border: none; /*Removes extra border that FF applies*/
        border-radius: var(--dile-range-thumb-border-radius, 2rem);
        height: var(--dile-range-thumb-height, 1.5rem);
        width: var(--dile-range-thumb-width, 1.5rem);
      }

      input[type="range"]:focus::-moz-range-thumb{
        outline: 3px solid var(--dile-range-thumb-color, #303030);
        outline-offset: 0.125rem;
      }


    `
    ];
  }

  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /** Maximum value of the range. */
      max: { type: Number },
      /** Minimum value of the range. */
      min: { type: Number },
      /** Increment between the allowed values. */
      step: { type: Number },
      /** Current value. It is also the form value of the element. Values set by user interaction are strings. */
      value: { type: Number },
      /** Name of the field, sent in the `element-changed` event and used as the form field name. */
      name: { type: String, reflect: true },
      /** Label shown above the slider. When empty, no label is rendered. */
      label: { type: String },
      /** Help or error message shown below the slider. */
      message: { type: String },
      /** Error state. When `true`, the track and the message use the error color. */
      errored: { type: Boolean, reflect: true },
      /** When `true`, the error state and the message are cleared as soon as the user changes the value. Attribute: `hideerroroninput`. */
      hideErrorOnInput: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.name = "";
    this.max = 10;
    this.min = 0;
    this.step = 1;
    this.value = 1;
    this.message = ""
    /** @private */
    this.internals = this.attachInternals();
  }

  render() {
    return html`
      ${this.label
          ? html`<label for="inputrange">${this.label}</label>`
          : ""
      }
      <input 
        type="range" 
        id="inputrange" 
        name="${this.name}" 
        min="${this.min}" 
        max="${this.max}" 
        step="${this.step}" 
        value="${this.value}"
        @input="${this.rangeChanged}"
      >
      <dile-input-message ?errored="${this.errored}" message="${this.message}"></dile-input-message>
    `;
  }

  /** @private Handles the `input` event of the native range. */
  rangeChanged(e) {
    this.value = e.target.value;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();  
    }
  }

  updated(changedProperties) {
    if (changedProperties.has('value')) {
      this.emmitChange();
      this.internals.setFormValue(this.value);
    }
  }
  
  /** Clears the error state and the message. */
  clearError() {
    this.errored = false;
    this.message = '';
  }
  
}

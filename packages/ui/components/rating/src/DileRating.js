import { html, css, LitElement } from "lit";

/**
 * Five-star rating. Displays a value from 0 to 5 (floats are shown with empty, half or
 * full stars) and, unless `readonly` is set, lets the user pick a new rating by clicking a star.
 *
 * @fires dile-rating-selected - When the user clicks a star (not fired with `readonly`). Bubbles and is composed. `detail`: `{ value }`: the new rating, from 1 to 5.
 * @cssprop [--dile-rating-gap=0] - Space between the stars.
 * @cssprop [--dile-rating-undefined-color=#ddd] - Star color while the rating is undefined (`value` is 0 and the pointer is not over the stars).
 * @cssprop [--dile-star-color=#FFA41C] - Star color.
 * @cssprop [--dile-star-size=32px] - Star size.
 */
export class DileRating extends LitElement {
  static get properties() {
    return {
      /** Rating from 0 to 5. `0` means an undefined rating. Float values are displayed rounded to empty, half or full stars. */
      value: { type: Number },
      /** When `true`, the rating is read-only: it shows the value but the user cannot change it. Up to version 3 it was `disableChanges`. */
      readonly: { type: Boolean, reflect: true },
      _mouseInside: { type: Boolean },
      _starValues: { type: Array },
      _temporalValue: { type: Number },
    };
  }

  static get styles() {
    return [
      css`
        :host {
          display: flex;
          align-items: center;
        }
        section {
          display: flex;
          align-items: center;
          gap: var(--dile-rating-gap, 0);
          flex-wrap: nowrap;
        }
        section.undefined {
          --dile-star-color: var(--dile-rating-undefined-color, #ddd); 
        }
        section.interactive dile-star {
          cursor: pointer;
        }
      `
    ];
  }

  constructor() {
    super();
    this._mouseInside = false;
    this.readonly = false;
    this.value = 0;
    this._starValues = [1, 1, 1, 1, 1];
  }

  updated(changedProperties) {
    if (changedProperties.has('value') || changedProperties.has('_temporalValue')) {
      setTimeout(() => this.updateStarValues(), 100);
    }
  }

  render() {
    return html`
      <section 
        @mouseenter=${this.doMouseEnter}
        @mouseleave=${this.doMouseLeave}
        class="${this.value === 0 && this._temporalValue === undefined ? 'undefined' : ''} ${this.readonly ? '' : 'interactive'}"
      >
        ${this._starValues.map((value, index) => html`
          <dile-star 
            value="${value}" 
            index="${index}"
            @dile-star-selected=${this.starSelected}
            @dile-star-enter=${this.starEnter}
          ></dile-star>
        `)}
      </section>
    `;
  }

  /** @private Recomputes the fill of each star from the value or the hovered star. */
  updateStarValues() {
    if (this._mouseInside) {
      this._starValues = this.generateValuesArray(this._temporalValue);  
    } else {
      this._starValues = this.generateValuesArray(this.value);  
    }
  }

  /** @private Converts a rating into the fill (0 to 1) of each of the 5 stars. */
  generateValuesArray(value) {
    let values = [];
    for (let i = 0; i < 5; i++) {
      let current = 0;
      if (value - i >= 1) {
        current = 1;
      } else if (value - i > 0) {
        current = value - i;
      }
      values.push(current);
    }
    return values;
  }

  /** @private Handles the click on a star. */
  starSelected(e) {
    if (! this.readonly) {
      this.value = e.detail.index + 1;
      this.dispatchEvent(new CustomEvent('dile-rating-selected', {
        bubbles: true,
        composed: true,
        detail: {
          value: this.value
        }
      }));
    }
  }

  /** @private Handles the pointer entering a star. */
  starEnter(e) {
    this._temporalValue = e.detail.index + 1;
  }

  /** @private Handles the pointer entering the stars. */
  doMouseEnter() {
    if (! this.readonly) {
      this._mouseInside = true;
    }
  }

  /** @private Handles the pointer leaving the stars. */
  doMouseLeave() {
    this._mouseInside = false;
    this._temporalValue = undefined;
  }
}

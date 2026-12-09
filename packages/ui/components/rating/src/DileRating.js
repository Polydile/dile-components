import { html, css, LitElement } from "lit";

/**
 * Five-star rating. Displays a value from 0 to 5 (by default, floats are rounded to the nearest empty,
 * half or full star; `halfThreshold` and `fullThreshold` change it) and, unless `readonly` is set, lets the user pick a new rating by clicking a star.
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
      /** Rating from 0 to 5. `0` means an undefined rating. Float values are displayed rounded to the nearest empty, half or full star. Values out of range are displayed clamped to 0..5, and `null` or a non-numeric value is displayed as `0`. */
      value: { type: Number },
      /** When `true`, the rating is read-only: it shows the value but the user cannot change it. Up to version 3 it was `disableChanges`. */
      readonly: { type: Boolean, reflect: true },
      /** Minimum fill of a star (from 0 to 1) to show it as a half star. Below it, the star is empty. The default, `0.25`, rounds to the nearest empty or half star. */
      halfThreshold: { type: Number },
      /** Minimum fill of a star (from 0 to 1) to show it as a full star. Below it, the star is half (or empty, under `halfThreshold`). The default, `0.75`, rounds to the nearest half or full star. */
      fullThreshold: { type: Number },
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
    this.readonly = false;
    this.value = 0;
    this.halfThreshold = 0.25;
    this.fullThreshold = 0.75;
  }

  willUpdate(changedProperties) {
    // A new value (clicked or set from outside) ends the hover preview. Touch devices
    // emulate mouseenter on tap but never send mouseleave, so the preview would stay forever.
    if (changedProperties.has('value')) {
      this._temporalValue = undefined;
    }
    if (changedProperties.has('readonly') && this.readonly) {
      this._temporalValue = undefined;
    }
  }

  render() {
    const displayedValue = this.normalizeValue(this._temporalValue ?? this.value);
    return html`
      <section 
        @mouseleave=${this.doMouseLeave}
        class="${displayedValue === 0 ? 'undefined' : ''} ${this.readonly ? '' : 'interactive'}"
      >
        ${this.generateValuesArray(displayedValue).map((value, index) => html`
          <dile-star 
            value="${value}" 
            index="${index}"
            .halfBreak=${this.halfThreshold}
            .completeBreak=${this.fullThreshold}
            @dile-star-selected=${this.starSelected}
            @dile-star-enter=${this.starEnter}
          ></dile-star>
        `)}
      </section>
    `;
  }

  /** @private Clamps a rating to 0..5. `null`, `undefined` and `NaN` become 0. */
  normalizeValue(value) {
    const number = Number(value);
    if (value === null || value === undefined || Number.isNaN(number)) {
      return 0;
    }
    return Math.min(Math.max(number, 0), 5);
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

  /** @private Shows the hover preview up to the star under the pointer. */
  starEnter(e) {
    if (! this.readonly) {
      this._temporalValue = e.detail.index + 1;
    }
  }

  /** @private Ends the hover preview when the pointer leaves the stars. */
  doMouseLeave() {
    this._temporalValue = undefined;
  }
}

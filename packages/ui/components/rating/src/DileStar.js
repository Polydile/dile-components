import { LitElement, html, css } from 'lit';
import '../../icon/icon.js';
import { starIcon, starBorderIcon, starHalfIcon } from '@dile/icons/index.js';

/**
 * One star of `dile-rating`, displayed empty, half or full depending on its `value`.
 *
 * @internal
 * @fires dile-star-selected - When the star is clicked. Does not bubble. `detail`: `{ index }`: the `index` of the star.
 * @fires dile-star-enter - When the pointer enters the star. Does not bubble. `detail`: `{ index }`: the `index` of the star.
 * @cssprop [--dile-star-color=#FFA41C] - Star color.
 * @cssprop [--dile-star-size=32px] - Star size.
 */
export class DileStar extends LitElement {
  static styles = [
    css`
      :host {
        display: flex;
        align-items: center;
        --dile-icon-color: var(--dile-star-color, #FFA41C);
        --dile-icon-size: var(--dile-star-size, 32px);
      }
    `
  ];

  static get properties() {
    return {
      /** Fill of the star, from 0 to 1. */
      value: { type: Number },
      /** Minimum `value` to display a half star. */
      halfBreak: { type: Number },
      /** Minimum `value` to display a full star. */
      completeBreak: { type: Number },
      /** Position of the star, sent in the events. */
      index: { type: Number },
    };
  }

  constructor() {
    super();
    this.value = 0.4;
    this.halfBreak = 0.25;
    this.completeBreak = 0.75;
  }

  render() {
    return html`
      <dile-icon 
        .icon="${this.computeIcon(this.value, this.halfBreak, this.completeBreak)}"
        @click=${this.doClick}
        @mouseenter=${this.doMouseEnter}
      ></dile-icon>
    `;
  }

  /** @private Handles the click on the star. */
  doClick() {
    this.dispatchEvent(new CustomEvent('dile-star-selected', { 
      detail: { index: this.index }
    }));
  }

  /** @private Handles the pointer entering the star. */
  doMouseEnter() {
    this.dispatchEvent(new CustomEvent('dile-star-enter', {
      detail: { index: this.index }
    }));
  }

  /** @private Returns the icon for the given fill. */
  computeIcon(value, halfBreak, completeBreak) {
    if(value < halfBreak) {
      return starBorderIcon;
    } else if(value < completeBreak) {
      return starHalfIcon;
    }
    return starIcon;
  }
}

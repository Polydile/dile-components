import { LitElement, html, css } from 'lit';
import '../../icon/icon.js';
import '@dile/iconlib/material-icons/grade.js';
import '@dile/iconlib/material-icons/star-border.js';
import '@dile/iconlib/material-icons/star-half.js';

/**
 * One star of `dile-rating`, displayed empty, half or full depending on its `value`.
 *
 * @internal
 * @fires dile-star-selected - When the star is clicked. Does not bubble. `detail`: `{ index, half }`: the `index` of the star and whether the pointer was on its first half.
 * @fires dile-star-enter - When the pointer enters or moves over the star. Does not bubble. `detail`: `{ index, half, pointerType }`: the `index` of the star, whether the pointer is on its first half and the `pointerType` of the event (`mouse`, `pen` or `touch`).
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
      .star {
        display: flex;
        align-items: center;
      }
      dile-icon[hidden] {
        display: none;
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
    this.value = 0;
    this.halfBreak = 0.25;
    this.completeBreak = 0.75;
  }

  render() {
    // The three icons are always rendered and only one is shown. Replacing the icon of a
    // single dile-icon swaps its SVG while the pointer moves onto the star, and Chrome can then
    // send the pointerdown to the removed SVG: the click is lost.
    const icon = this.computeIcon(this.value, this.halfBreak, this.completeBreak);
    return html`
      <span
        class="star"
        @click=${this.doClick}
        @pointerenter=${this.doPointerMove}
        @pointermove=${this.doPointerMove}
      >
        <dile-icon class="empty" icon="material.star-border" ?hidden=${icon !== 'material.star-border'}></dile-icon>
        <dile-icon class="half" icon="material.star-half" ?hidden=${icon !== 'material.star-half'}></dile-icon>
        <dile-icon class="full" icon="material.grade" ?hidden=${icon !== 'material.grade'}></dile-icon>
      </span>
    `;
  }

  /** @private Handles the click on the star. */
  doClick(e) {
    this.dispatchEvent(new CustomEvent('dile-star-selected', {
      detail: { index: this.index, half: this.isFirstHalf(e) }
    }));
  }

  /** @private Handles the pointer entering or moving over the star. */
  doPointerMove(e) {
    this.dispatchEvent(new CustomEvent('dile-star-enter', {
      detail: { index: this.index, half: this.isFirstHalf(e), pointerType: e.pointerType }
    }));
  }

  /** @private True when the pointer of the event is on the first half of the star (the right half in RTL). */
  isFirstHalf(e) {
    const rect = this.getBoundingClientRect();
    if (typeof e.clientX !== 'number' || !rect.width) {
      return false;
    }
    const ratio = (e.clientX - rect.left) / rect.width;
    return getComputedStyle(this).direction === 'rtl' ? ratio > 0.5 : ratio < 0.5;
  }

  /** @private Returns the icon for the given fill. */
  computeIcon(value, halfBreak, completeBreak) {
    if(value < halfBreak) {
      return 'material.star-border';
    } else if(value < completeBreak) {
      return 'material.star-half';
    }
    return 'material.grade';
  }
}

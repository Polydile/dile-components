import { html, css } from 'lit';
import { DileSelectOverlay } from './DileSelectOverlay.js';

/**
 * Select of a color from a closed list. It extends dile-select-overlay (keyboard, ARIA combobox +
 * listbox pattern, form association, `element-changed`...), but instead of a slotted `<select>`
 * the options come from the `colors` property, and each option shows a swatch of the color and
 * its name. Its `value` is the chosen color (any CSS color string), or `''` when there is no color.
 *
 * @cssprop [--dile-color-select-swatch-size=1rem] - Side of the swatch.
 * @cssprop [--dile-color-select-swatch-border-radius=50%] - Border radius of the swatch (`50%` circle, `0` square).
 * @cssprop [--dile-color-select-swatch-border-color=rgba(0, 0, 0, 0.25)] - Border color of the swatch (also the diagonal line of the "no color" swatch).
 * @csspart swatch - The color swatch of each option and of the trigger.
 */
export class DileColorSelect extends DileSelectOverlay {
  static get styles() {
    return [
      super.styles,
      css`
        .swatch {
          flex: none;
          width: var(--dile-color-select-swatch-size, 1rem);
          height: var(--dile-color-select-swatch-size, 1rem);
          border-radius: var(--dile-color-select-swatch-border-radius, 50%);
          border: 1px solid var(--dile-color-select-swatch-border-color, rgba(0, 0, 0, 0.25));
        }
        .swatch.empty {
          background: linear-gradient(
            to top right,
            transparent calc(50% - 1px),
            var(--dile-color-select-swatch-border-color, rgba(0, 0, 0, 0.25)),
            transparent calc(50% + 1px)
          );
        }
        .option {
          gap: 0.5rem;
        }
        @media (forced-colors: active) {
          .swatch {
            forced-color-adjust: none;
          }
        }
      `,
    ];
  }

  static get properties() {
    return {
      /**
       * Available colors, as `[{ value: '#fde68a', name: 'Yellow' }, ...]`: `value` is any CSS
       * color string and `name` the text shown. JavaScript property (or JSON attribute).
       */
      colors: { type: Array },
      /** When set, adds a first "no color" option with this name and the value `''`. */
      emptyLabel: { type: String },
    };
  }

  constructor() {
    super();
    this.value = '';
    this.colors = [];
    this.emptyLabel = '';
  }

  get usesSelectElement() {
    return false;
  }

  /** The "no color" option (when `emptyLabel` is set) followed by `colors`. */
  get options() {
    const colors = (this.colors ?? []).map((color) => ({ value: color.value, text: color.name }));
    return this.emptyLabel ? [{ value: '', text: this.emptyLabel }, ...colors] : colors;
  }

  triggerContentTemplate(selected) {
    if (!selected) {
      return super.triggerContentTemplate(selected);
    }
    return html`${this.swatchTemplate(selected.value)}<span class="trigger-label">${selected.text}</span>`;
  }

  optionContentTemplate(opt, index) {
    if (typeof this.optionRenderer === 'function') {
      return super.optionContentTemplate(opt, index);
    }
    return html`${this.swatchTemplate(opt.value)}<span>${opt.text}</span>`;
  }

  /**
   * Template of the swatch of a color: an empty, crossed swatch when there is no color.
   * @param {string} color - CSS color string, or `''`.
   * @protected
   */
  swatchTemplate(color) {
    return color
      ? html`<span class="swatch" part="swatch" style="background-color: ${color}" aria-hidden="true"></span>`
      : html`<span class="swatch empty" part="swatch" aria-hidden="true"></span>`;
  }
}

import { LitElement, html, css, nothing } from 'lit';
import { fillStyles, fillClass, fillStyle } from './fill.js';

/**
 * Legend of one or several `dile-segment-bar`: a list with the color, or the stripes, and the name of each kind of segment.
 * The colors are the same custom properties of `dile-segment-bar`, so set them in an ancestor of both.
 *
 * @cssprop [--dile-segment-bar-legend-gap=0.3rem 1rem] - Space between the items: rows and columns.
 * @cssprop [--dile-segment-bar-legend-swatch-size=0.9em] - Size of the color sample.
 * @cssprop --dile-segment-bar-legend-text-color - Color of the texts. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-segment-bar-legend-font-size=0.8125rem] - Font size.
 * @cssprop --dile-segment-bar-neutral-color - Color of the `neutral` tone. Defaults to a mix of `--dile-on-background-color` and `--dile-background-color`.
 * @cssprop --dile-segment-bar-success-color - Color of the `success` tone. Defaults to `--dile-alert-success-color`, then `#00900f`.
 * @cssprop --dile-segment-bar-warning-color - Color of the `warning` tone. Defaults to `--dile-alert-warning-color`, then `#d7b740`.
 * @cssprop --dile-segment-bar-error-color - Color of the `error` tone. Defaults to `--dile-alert-error-color`, then `#cf3535`.
 * @cssprop --dile-segment-bar-info-color - Color of the `info` tone. Defaults to `--dile-alert-neutral-color`, then `#2889a7`.
 * @csspart swatch - The color sample of each item.
 */
export class DileSegmentBarLegend extends LitElement {
  static get styles() {
    return [fillStyles, css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      ul {
        display: flex;
        flex-wrap: wrap;
        gap: var(--dile-segment-bar-legend-gap, 0.3rem 1rem);
        margin: 0;
        padding: 0;
        list-style: none;
        color: var(--dile-segment-bar-legend-text-color, var(--dile-on-background-color, #303030));
        font-size: var(--dile-segment-bar-legend-font-size, 0.8125rem);
      }
      li {
        display: flex;
        align-items: center;
        gap: 0.4em;
      }
      .swatch {
        flex: none;
        width: var(--dile-segment-bar-legend-swatch-size, 0.9em);
        height: var(--dile-segment-bar-legend-swatch-size, 0.9em);
        border-radius: 3px;
      }
    `];
  }

  static get properties() {
    return {
      /**
       * Items of the legend: objects with the `text` and the same `tone`, `color` and `striped` of the segments.
       * @type {Array<{ text: string, tone?: 'neutral'|'success'|'warning'|'error'|'info', color?: string, striped?: boolean }>}
       */
      items: { type: Array },
      /** Name of the list for screen readers, like `"Legend"`. */
      label: { type: String },
    };
  }

  constructor() {
    super();
    /** @type {Array<{ text: string, tone?: 'neutral'|'success'|'warning'|'error'|'info', color?: string, striped?: boolean }>} */
    this.items = [];
    this.label = '';
  }

  render() {
    // With list-style none, Safari only announces the list with the role
    return html`
      <ul role="list" aria-label=${this.label || nothing}>
        ${(this.items ?? []).map((item) => html`
          <li><span class="swatch ${fillClass(item)}" part="swatch" style=${fillStyle(item)}></span>${item.text}</li>
        `)}
      </ul>
    `;
  }
}

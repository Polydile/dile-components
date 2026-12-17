import { LitElement, html, css, nothing } from 'lit';
import { layoutSegments, placeLabels } from '../../../lib/segments/segments.js';
import { fillStyles, fillClass, fillStyle } from './fill.js';

const hasText = (text) => text !== undefined && text !== null && text !== '';

/**
 * Horizontal bar divided into segments proportional to their length, to see at a glance how a period or a total is
 * divided: a working day with its breaks, the use of a disk, a budget...
 *
 * Each item of `segments` is an object with these fields, all optional:
 *
 * - `start`, `end`: numbers, in any unit. Without `start`, the segment begins where the previous one ends.
 * - `value`: length of the segment, instead of `end`.
 * - `tone`: `neutral` (default), `success`, `warning`, `error` or `info`.
 * - `color`: any CSS color, like `"var(--my-color)"`, instead of the one of the tone.
 * - `striped`: draws stripes, for something pending or uncertain.
 * - `text`: very short text inside the segment, like `"?"`. Hidden when it doesn't fit.
 * - `startLabel`, `label`, `endLabel`: texts below the bar, at the start, the center and the end of the segment.
 * - `description`: text of the segment for screen readers, also shown as its tooltip. By default, its labels.
 *
 * A segment with neither `end` nor `value` is open: its end is unknown, and it has the width of `--dile-segment-bar-open-width`.
 *
 * @cssprop [--dile-segment-bar-height=20px] - Height of the bar.
 * @cssprop [--dile-segment-bar-border-radius=4px] - Border radius of the bar.
 * @cssprop --dile-segment-bar-track-color - Color of the parts without segments. Defaults to a soft mix of `--dile-on-background-color` and `--dile-background-color`.
 * @cssprop [--dile-segment-bar-gap=2px] - Space that separates two consecutive segments.
 * @cssprop [--dile-segment-bar-min-width=4px] - Minimum width of a segment, to see the very short ones.
 * @cssprop [--dile-segment-bar-open-width=3rem] - Width of the open segments.
 * @cssprop --dile-segment-bar-neutral-color - Color of the `neutral` tone. Defaults to a mix of `--dile-on-background-color` and `--dile-background-color`.
 * @cssprop --dile-segment-bar-success-color - Color of the `success` tone. Defaults to `--dile-alert-success-color`, then `#00900f`.
 * @cssprop --dile-segment-bar-warning-color - Color of the `warning` tone. Defaults to `--dile-alert-warning-color`, then `#d7b740`.
 * @cssprop --dile-segment-bar-error-color - Color of the `error` tone. Defaults to `--dile-alert-error-color`, then `#cf3535`.
 * @cssprop --dile-segment-bar-info-color - Color of the `info` tone. Defaults to `--dile-alert-neutral-color`, then `#2889a7`.
 * @cssprop --dile-segment-bar-text-color - Color of the text inside the segments. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-segment-bar-text-background-color - Background of the text inside the segments, so it is readable over any color. Defaults to `--dile-background-color`, then `#fff`.
 * @cssprop [--dile-segment-bar-text-font-size=0.75rem] - Font size of the text inside the segments.
 * @cssprop [--dile-segment-bar-text-font-weight=bold] - Font weight of the text inside the segments.
 * @cssprop --dile-segment-bar-label-color - Color of the labels. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-segment-bar-label-font-size=0.75rem] - Font size of the labels.
 * @cssprop [--dile-segment-bar-label-font-weight=normal] - Font weight of the labels.
 * @cssprop [--dile-segment-bar-label-margin-top=4px] - Space between the bar and the labels.
 * @cssprop --dile-background-color - Theme color used in the fallbacks. Defaults to `#fff`.
 * @cssprop --dile-on-background-color - Theme color used in the fallbacks. Defaults to `#303030`.
 * @csspart track - The bar, with the segments.
 * @csspart segment - Each one of the segments.
 * @csspart text - The text inside a segment.
 * @csspart label - Each one of the labels below the bar.
 */
export class DileSegmentBar extends LitElement {
  static get styles() {
    return [fillStyles, css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      .track {
        position: relative;
        display: flex;
        height: var(--dile-segment-bar-height, 20px);
        overflow: hidden;
        border-radius: var(--dile-segment-bar-border-radius, 4px);
        background-color: var(--dile-segment-bar-track-color, color-mix(in srgb, var(--dile-on-background-color, #303030) 12%, var(--dile-background-color, #fff)));
        forced-color-adjust: none;
        print-color-adjust: exact;
      }
      /* The size of a cell is its flex-grow, so the minimum widths are taken from the other cells */
      .cell {
        flex: 0 1 0;
        display: flex;
        min-width: 0;
      }
      .cell.filled {
        --_gap: 0px;
        --_min-width: var(--dile-segment-bar-min-width, 4px);
        min-width: calc(var(--_min-width) + var(--_gap));
      }
      .cell.joined {
        --_gap: var(--dile-segment-bar-gap, 2px);
      }
      .cell.open {
        --_min-width: var(--dile-segment-bar-open-width, 3rem);
      }
      .segment {
        flex: 1;
        min-width: 0;
        /* Inside the cell, so it doesn't change the scale */
        margin-inline-start: var(--_gap);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
      }
      .open .segment {
        flex: none;
        width: var(--_min-width);
      }
      .text {
        flex: none;
        padding: 0 0.45em;
        border-radius: 999px;
        background-color: var(--dile-segment-bar-text-background-color, var(--dile-background-color, #fff));
        color: var(--dile-segment-bar-text-color, var(--dile-on-background-color, #303030));
        font-size: var(--dile-segment-bar-text-font-size, 0.75rem);
        font-weight: var(--dile-segment-bar-text-font-weight, bold);
        line-height: 1.3;
        white-space: nowrap;
      }
      /* All the labels share a cell, so the row takes their height */
      .labels {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        margin-top: var(--dile-segment-bar-label-margin-top, 4px);
        color: var(--dile-segment-bar-label-color, var(--dile-on-background-color, #303030));
        font-size: var(--dile-segment-bar-label-font-size, 0.75rem);
        font-weight: var(--dile-segment-bar-label-font-weight, normal);
        line-height: 1.3;
      }
      .label {
        grid-area: 1 / 1;
        justify-self: start;
        position: relative;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .list {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: 0;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `];
  }

  static get properties() {
    return {
      /**
       * Segments of the bar: objects with `start`, `end`, `value`, `tone`, `color`, `striped`, `text`, `startLabel`,
       * `label`, `endLabel` and `description`, all optional. Assign a new array to update the bar.
       * @type {Array<{ start?: number, end?: number, value?: number, tone?: 'neutral'|'success'|'warning'|'error'|'info', color?: string, striped?: boolean, text?: string, startLabel?: string, label?: string, endLabel?: string, description?: string }>}
       */
      segments: { type: Array },
      /** Start of the scale. By default, the start of the first segment. Set the same `min` and `max` in several bars to compare them. */
      min: { type: Number },
      /** End of the scale. By default, the end of the last segment. */
      max: { type: Number },
      /** Name of the bar for screen readers, like `"Monday, 14 April"`. */
      label: { type: String },
    };
  }

  constructor() {
    super();
    /** @type {Array<{ start?: number, end?: number, value?: number, tone?: 'neutral'|'success'|'warning'|'error'|'info', color?: string, striped?: boolean, text?: string, startLabel?: string, label?: string, endLabel?: string, description?: string }>} */
    this.segments = [];
    this.label = '';
    this._cells = [];
    this._labels = [];
    // It is also called when the bar is shown and when a font is loaded, and always before painting
    this._resizeObserver = new ResizeObserver(() => this._fitTexts());
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) {
      this._observe();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._resizeObserver.disconnect();
  }

  willUpdate(changed) {
    if (changed.has('segments') || changed.has('min') || changed.has('max')) {
      this._cells = layoutSegments(this.segments, { min: this.min, max: this.max });
      this._labels = this._collectLabels();
    }
  }

  updated() {
    this._observe();
  }

  render() {
    return html`
      <div class="track" part="track" aria-hidden="true">
        ${this._cells.map((cell) => this._cellTemplate(cell))}
      </div>
      ${this._labels.length
        ? html`<div class="labels" aria-hidden="true">
            ${this._labels.map(({ text }) => html`<span class="label" part="label">${text}</span>`)}
          </div>`
        : nothing}
      ${this._listTemplate}
    `;
  }

  _cellTemplate({ segment, size, open, joined }) {
    if (!segment) {
      return html`<div class="cell" style="flex-grow: ${size}"></div>`;
    }
    return html`
      <div class="cell filled ${open ? 'open' : ''} ${joined ? 'joined' : ''}" style="flex-grow: ${size}">
        <div
          class="segment ${fillClass(segment)}"
          part="segment"
          style=${fillStyle(segment)}
          title=${this._describe(segment) || nothing}
        >${hasText(segment.text) ? html`<span class="text" part="text">${segment.text}</span>` : nothing}</div>
      </div>
    `;
  }

  get _listTemplate() {
    const descriptions = this._cells
      .filter(({ segment }) => segment)
      .map(({ segment }) => this._describe(segment))
      .filter(Boolean);
    // With list-style none, Safari only announces the list with the role
    return descriptions.length
      ? html`<ul class="list" role="list" aria-label=${this.label || nothing}>
          ${descriptions.map((description) => html`<li>${description}</li>`)}
        </ul>`
      : nothing;
  }

  _describe({ description, label, text, startLabel, endLabel }) {
    if (hasText(description)) {
      return `${description}`;
    }
    const range = [startLabel, endLabel].filter(hasText).join(' – ');
    return [label ?? text, range].filter(hasText).join(', ');
  }

  // Labels in the order of the bar. The end of a segment and the start of the next one share the label when it is the same.
  _collectLabels() {
    const labels = [];
    let previous;
    this._cells.filter(({ segment }) => segment).forEach(({ segment, joined, open }, index) => {
      const { startLabel, label, endLabel } = segment;
      if (joined && previous && `${previous.text}` === `${startLabel}`) {
        previous.segments.push(index);
      } else if (hasText(startLabel)) {
        labels.push({ text: startLabel, edge: 'start', segments: [index] });
      }
      if (hasText(label)) {
        labels.push({ text: label, edge: 'center', segments: [index] });
      }
      previous = undefined;
      if (hasText(endLabel)) {
        const end = { text: endLabel, edge: 'end', segments: [index] };
        labels.push(end);
        previous = open ? undefined : end;
      }
    });
    return labels;
  }

  _observe() {
    this._resizeObserver.disconnect();
    this.shadowRoot.querySelectorAll('.track, .label, .text').forEach((element) => this._resizeObserver.observe(element));
  }

  // Hides the texts that don't fit in their segment and the labels that don't fit below the bar.
  _fitTexts() {
    const track = this.shadowRoot.querySelector('.track');
    const width = track.offsetWidth;
    if (!width) {
      return;
    }
    const rtl = getComputedStyle(this).direction === 'rtl';
    const boxes = [...track.querySelectorAll('.segment')].map((segment) => {
      const size = segment.offsetWidth;
      const start = rtl ? width - segment.offsetLeft - size : segment.offsetLeft;
      return { start, center: start + size / 2, end: start + size, size };
    });
    const labels = [...this.shadowRoot.querySelectorAll('.label')];
    const starts = placeLabels(this._labels.map(({ edge, segments }, index) => ({
      anchor: boxes[segments[0]][edge],
      width: labels[index].offsetWidth,
      weight: Math.max(...segments.map((segment) => boxes[segment].size)),
    })), width);
    const texts = [...track.querySelectorAll('.text')];
    const fits = texts.map((text) => text.offsetWidth <= text.parentElement.offsetWidth);

    texts.forEach((text, index) => {
      text.style.visibility = fits[index] ? '' : 'hidden';
    });
    labels.forEach((label, index) => {
      label.style.visibility = starts[index] === null ? 'hidden' : '';
      label.style.insetInlineStart = `${starts[index] ?? 0}px`;
    });
  }
}

import { LitElement, html, css } from "lit";

/**
 * Circular progress indicator for a determinate operation (one with a known total).
 * The host has `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and, when `label` is set, `aria-label`.
 *
 * @slot - Content in the centre of the ring (an icon, a text like "3/5"). When it has content it replaces the percentage of `showValue`.
 *
 * @cssprop [--dile-progress-ring-size=48px] - Width and height of the ring.
 * @cssprop [--dile-progress-ring-stroke-width=4px] - Thickness of the track and the progress arc.
 * @cssprop [--dile-progress-ring-track-color=#e9ecef] - Color of the track.
 * @cssprop [--dile-progress-ring-color=var(--dile-primary-color, #2962ff)] - Color of the progress arc.
 * @cssprop [--dile-progress-ring-linecap=round] - Ends of the progress arc (`round` or `butt`).
 * @cssprop [--dile-progress-ring-transition-duration=0.4s] - Duration of the arc transition when the value changes. No transition with `prefers-reduced-motion: reduce`.
 * @cssprop [--dile-progress-ring-value-font-size=0.75rem] - Font size of the content in the centre.
 * @cssprop [--dile-progress-ring-value-font-weight=500] - Font weight of the content in the centre.
 * @cssprop [--dile-progress-ring-value-color=inherit] - Color of the content in the centre.
 *
 * @csspart track - The background circle.
 * @csspart indicator - The progress arc.
 * @csspart value - The centre container, with the percentage or the slotted content.
 */
export class DileProgressRing extends LitElement {
  static get styles() {
    return css`
      :host {
        --_stroke-width: var(--dile-progress-ring-stroke-width, 4px);
        display: inline-block;
        position: relative;
        vertical-align: middle;
        width: var(--dile-progress-ring-size, 48px);
        height: var(--dile-progress-ring-size, 48px);
        flex-shrink: 0;
      }

      svg {
        display: block;
        width: 100%;
        height: 100%;
        transform: rotate(-90deg);
        overflow: visible;
      }

      circle {
        fill: none;
        cx: 50%;
        cy: 50%;
        r: calc(50% - var(--_stroke-width) / 2);
        stroke-width: var(--_stroke-width);
      }

      .track {
        stroke: var(--dile-progress-ring-track-color, #e9ecef);
      }

      .indicator {
        stroke: var(--dile-progress-ring-color, var(--dile-primary-color, #2962ff));
        stroke-linecap: var(--dile-progress-ring-linecap, round);
        transition: stroke-dashoffset var(--dile-progress-ring-transition-duration, 0.4s) ease;
      }

      .indicator.empty {
        stroke: transparent;
      }

      .value {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--dile-progress-ring-value-font-size, 0.75rem);
        font-weight: var(--dile-progress-ring-value-font-weight, 500);
        color: var(--dile-progress-ring-value-color, inherit);
        line-height: 1;
        text-align: center;
      }

      @media (prefers-reduced-motion: reduce) {
        .indicator {
          transition: none;
        }
      }
    `;
  }

  static properties = {
    /** Current progress, from `0` to `max`. Out-of-range values are clamped. */
    value: { type: Number },
    /** Value that means "complete". */
    max: { type: Number },
    /** Accessible name of the progress ring (`aria-label` of the host), e.g. "Uploading report.pdf". */
    label: { type: String },
    /** Shows the percentage in the centre of the ring. Content in the default slot replaces it. */
    showValue: { type: Boolean, attribute: 'show-value' },
    _hasSlotContent: { state: true },
  };

  constructor() {
    super();
    this.value = 0;
    this.max = 100;
    this.label = '';
    this.showValue = false;
    this._hasSlotContent = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'progressbar');
    this.setAttribute('aria-valuemin', '0');
  }

  /**
   * Maximum value used for the computations: `max` when it is a positive number, otherwise `100`.
   * @protected
   */
  get effectiveMax() {
    const max = Number(this.max);
    return Number.isFinite(max) && max > 0 ? max : 100;
  }

  /**
   * `value` clamped between `0` and the maximum.
   */
  get clampedValue() {
    const value = Number(this.value);
    if (!Number.isFinite(value)) {
      return 0;
    }
    return Math.min(Math.max(value, 0), this.effectiveMax);
  }

  /**
   * Progress as a percentage, from `0` to `100`.
   */
  get percentage() {
    return (this.clampedValue / this.effectiveMax) * 100;
  }

  updated(changedProperties) {
    super.updated(changedProperties);
    this.setAttribute('aria-valuemax', String(this.effectiveMax));
    this.setAttribute('aria-valuenow', String(this.clampedValue));
    if (changedProperties.has('label')) {
      if (this.label) {
        this.setAttribute('aria-label', this.label);
      } else if (changedProperties.get('label')) {
        this.removeAttribute('aria-label');
      }
    }
  }

  render() {
    const percentage = this.percentage;
    return html`
      <svg aria-hidden="true" focusable="false">
        <circle class="track" part="track" pathLength="100"></circle>
        <circle
          class="indicator ${percentage === 0 ? 'empty' : ''}"
          part="indicator"
          pathLength="100"
          stroke-dasharray="100"
          style="stroke-dashoffset: ${100 - percentage}"
        ></circle>
      </svg>
      <div class="value" part="value" aria-hidden="true">
        ${this.valueTemplate}<slot @slotchange=${this._onSlotChange}></slot>
      </div>
    `;
  }

  /**
   * Template of the percentage in the centre. Empty when `showValue` is `false` or the slot has content.
   * @protected
   */
  get valueTemplate() {
    return this.showValue && !this._hasSlotContent
      ? html`<span class="percentage">${Math.round(this.percentage)}%</span>`
      : '';
  }

  _onSlotChange(e) {
    this._hasSlotContent = e.target
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === Node.ELEMENT_NODE || node.textContent.trim() !== '');
  }
}

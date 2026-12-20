import { LitElement, html, css } from 'lit';
import '../step.js';

/**
 * Progress indicator of a process divided into steps (checkout, onboarding, multi-step form):
 * a numbered bubble and a label per step, the current one highlighted. Reached steps can be
 * selected; the component does not change `current` by itself, listen to `dile-steps-select`.
 *
 * @fires dile-steps-select - When the user clicks a step that can be selected (never with `readonly`). Bubbles and is composed. `detail`: `{ index, label }`: the zero-based `index` and the `label` of the step.
 * @cssprop [--dile-step-size=1.5rem] - Size of the step bubbles.
 * @cssprop [--dile-step-font-size=0.8rem] - Font size of the number in the bubbles.
 * @cssprop [--dile-step-border-width=2px] - Border width of the bubbles.
 * @cssprop [--dile-step-border-color=#ddd] - Border color of the bubbles not reached.
 * @cssprop --dile-step-background-color - Background color of the bubbles not reached. Defaults to `--dile-background-color`, then `#fff`.
 * @cssprop --dile-step-text-color - Number color of the bubbles not reached. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-step-reached-background-color - Background and border color of the reached bubbles. Defaults to `--dile-primary-color`, then `#2962ff`.
 * @cssprop --dile-step-reached-text-color - Number color of the reached bubbles. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop --dile-step-active-border-color - Border color of the current bubble and focus outline. Defaults to `--dile-primary-dark-color`, then `#0039cb`.
 * @cssprop --dile-step-label-font-size - Font size of the labels. Defaults to `0.7rem` (horizontal) or `0.85rem` (vertical).
 * @cssprop --dile-step-label-color - Color of the labels. Defaults to a 77% tint of `--dile-on-background-color` (`#303030`).
 * @cssprop --dile-step-active-label-color - Color of the current step label. Defaults to `--dile-step-active-border-color`, then `--dile-on-background-color`, then `#0039cb`.
 * @cssprop --dile-steps-line-color - Color of the line that joins the steps. Defaults to `--dile-primary-color`, then `#2962ff`.
 * @cssprop [--dile-steps-line-width=0.5rem] - Thickness of the horizontal line.
 * @cssprop [--dile-steps-connector-width=0.35rem] - Width of the vertical connectors.
 * @cssprop [--dile-steps-connector-height=1rem] - Height of the vertical connectors.
 * @cssprop --dile-primary-color - Theme color, fallback of the reached bubbles and the line.
 * @cssprop --dile-primary-dark-color - Theme dark color, fallback of the current bubble border.
 * @cssprop --dile-on-primary-color - Theme color on primary, fallback of the reached bubble numbers.
 * @cssprop --dile-background-color - Theme background, fallback of the bubbles not reached.
 * @cssprop --dile-on-background-color - Theme text color, fallback of the labels and the numbers not reached.
 */
export class DileSteps extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }

      /* ── Horizontal ── */
      .horizontal {
        display: flex;
        position: relative;
        padding-bottom: 0.5rem;
      }
      .line-bg {
        position: absolute;
        top: calc(var(--dile-step-size, 1.5rem) / 2 - var(--dile-steps-line-width, 0.5rem) / 2);
        left: 0.75rem;
        right: 0.75rem;
        height: var(--dile-steps-line-width, 0.5rem);
        background-color: var(--dile-steps-line-color, var(--dile-primary-color, #2962ff));
        border-radius: 2rem;
      }
      .h-step {
        display: flex;
        flex-direction: column;
        align-items: center;
        flex: 1;
        position: relative;
        z-index: 1;
      }
      .h-label {
        font-size: var(--dile-step-label-font-size, 0.7rem);
        text-align: center;
        margin-top: 0.3rem;
        color: var(--dile-step-label-color, color-mix(in srgb, var(--dile-on-background-color, #303030) 77%, transparent));
        line-height: 1.2;
      }

      /* ── Vertical ── */
      .vertical {
        display: flex;
        flex-direction: column;
      }
      .v-step {
        display: flex;
        flex-direction: row;
        align-items: flex-start;
        gap: 0.75rem;
      }
      .v-track {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: var(--dile-step-size, 1.5rem);
        flex-shrink: 0;
      }
      .connector {
        width: var(--dile-steps-connector-width, 0.35rem);
        height: var(--dile-steps-connector-height, 1rem);
        background-color: var(--dile-steps-line-color, var(--dile-primary-color, #2962ff));
        border-radius: 2rem;
      }
      .v-label {
        font-size: var(--dile-step-label-font-size, 0.85rem);
        color: var(--dile-step-label-color, color-mix(in srgb, var(--dile-on-background-color, #303030) 77%, transparent));
        padding-top: 0.2rem;
        line-height: 1.2;
      }

      .active .h-label,
      .active .v-label {
        color: var(--dile-step-active-label-color, var(--dile-step-active-border-color, var(--dile-on-background-color, #0039cb)));
        font-weight: 600;
      }
    `
  ];

  static get properties() {
    return {
      /** Array with the label of each step */
      steps: { type: Array },
      /** Zero-based index of the current step */
      current: { type: Number },
      /** Highest step index reached so far */
      reached: { type: Number },
      /** All steps can be selected, regardless of reached */
      freeNavigation: { type: Boolean },
      /** Vertical layout */
      vertical: { type: Boolean },
      /** Display only: steps can not be clicked */
      readonly: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.steps = [];
    this.current = 0;
    this.reached = 0;
    this.freeNavigation = false;
    this.vertical = false;
    this.readonly = false;
  }

  /**
   * Whether a step can be selected: always with `freeNavigation`, otherwise when its index is not greater than `reached`.
   * @param {number} index - Zero-based index of the step.
   * @returns {boolean}
   */
  isReached(index) {
    return this.freeNavigation || index <= this.reached;
  }

  render() {
    return this.vertical ? this.renderVertical() : this.renderHorizontal();
  }

  /** @private Template of the horizontal layout. */
  renderHorizontal() {
    return html`
      <div class="horizontal" role="list" @dile-step-click=${this.onStepClick}>
        <div class="line-bg"></div>
        ${this.steps.map((step, index) => html`
          <div class="h-step ${index === this.current ? 'active' : ''}" role="listitem" aria-current=${index === this.current ? 'step' : 'false'}>
            ${this.stepTemplate(step, index)}
            <span class="h-label">${step}</span>
          </div>
        `)}
      </div>
    `;
  }

  /** @private Template of the vertical layout. */
  renderVertical() {
    return html`
      <div class="vertical" role="list" @dile-step-click=${this.onStepClick}>
        ${this.steps.map((step, index) => html`
          <div class="v-step ${index === this.current ? 'active' : ''}" role="listitem" aria-current=${index === this.current ? 'step' : 'false'}>
            <div class="v-track">
              ${this.stepTemplate(step, index)}
              ${index < this.steps.length - 1
                ? html`<div class="connector"></div>`
                : ''}
            </div>
            <span class="v-label">${step}</span>
          </div>
        `)}
      </div>
    `;
  }

  /** @private Template of a step bubble. */
  stepTemplate(step, index) {
    return html`
      <dile-step
        ?active=${index === this.current}
        ?reached=${this.isReached(index)}
        ?readonly=${this.readonly}
        label="${step}"
        index="${index}"
      ></dile-step>
    `;
  }

  /** @private Handles the click on a bubble and dispatches `dile-steps-select`. */
  onStepClick(e) {
    e.stopPropagation();
    if (this.readonly) {
      return;
    }
    this.dispatchEvent(new CustomEvent('dile-steps-select', {
      bubbles: true,
      composed: true,
      detail: { index: e.detail.index, label: e.detail.label }
    }));
  }
}

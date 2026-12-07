import { LitElement, html, css } from "lit";

/**
 * Horizontal progress bar with an optional title and the percentage written inside the bar.
 *
 * @cssprop [--dile-progress-bar-title-margin-top=0px] - Top margin of the title.
 * @cssprop [--dile-progress-bar-title-margin-right=0px] - Right margin of the title.
 * @cssprop [--dile-progress-bar-title-margin-bottom=10px] - Bottom margin of the title.
 * @cssprop [--dile-progress-bar-title-margin-left=0px] - Left margin of the title.
 * @cssprop [--dile-progress-background=#e9ecef] - Background of the track.
 * @cssprop [--dile-progress-border-radius=20px] - Border radius of the track.
 * @cssprop [--dile-progress-bar-min-height=20px] - Minimum height of the bar.
 * @cssprop [--dile-progress-bar-align=flex-start] - Alignment of the percentage text inside the bar (`justify-content`).
 * @cssprop [--dile-progress-bar-background=#b8b9b9] - Background of the bar.
 * @cssprop [--dile-progress-bar-border-radius=20px] - Border radius of the bar.
 * @cssprop [--dile-progress-bar-percentage-font-size=14px] - Font size of the percentage text.
 * @cssprop [--dile-progress-bar-percentage-font-weight=500] - Font weight of the percentage text.
 * @cssprop [--dile-progress-bar-percentage-color=#eaeaea] - Color of the percentage text.
 * @cssprop [--dile-progress-bar-percentage-padding-top=6px] - Top padding of the percentage text.
 * @cssprop [--dile-progress-bar-percentage-padding-right=6px] - Right padding of the percentage text.
 * @cssprop [--dile-progress-bar-percentage-padding-bottom=6px] - Bottom padding of the percentage text.
 * @cssprop [--dile-progress-bar-percentage-padding-left=10px] - Left padding of the percentage text.
 */
export class DileProgressBar extends LitElement {
  static get styles() {
    return css`
      .progress-bar-title {
        margin-top: var(--dile-progress-bar-title-margin-top, 0px);
        margin-right: var(--dile-progress-bar-title-margin-right, 0px);
        margin-bottom: var(--dile-progress-bar-title-margin-bottom, 10px);
        margin-left: var(--dile-progress-bar-title-margin-left, 0px);
      }

      .progress {
        background: var(--dile-progress-background, #e9ecef);
        border-radius: var(--dile-progress-border-radius, 20px);
      }

      .progress-bar {
        min-height: var(--dile-progress-bar-min-height, 20px);
        display: flex;
        justify-content: var(--dile-progress-bar-align, flex-start);
        background: var(--dile-progress-bar-background, #b8b9b9);
        border-radius: var(--dile-progress-bar-border-radius, 20px);
      }

      .progress-bar span {
        font-size: var(--dile-progress-bar-percentage-font-size, 14px);
        font-weight: var(--dile-progress-bar-percentage-font-weight, 500);
        color: var(--dile-progress-bar-percentage-color, #eaeaea);
        padding-top: var(--dile-progress-bar-percentage-padding-top, 6px);
        padding-right: var(--dile-progress-bar-percentage-padding-right, 6px);
        padding-bottom: var(--dile-progress-bar-percentage-padding-bottom, 6px);
        padding-left: var(--dile-progress-bar-percentage-padding-left, 10px);
        transition: 5s width;
      }

      .progress-bar.animated {
        animation: progress 1500ms ease-in 1;
      }

      @keyframes progress {
        from {
          width: 0;
        }
      }
    `;
  }

  static properties = {
    /** Title shown above the bar (it was `title` up to version 3). No title when empty. */
    heading: { type: String },
    /** Progress percentage, from `0` to `100`. It sets the width of the bar and is shown as text inside it (hidden when `0`). */
    value: { type: Number },
    /** Animates the bar from zero width when it is first rendered. */
    animated: { type: Boolean },
  };

  constructor() {
    super();
    this.heading = "";
    this.value = 0;
  }

  render() {
    return html` ${this.titleTemplate} ${this.progressTemplate} `;
  }

  /**
   * Template of the title.
   * @protected
   */
  get titleTemplate() {
    return this.heading
      ? html`<p class="progress-bar-title">${this.heading}</p>`
      : "";
  }

  /**
   * Template of the percentage text inside the bar.
   * @protected
   */
  get valueTemplate() {
    return this.value
      ? html`<span>${this.value}%</span>`
      : "";
  }

  /**
   * Template of the track and the bar.
   * @protected
   */
  get progressTemplate() {
    return html`
      <div class="progress">
        <div
          class="progress-bar ${this.animated ? "animated" : ""}"
          style="width: ${this.value}%;"
        >
          ${this.valueTemplate}
        </div>
      </div>
    `;
  }
}

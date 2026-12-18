import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import '../../icon/icon.js';

/**
 * Option of `dile-segmented-control`: an icon, a text or both. It does not select itself: it asks
 * for its selection with the `dile-segment-selected` event and the control sets `selected`.
 * Its custom properties are the ones of `dile-segmented-control`.
 *
 * @fires dile-segment-selected - When the user clicks the option or presses Space or Enter on it. Bubbles and is composed, but `dile-segmented-control` stops it. `detail`: `{ value }`, the value of the option.
 * @slot - Text of the option. It is also its accessible name, so write it for the options with only an icon too, and use `icon-only` in the control.
 */
export class DileSegment extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    button {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--dile-segmented-control-icon-separation, 0.4em);
      box-sizing: border-box;
      width: 100%;
      height: 100%;
      margin: 0;
      padding: var(--dile-segmented-control-option-padding, 0.4rem 0.8rem);
      border: none;
      border-radius: var(--dile-segmented-control-option-border-radius, 0.35rem);
      background: none;
      color: var(--dile-segmented-control-text-color, var(--dile-on-background-color, #303030));
      font-family: inherit;
      font-size: var(--dile-segmented-control-font-size, 0.9rem);
      font-weight: var(--dile-segmented-control-font-weight, bold);
      line-height: normal;
      cursor: pointer;
      transition: color var(--dile-segmented-control-transition-duration, 0.25s) ease;
      -webkit-tap-highlight-color: transparent;
      --dile-icon-size: var(--dile-segmented-control-icon-size, 1.2em);
      --dile-icon-color: currentColor;
    }
    :host([selected]) button {
      color: var(--dile-segmented-control-selected-text-color, var(--dile-on-primary-color, #fff));
    }
    button:focus {
      outline: none;
    }
    button:focus-visible {
      outline: 2px solid var(--dile-segmented-control-focus-color, var(--dile-on-background-color, #303030));
      outline-offset: 2px;
    }
    button:disabled {
      cursor: not-allowed;
    }
    :host([disabled]:not([selected])) button {
      opacity: var(--dile-segmented-control-disabled-opacity, 0.4);
    }
    /* Below the texts of all the options: the stacking context is the track of the control */
    .capsule {
      position: absolute;
      z-index: -1;
      inset: 0;
      display: none;
      box-sizing: border-box;
      border-radius: inherit;
      background-color: var(--dile-segmented-control-selected-background-color, var(--dile-primary-color, #7BB93D));
      box-shadow: var(--dile-segmented-control-selected-box-shadow, 0 1px 2px rgba(0, 0, 0, 0.2));
      /* Only visible with forced colors, which remove the backgrounds */
      outline: 2px solid transparent;
      outline-offset: -2px;
      /* Read by slideFrom() */
      transition-duration: var(--dile-segmented-control-transition-duration, 0.25s);
    }
    :host([selected]) .capsule {
      display: block;
    }
    dile-icon {
      display: flex;
      flex-shrink: 0;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    @media (prefers-reduced-motion: reduce) {
      button,
      .capsule {
        transition-duration: 0s;
      }
    }
  `;

  static get properties() {
    return {
      /** Value of the option, assigned to the control when it is selected. */
      value: { type: String },
      /**
       * Icon of the option: a `"family.name"` string of `@dile/iconlib` (e.g. `"lucide.list"`; import its module), or a Lit template set as a property.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
      /** Disables only this option. Reflected. */
      disabled: { type: Boolean, reflect: true },
      /** Whether the option is selected. Set by the control from its `value`. Reflected. */
      selected: { type: Boolean, reflect: true },
      /** Hides the text, which is still the accessible name. Set by the control from its `iconOnly`. */
      iconOnly: { type: Boolean },
      /** Whether the option is in the tab order (roving tabindex). Managed by the control. */
      tabbable: { type: Boolean },
      /** Whether the whole control is disabled. Managed by the control. */
      controlDisabled: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.value = '';
    this.icon = '';
    this.disabled = false;
    this.selected = false;
    this.iconOnly = false;
    this.tabbable = false;
    this.controlDisabled = false;
  }

  render() {
    const textHidden = this.iconOnly && this.icon;
    return html`
      <button
        type="button"
        role="radio"
        aria-checked=${this.selected ? 'true' : 'false'}
        tabindex=${this.tabbable ? 0 : -1}
        title=${ifDefined(textHidden ? this.textContent.trim() || undefined : undefined)}
        ?disabled=${this.disabled || this.controlDisabled}
        @click=${this._select}
      >
        <span class="capsule"></span>
        ${this.icon ? html`<dile-icon .icon=${this.icon} aria-hidden="true"></dile-icon>` : ''}
        ${textHidden ? html`<span class="visually-hidden"><slot></slot></span>` : html`<slot></slot>`}
      </button>
    `;
  }

  /** The inner button, or `null` before the first render. */
  get el() {
    return this.shadowRoot?.querySelector('button') ?? null;
  }

  /**
   * Moves the focus to the option.
   * @param {FocusOptions} [options] - Native focus options.
   */
  focus(options) {
    this.el?.focus(options);
  }

  /** @private Position of the background of the option, also in the middle of its animation. */
  get capsuleRect() {
    return this.shadowRoot?.querySelector('.capsule')?.getBoundingClientRect();
  }

  /**
   * Moves the background from the place of the previous option to this one. Without a previous
   * option, it fades in. The duration is the one of the CSS, `0` with reduced motion.
   * @param {DOMRect} [from] - `capsuleRect` of the previous option.
   * @private
   */
  slideFrom(from) {
    const capsule = this.shadowRoot?.querySelector('.capsule');
    const to = capsule?.getBoundingClientRect();
    const duration = capsule ? parseFloat(getComputedStyle(capsule).transitionDuration) * 1000 : 0;
    if (!duration || !to.width) {
      return;
    }
    const keyframes = from?.width
      ? [
          { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)`, width: `${from.width}px`, height: `${from.height}px` },
          { transform: 'none', width: `${to.width}px`, height: `${to.height}px` },
        ]
      : [{ opacity: 0 }, { opacity: 1 }];
    capsule.animate(keyframes, { duration, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' });
  }

  /** @private Asks the control for the selection. */
  _select() {
    this.dispatchEvent(new CustomEvent('dile-segment-selected', {
      bubbles: true,
      composed: true,
      detail: { value: this.value },
    }));
  }
}

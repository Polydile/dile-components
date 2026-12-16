import { LitElement, html, css } from 'lit';

/**
 * Wrapper that plays a repeated pulse effect on its slotted content, to draw attention to it.
 * The effect can combine a change of size (`scale`), a change of opacity (`opacity`) and
 * an expanding ring (`ring`).
 *
 * With `prefers-reduced-motion: reduce` the content is shown without animation.
 *
 * @slot - The content that pulses.
 * @cssprop [--dile-pulse-easing=ease-in-out] - Easing of the scale and opacity changes.
 * @cssprop [--dile-pulse-ring-color=var(--dile-primary-color, #7BB93D)] - Initial color of the ring, which fades to transparent.
 * @cssprop [--dile-pulse-ring-size=12px] - Distance the ring expands from the content.
 * @cssprop [--dile-pulse-border-radius=4px] - Border radius of the ring. Set it to the same radius as the content.
 */
export class DilePulse extends LitElement {
  static get styles() {
    return css`
      :host {
        display: inline-block;
      }
      :host([hidden]) {
        display: none;
      }
      .pulse {
        position: relative;
        animation: dile-pulse var(--_duration) var(--dile-pulse-easing, ease-in-out) var(--_delay) var(--_iterations);
      }
      .ring::after {
        content: '';
        position: absolute;
        inset: 0;
        pointer-events: none;
        border-radius: var(--dile-pulse-border-radius, 4px);
        animation: dile-pulse-ring var(--_duration) ease-out var(--_delay) var(--_iterations);
      }
      :host([disabled]) .pulse,
      :host([disabled]) .ring::after,
      :host([hover]:not(:hover)) .pulse:not(.focused),
      :host([hover]:not(:hover)) .ring:not(.focused)::after {
        animation: none;
      }
      @media (prefers-reduced-motion: reduce) {
        .pulse,
        .ring::after {
          animation: none;
        }
      }
      @keyframes dile-pulse {
        0%, 100% {
          transform: scale(1);
          opacity: 1;
        }
        50% {
          transform: scale(var(--_scale));
          opacity: var(--_opacity);
        }
      }
      @keyframes dile-pulse-ring {
        0% {
          box-shadow: 0 0 0 0 var(--dile-pulse-ring-color, var(--dile-primary-color, #7BB93D));
        }
        100% {
          box-shadow: 0 0 0 var(--dile-pulse-ring-size, 12px) transparent;
        }
      }
    `;
  }

  static get properties() {
    return {
      /** Size of the content at the peak of the pulse: `1.05` grows a 5%, `0.95` shrinks a 5% and `1` keeps the size. */
      scale: { type: Number },
      /** Opacity of the content at the peak of the pulse, from `0` to `1`. With `1` it doesn't fade. */
      opacity: { type: Number },
      /** Adds a ring that expands from the edge of the content and fades out in each pulse. */
      ring: { type: Boolean },
      /** Duration of each pulse, in milliseconds. */
      duration: { type: Number },
      /** Time before the first pulse, in milliseconds. */
      delay: { type: Number },
      /** Number of pulses. With `0` it pulses until `disabled` is set. */
      iterations: { type: Number },
      /** Stops the effect; the content stays visible. Removing it starts the pulses again from the first one. */
      disabled: { type: Boolean, reflect: true },
      /** Pulses only while the pointer is over the content or the keyboard focus is inside it. The pulses start again from the first one each time. */
      hover: { type: Boolean, reflect: true },
      _focused: { type: Boolean, state: true },
    };
  }

  constructor() {
    super();
    this.scale = 1.05;
    this.opacity = 1;
    this.ring = false;
    this.duration = 1500;
    this.delay = 0;
    this.iterations = 0;
    this.disabled = false;
    this.hover = false;
    this._focused = false;
  }

  render() {
    return html`
      <div
        class="pulse ${this.ring ? 'ring' : ''} ${this._focused ? 'focused' : ''}"
        style=${this._pulseStyle}
        @focusin=${this._onFocusIn}
        @focusout=${this._onFocusOut}
      >
        <slot></slot>
      </div>
    `;
  }

  // Not :focus-within, which would keep the content pulsing after a click with the mouse.
  _onFocusIn(e) {
    this._focused = e.composedPath()[0].matches(':focus-visible');
  }

  _onFocusOut() {
    this._focused = false;
  }

  get _pulseStyle() {
    const iterations = this.iterations > 0 ? this.iterations : 'infinite';
    return `--_scale: ${this.scale}; --_opacity: ${this.opacity}; --_duration: ${this.duration}ms; --_delay: ${this.delay}ms; --_iterations: ${iterations};`;
  }
}

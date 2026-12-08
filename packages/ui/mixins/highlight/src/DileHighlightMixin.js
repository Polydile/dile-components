import { parseDuration, prefersReducedMotion, scrollTargetIntoView } from '../../../lib/motion/motion.js';

const DEFAULT_DURATION = 1200;
const DEFAULT_SIZE = '4px';
const DEFAULT_COLOR = 'currentColor';

/**
 * Parses a `--dile-highlight-duration` value into milliseconds.
 * Accepts unitless numbers (`1200`), milliseconds (`1200ms`) and seconds (`1.2s`).
 * Returns the default duration (1200) for invalid or non-positive values.
 */
export function parseHighlightDuration(value) {
  return parseDuration(value, DEFAULT_DURATION);
}

/**
 * Mixin that adds `highlight()`: it scrolls an element into view and plays a short
 * glow animation (an added `box-shadow`) to draw the user's attention to it.
 * With `prefers-reduced-motion: reduce` the scroll is instant and the glow is static.
 *
 * @cssprop [--dile-highlight-color=currentColor] - Color of the glow. Read from the highlight target.
 * @cssprop [--dile-highlight-size=4px] - Thickness of the glow. Read from the highlight target.
 * @cssprop [--dile-highlight-duration=1200] - Duration of the animation: `1200`, `1200ms` or `1.2s`. Invalid or non-positive values fall back to the default. Read from the highlight target.
 */
export const DileHighlightMixin = (superclass) => class extends superclass {
  constructor(...args) {
    super(...args);
    this._highlightAnimation = null;
    this._highlightRequest = 0;
  }

  /** Element to highlight; the host by default. Override it to target an inner element. */
  get highlightTarget() {
    return this;
  }

  /**
   * Scrolls the target into view (optionally) and plays a glow animation on it.
   * @param {{ scroll?: boolean | ScrollIntoViewOptions }} [options]
   * @returns {Promise<Animation | null>}
   */
  async highlight({ scroll = true } = {}) {
    const request = ++this._highlightRequest;
    this._cancelHighlightAnimation();

    if (this.updateComplete) {
      await this.updateComplete;
      if (request !== this._highlightRequest) return null;
    }

    const target = this.highlightTarget;
    if (!target) return null;

    const reduceMotion = prefersReducedMotion();

    if (scroll) {
      await scrollTargetIntoView(target, scroll, reduceMotion);
      if (request !== this._highlightRequest) return null;
    }

    if (typeof target.animate !== 'function') return null;

    const styles = getComputedStyle(target);
    const color = styles.getPropertyValue('--dile-highlight-color').trim() || DEFAULT_COLOR;
    const size = styles.getPropertyValue('--dile-highlight-size').trim() || DEFAULT_SIZE;
    const duration = parseHighlightDuration(styles.getPropertyValue('--dile-highlight-duration'));
    const glow = `0 0 0 ${size} ${color}`;

    const keyframes = reduceMotion
      ? [{ boxShadow: glow }, { boxShadow: glow }]
      : [
        { boxShadow: '0 0 0 0 transparent' },
        { boxShadow: glow, offset: 0.25 },
        { boxShadow: glow, offset: 0.6 },
        { boxShadow: '0 0 0 0 transparent' },
      ];

    this._cancelHighlightAnimation();
    this._highlightAnimation = target.animate(keyframes, {
      duration,
      easing: reduceMotion ? 'linear' : 'ease',
      // Add the glow on top of any box-shadow the target already has instead of replacing it.
      composite: 'add',
    });
    return this._highlightAnimation;
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    // Invalidate pending highlight() calls and stop the running animation.
    this._highlightRequest++;
    this._cancelHighlightAnimation();
  }

  _cancelHighlightAnimation() {
    this._highlightAnimation?.cancel();
    this._highlightAnimation = null;
  }
};

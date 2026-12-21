/**
 * Calls `callback` when a floating panel may have to move: when the page or a container
 * scrolls, when the window is resized (both at most once per frame) and when the size of an
 * observed element changes (content that arrives later, a field that grows...).
 *
 * ```js
 * this._tracker = new PositionTracker(() => this.position());
 * this._tracker.start(panel); // On open.
 * this._tracker.stop();       // On close and in disconnectedCallback().
 * ```
 */
export class PositionTracker {
  /** @param {() => void} callback */
  constructor(callback) {
    this._callback = callback;
    this._listening = false;
    this._rafId = null;
    this._onScrollResize = () => {
      if (this._rafId) return;
      this._rafId = requestAnimationFrame(() => {
        this._rafId = null;
        this._callback();
      });
    };
    // Called directly, not in the next frame: the observer runs before the paint, so the
    // panel never shows in the old position with its new size.
    this._resizeObserver = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => this._listening && this._callback())
      : null;
  }

  /**
   * Starts listening, and observes the size of the given elements.
   * @param {...Element} elements
   */
  start(...elements) {
    if (!this._listening) {
      this._listening = true;
      window.addEventListener('scroll', this._onScrollResize, { passive: true, capture: true });
      window.addEventListener('resize', this._onScrollResize, { passive: true });
    }
    this.observe(...elements);
  }

  /**
   * Observes the size of more elements, like the trigger. Only while it is started.
   * @param {...Element} elements
   */
  observe(...elements) {
    if (this._listening) {
      elements.forEach((element) => element && this._resizeObserver?.observe(element));
    }
  }

  /** Stops listening and forgets the observed elements. */
  stop() {
    this._listening = false;
    window.removeEventListener('scroll', this._onScrollResize, { capture: true });
    window.removeEventListener('resize', this._onScrollResize);
    this._resizeObserver?.disconnect();
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }
}

/**
 * Measures where the origin of a `position: fixed` element really is. An ancestor with a
 * `transform`, `filter` or `contain` becomes its containing block, so `top: 0; left: 0` is no
 * longer the corner of the viewport. Leaves the element at `top: 0; left: 0`: subtract the
 * result from the viewport coordinates when setting its final position.
 * @param {HTMLElement} element - The fixed element, already displayed.
 * @returns {DOMRect} Its box at `top: 0; left: 0`, in viewport pixels: `left` and `top` are the
 *   offset of the origin, and `width` and `height` its size.
 */
export function measureFixedOrigin(element) {
  element.style.left = '0px';
  element.style.top = '0px';
  return element.getBoundingClientRect();
}

/**
 * Measures where the origin of the `position: fixed` elements next to `element` is, like
 * `measureFixedOrigin()`, but with a temporary empty sibling: it doesn't move `element`, and
 * the result doesn't include a `transform` of `element` itself (like an opening animation).
 * @param {Element} element - A fixed element, or any element with the same ancestors.
 * @returns {{left: number, top: number}} The offset of the origin, in viewport pixels.
 */
export function measureSiblingFixedOrigin(element) {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;margin:0;padding:0;border:0;visibility:hidden;pointer-events:none;';
  element.parentNode.insertBefore(probe, element);
  const { left, top } = probe.getBoundingClientRect();
  probe.remove();
  return { left, top };
}

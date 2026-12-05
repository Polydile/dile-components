import { smoothScrollBehavior } from "./smoothScrollBehavior.js";

/**
 * Mixin with methods to smoothly scroll elements that have their own scrolling area.
 * When the user prefers reduced motion (`prefers-reduced-motion: reduce`) the scroll is instant.
 */
export const DileSmoothScrollElement = (Superclass) =>
  class extends Superclass {
    /**
     * Scrolls an element to the top.
     * @param {Element} element - The scrollable element.
     */
    smoothElementScrollTop(element) {
      this.smoothElementScroll(element, 0, 0);
    }

    /**
     * Scrolls an element to the bottom.
     * @param {Element} element - The scrollable element.
     */
    smoothElementScrollBottom(element) {
      this.smoothElementScroll(element, element.scrollHeight, 0);
    }

    /**
     * Scrolls an element to a position.
     * @param {Element} element - The scrollable element.
     * @param {number} top - Vertical position, in pixels.
     * @param {number} left - Horizontal position, in pixels.
     */
    smoothElementScroll(element, top, left) {
      if (element) {
        element.scroll({ top, left, behavior: smoothScrollBehavior() });
      }
    }

    /**
     * Scrolls an element by an amount.
     * @param {Element} element - The scrollable element.
     * @param {number} top - Vertical amount, in pixels.
     * @param {number} left - Horizontal amount, in pixels.
     */
    smoothElementScrollBy(element, top, left) {
      if (element) {
        element.scrollBy({ top, left, behavior: smoothScrollBehavior() });
      }
    }
  };

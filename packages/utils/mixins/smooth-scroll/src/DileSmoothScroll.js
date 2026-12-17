import { smoothScrollBehavior } from "./smoothScrollBehavior.js";

/**
 * Mixin with methods to smoothly scroll the whole document.
 * When the user prefers reduced motion (`prefers-reduced-motion: reduce`) the scroll is instant.
 */
export const DileSmoothScroll = (Superclass) =>
  class extends Superclass {
    /** Scrolls the document to the top. */
    smoothScrollToTop() {
      this.smoothScroll(0, 0);
    }

    /** Scrolls the document to the bottom. */
    smoothScrollToBottom() {
      this.smoothScroll(document.body.clientHeight, 0);
    }

    /**
     * Scrolls the document to a position.
     * @param {number} top - Vertical position, in pixels.
     * @param {number} left - Horizontal position, in pixels.
     */
    smoothScroll(top, left) {
      window.scroll({ top, left, behavior: smoothScrollBehavior() });
    }

    /**
     * Scrolls the document by an amount.
     * @param {number} top - Vertical amount, in pixels.
     * @param {number} left - Horizontal amount, in pixels.
     */
    smoothScrollBy(top, left) {
      window.scrollBy({ top, left, behavior: smoothScrollBehavior() });
    }

    /**
     * Scrolls the document to show an element.
     * @param {Element} element - The element to scroll into view.
     * @param {ScrollIntoViewOptions} [options] - Alignment options of `scrollIntoView()`, like `{ block: 'nearest', inline: 'start' }`.
     */
    smoothScrollElementIntoView(element, options = {}) {
      if (element && element.scrollIntoView) {
        element.scrollIntoView({ ...options, behavior: smoothScrollBehavior() });
      }
    }
  };

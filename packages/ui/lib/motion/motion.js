// Helpers shared by the attention mixins (DileHighlightMixin, DileNudgeMixin).

const SCROLL_END_TIMEOUT = 800;
export const DEFAULT_SCROLL_OPTIONS = { behavior: 'smooth', block: 'center' };

/**
 * Parses a duration custom property into milliseconds.
 * Accepts unitless numbers (`1200`), milliseconds (`1200ms`) and seconds (`1.2s`).
 * Returns `fallback` for invalid or non-positive values.
 */
export function parseDuration(value, fallback) {
  const match = /^([+-]?(?:\d+\.?\d*|\.\d+))(ms|s)?$/i.exec(String(value ?? '').trim());
  if (!match) return fallback;
  const amount = parseFloat(match[1]) * (match[2]?.toLowerCase() === 's' ? 1000 : 1);
  return Number.isFinite(amount) && amount > 0 ? amount : fallback;
}

export function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isFullyVisible(element) {
  if (typeof element.getBoundingClientRect !== 'function') return false;
  const rect = element.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
  return rect.top >= 0 && rect.left >= 0 && rect.bottom <= viewportHeight && rect.right <= viewportWidth;
}

/** Resolves on the next `scrollend` (when supported) or after a timeout, whichever comes first. */
export function waitForScrollEnd(timeout = SCROLL_END_TIMEOUT) {
  return new Promise((resolve) => {
    const supportsScrollEnd = 'onscrollend' in window;
    let timer;
    const done = () => {
      clearTimeout(timer);
      if (supportsScrollEnd) window.removeEventListener('scrollend', done, true);
      resolve();
    };
    if (supportsScrollEnd) {
      // Capture phase so non-bubbling scrollend events from scroll containers are caught too.
      window.addEventListener('scrollend', done, true);
    }
    timer = setTimeout(done, timeout);
  });
}

/**
 * Scrolls `target` into view. `scroll` is `true` (defaults), `false` (no scroll) or
 * `ScrollIntoViewOptions` merged with the defaults. With reduced motion the scroll is instant.
 * Resolves when a smooth scroll to a target that was not fully visible ends.
 */
export async function scrollTargetIntoView(target, scroll, reduceMotion = prefersReducedMotion()) {
  if (!scroll || typeof target.scrollIntoView !== 'function') return;
  const scrollOptions = {
    ...DEFAULT_SCROLL_OPTIONS,
    ...(typeof scroll === 'object' ? scroll : {}),
  };
  if (reduceMotion) scrollOptions.behavior = 'auto';

  const mustWait = scrollOptions.behavior === 'smooth' && !isFullyVisible(target);
  const scrollEnd = mustWait ? waitForScrollEnd() : null;
  target.scrollIntoView(scrollOptions);
  if (scrollEnd) await scrollEnd;
}

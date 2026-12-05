/**
 * Low-level vertical drag mechanics shared by the components that reorder items
 * (dile-sortable, dile-tree-view). Internal: not part of the public API.
 */

const AUTOSCROLL_EDGE = 48;
const AUTOSCROLL_SPEED = 12;

/**
 * Duration for the movement transitions: the value of a custom property of the
 * element, or the fallback, and `0ms` with `prefers-reduced-motion: reduce`.
 * @param {Element} element
 * @param {string} property - Custom property name, e.g. `--dile-sortable-transition-duration`.
 * @param {string} [fallback='150ms']
 * @param {CSSStyleDeclaration} [style] - Computed style of the element, when already available.
 * @returns {string}
 */
export function transitionDuration(element, property, fallback = '150ms', style = getComputedStyle(element)) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return '0ms';
  }
  return style.getPropertyValue(property).trim() || fallback;
}

/**
 * Follows a vertical drag of the pointer that started with `pointerdown` event `e`:
 * captures the pointer on `host`, waits until the pointer moves `threshold` pixels
 * (with `0` the drag starts at once), scrolls the window near its top and bottom
 * edges and cleans everything up on `pointerup` / `pointercancel` or `cancel()`.
 *
 * Callbacks:
 * - `onStart()`: the drag starts (after the threshold).
 * - `onMove(dy, clientY, clientX)`: vertical distance from the `pointerdown` position, scroll of
 *   the window included, and the current `clientY` / `clientX` of the pointer.
 * - `onEnd(commit)`: the drag of a started session ends. `commit` is `true` on
 *   `pointerup`, `false` on `pointercancel` or `cancel()`.
 * - `onRelease()`: optional, the pointer was released before reaching the threshold.
 *
 * @param {HTMLElement} host - Element that captures the pointer and listens to its events.
 * @param {PointerEvent} e - The `pointerdown` event.
 * @param {{ threshold?: number, onStart?: Function, onMove?: Function, onEnd?: Function, onRelease?: Function }} options
 * @returns {{ readonly started: boolean, cancel: () => void }}
 */
export function startPointerDrag(host, e, { threshold = 0, onStart, onMove, onEnd, onRelease } = {}) {
  const pointerId = e.pointerId;
  const startY = e.clientY;
  const startScrollY = window.scrollY;
  let lastClientY = e.clientY;
  let lastClientX = e.clientX;
  let started = false;
  let finished = false;
  let rafId = null;

  const delta = () => lastClientY - startY + (window.scrollY - startScrollY);

  const start = () => {
    started = true;
    onStart?.();
  };

  const autoScroll = () => {
    rafId = null;
    if (finished || !started) return;
    let step = 0;
    if (lastClientY < AUTOSCROLL_EDGE) step = -AUTOSCROLL_SPEED;
    else if (lastClientY > window.innerHeight - AUTOSCROLL_EDGE) step = AUTOSCROLL_SPEED;
    if (!step) return;
    const before = window.scrollY;
    window.scrollBy(0, step);
    if (window.scrollY !== before) {
      onMove?.(delta(), lastClientY, lastClientX);
      scheduleAutoScroll();
    }
  };

  const scheduleAutoScroll = () => {
    if (rafId === null) rafId = requestAnimationFrame(autoScroll);
  };

  const onPointerMove = (event) => {
    if (event.pointerId !== pointerId) return;
    lastClientY = event.clientY;
    lastClientX = event.clientX;
    if (!started) {
      if (Math.abs(lastClientY - startY) < threshold) return;
      start();
    }
    onMove?.(delta(), lastClientY, lastClientX);
    scheduleAutoScroll();
  };

  const finish = (commit) => {
    if (finished) return;
    finished = true;
    if (rafId !== null) cancelAnimationFrame(rafId);
    if (host.hasPointerCapture?.(pointerId)) {
      host.releasePointerCapture(pointerId);
    }
    host.removeEventListener('pointermove', onPointerMove);
    host.removeEventListener('pointerup', onPointerUp);
    host.removeEventListener('pointercancel', onPointerUp);
    if (started) onEnd?.(commit);
    else onRelease?.();
  };

  const onPointerUp = (event) => {
    if (event.pointerId !== pointerId) return;
    finish(event.type === 'pointerup');
  };

  try {
    host.setPointerCapture(pointerId);
  } catch {
    // Synthetic events (tests) have no active pointer to capture.
  }
  host.addEventListener('pointermove', onPointerMove);
  host.addEventListener('pointerup', onPointerUp);
  host.addEventListener('pointercancel', onPointerUp);
  if (threshold <= 0) start();

  return {
    get started() {
      return started;
    },
    cancel: () => finish(false),
  };
}

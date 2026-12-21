// Placement of floating panels (overlays, submenus...) along one axis of the viewport.
// Pure functions, without DOM: the components measure and pass the numbers.

/** Minimum distance, in pixels, between a floating panel and the edges of the window. */
export const VIEWPORT_MARGIN = 10;

/**
 * Normalizes a margin with the distance to each edge of the viewport.
 * @param {number|{start: number, end: number}} margin
 * @returns {{start: number, end: number}}
 */
function normalizeMargin(margin) {
  return typeof margin === 'number' ? { start: margin, end: margin } : { start: 0, end: 0, ...margin };
}

/**
 * Whether a panel at `position`, with `size`, fits between the margins of the viewport.
 * @param {number} position - Start of the panel (top or left), in viewport pixels.
 * @param {number} size - Height or width of the panel.
 * @param {number} viewport - Height or width of the viewport.
 * @param {number|{start: number, end: number}} [margin=0] - Minimum distance to the edges.
 */
export function fitsInViewport(position, size, viewport, margin = 0) {
  const { start, end } = normalizeMargin(margin);
  return position >= start && position + size <= viewport - end;
}

/**
 * Moves a panel inside the margins of the viewport. When it is bigger than the space,
 * the start edge wins: the beginning of its content stays visible.
 * @param {number} position - Start of the panel (top or left), in viewport pixels.
 * @param {number} size - Height or width of the panel.
 * @param {number} viewport - Height or width of the viewport.
 * @param {number|{start: number, end: number}} [margin=0] - Minimum distance to the edges.
 * @returns {number} The new start of the panel.
 */
export function clampToViewport(position, size, viewport, margin = 0) {
  const { start, end } = normalizeMargin(margin);
  return Math.max(start, Math.min(position, viewport - size - end));
}

/**
 * Chooses the position of a panel on one axis: the first candidate that fits inside the
 * viewport or, when none fits, the first candidate moved inside the viewport.
 *
 * The candidates are the places where the panel can go, in order of preference: after the
 * trigger, then on the other side when there is no room, for example.
 *
 * @param {object} options
 * @param {number[]} options.candidates - Start positions (top or left) in order of preference.
 * @param {number} options.size - Height or width of the panel.
 * @param {number} options.viewport - Height or width of the viewport.
 * @param {number|{start: number, end: number}} [options.margin=0] - Minimum distance to the edges.
 * @returns {{position: number, candidate: number}} The position, and the index of the candidate
 *   that fitted, or `-1` when none fitted and the first one was moved inside the viewport.
 */
export function placeOnAxis({ candidates, size, viewport, margin = 0 }) {
  const candidate = candidates.findIndex((position) => fitsInViewport(position, size, viewport, margin));
  return candidate === -1
    ? { position: clampToViewport(candidates[0], size, viewport, margin), candidate }
    : { position: candidates[candidate], candidate };
}

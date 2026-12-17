/**
 * Geometry of `dile-segment-bar`, without DOM.
 */

/** Number of a value that may come from an attribute or a JSON, or `undefined` when there is none. */
function toNumber(value) {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Splits a scale in consecutive cells: one per segment and one per gap without segments.
 *
 * A segment without `start` begins where the previous one ends, and one with neither `end` nor `value`
 * is open: its cell reaches the next segment, or the end of the scale. Segments out of the scale are
 * dropped, and the ones partly out of it, or over the previous one, are cut.
 *
 * @param {Array<object>} segments - Objects with `start`, `end` and `value`, all optional.
 * @param {object} [scale]
 * @param {number} [scale.min] - Start of the scale. By default, the first start.
 * @param {number} [scale.max] - End of the scale. By default, the last end.
 * @returns {Array<{ segment: object|null, size: number, open: boolean, joined: boolean }>} `segment` is `null` in
 * the gaps, `size` is a percentage of the scale, and `joined` tells that the previous cell is also a segment.
 */
export function layoutSegments(segments, { min, max } = {}) {
  min = toNumber(min);
  max = toNumber(max);
  let cursor = min ?? 0;
  const items = (Array.isArray(segments) ? segments : []).filter(Boolean).map((segment) => {
    const start = toNumber(segment.start) ?? cursor;
    const value = toNumber(segment.value);
    const end = toNumber(segment.end) ?? (value === undefined ? undefined : start + value);
    const open = end === undefined;
    cursor = open ? start : Math.max(start, end);
    return { segment, start, end: cursor, open };
  }).sort((a, b) => a.start - b.start);
  if (!items.length) {
    return [];
  }

  const low = min ?? items[0].start;
  const high = Math.max(low, max ?? Math.max(...items.map((item) => item.end)));
  const toSize = (length) => (high > low ? (length * 100) / (high - low) : 0);
  const isInside = ({ start, end, open }) => start <= high && (open || end >= low)
    // A segment that only touches the scale from outside has nothing to show
    && !(end > start && (start === high || end === low));

  const cells = [];
  const addGap = (length) => length > 0 && cells.push({ segment: null, size: toSize(length), open: false, joined: false });
  const visible = items.filter(isInside);
  cursor = low;
  visible.forEach(({ segment, start, end, open }, index) => {
    const from = clamp(start, cursor, high);
    addGap(from - cursor);
    const to = clamp(open ? visible[index + 1]?.start ?? high : end, from, high);
    cells.push({ segment, size: toSize(to - from), open, joined: !!cells.at(-1)?.segment });
    cursor = to;
  });
  addGap(high - cursor);
  return cells;
}

/**
 * Places labels in a line, each one centered on its anchor but never out of the line, and hides the ones
 * that don't fit. The first and the last one have priority, then the ones with more `weight`.
 *
 * @param {Array<{ anchor: number, width: number, weight: number }>} labels - In the order of the line.
 * @param {number} available - Width of the line.
 * @param {number} [gap] - Minimum space between two labels.
 * @returns {Array<number|null>} Start of each label, or `null` for the hidden ones.
 */
export function placeLabels(labels, available, gap = 8) {
  const starts = labels.map(({ anchor, width }) => clamp(anchor - width / 2, 0, Math.max(0, available - width)));
  const isEdge = (index) => index === 0 || index === labels.length - 1;
  const placed = [];
  labels
    .map((label, index) => index)
    .sort((a, b) => isEdge(b) - isEdge(a) || (isEdge(a) ? a - b : labels[b].weight - labels[a].weight || a - b))
    .forEach((index) => {
      const overlaps = placed.some((other) => starts[index] < starts[other] + labels[other].width + gap
        && starts[other] < starts[index] + labels[index].width + gap);
      if (!overlaps) {
        placed.push(index);
      }
    });
  return starts.map((start, index) => (placed.includes(index) ? start : null));
}

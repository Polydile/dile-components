import { afterEach, describe, expect, it } from 'vitest';
import './segment-bar.js';

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

async function createBar(props = {}, { width = 400, dir = 'ltr', style = '' } = {}) {
  document.body.innerHTML = `<div dir="${dir}" style="width: ${width}px; font: 16px monospace; ${style}"><dile-segment-bar></dile-segment-bar></div>`;
  const el = document.querySelector('dile-segment-bar');
  Object.assign(el, props);
  await el.updateComplete;
  await nextFrame();
  return el;
}

const trackOf = (el) => el.shadowRoot.querySelector('[part="track"]');

// Start and width of each segment, in pixels from the start of the bar.
function boxesOf(el) {
  const track = trackOf(el).getBoundingClientRect();
  return [...el.shadowRoot.querySelectorAll('[part="segment"]')].map((segment) => {
    const { left, width } = segment.getBoundingClientRect();
    return { start: left - track.left, width };
  });
}

const allLabelsOf = (el) => [...el.shadowRoot.querySelectorAll('[part="label"]')];
const labelsOf = (el) => allLabelsOf(el).filter((label) => getComputedStyle(label).visibility === 'visible');
const textsOf = (elements) => elements.map((element) => element.textContent);
const descriptionsOf = (el) => textsOf([...el.shadowRoot.querySelectorAll('li')]);
const near = (value, expected, tolerance = 1) => expect(Math.abs(value - expected), `${value} ~ ${expected}`).toBeLessThanOrEqual(tolerance);

const DAY = [
  { start: 9, end: 14, tone: 'success', startLabel: '09:00', endLabel: '14:00' },
  { start: 14, end: 15, startLabel: '14:00', endLabel: '15:00' },
  { start: 15, end: 19, tone: 'success', startLabel: '15:00', endLabel: '19:00' },
];

describe('dile-segment-bar', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('draws the segments in proportion, from the first start to the last end', async () => {
    const boxes = boxesOf(await createBar({ segments: DAY }));
    near(boxes[0].start, 0);
    near(boxes[0].width, 200);
    near(boxes[1].start, 202);
    near(boxes[1].width, 38);
    near(boxes[2].start + boxes[2].width, 400);
  });

  it('reads the segments from the attribute', async () => {
    document.body.innerHTML = `<dile-segment-bar segments='[{"value": 1}, {"value": 3}]'></dile-segment-bar>`;
    const el = document.querySelector('dile-segment-bar');
    await el.updateComplete;
    expect(boxesOf(el)).toHaveLength(2);
  });

  it('uses the common scale of min and max', async () => {
    const [box] = boxesOf(await createBar({ min: 0, max: 20, segments: [{ start: 5, end: 10 }] }));
    near(box.start, 100);
    near(box.width, 100);
  });

  it('keeps visible a very short segment', async () => {
    const boxes = boxesOf(await createBar({ segments: [{ start: 0, end: 5000 }, { start: 5000, end: 5001 }, { start: 5001, end: 10000 }] }));
    near(boxes[1].width, 4, 0.5);
    near(boxes[2].start + boxes[2].width, 400);
  });

  it('gives an open segment a fixed width, configurable, inside the bar', async () => {
    const segments = [{ start: 9, end: 14 }, { start: 14 }];
    let boxes = boxesOf(await createBar({ segments }));
    near(boxes[1].width, 48);
    near(boxes[1].start + boxes[1].width, 400);

    boxes = boxesOf(await createBar({ segments }, { style: '--dile-segment-bar-open-width: 80px' }));
    near(boxes[1].width, 80);

    // With room in the scale, the other segments don't move
    boxes = boxesOf(await createBar({ segments, min: 4, max: 24 }));
    near(boxes[0].start, 100);
    near(boxes[1].start, 202);
    near(boxes[1].width, 48);

    boxes = boxesOf(await createBar({ segments: [{ start: 9 }] }));
    near(boxes[0].width, 48);
  });

  it('paints the tone, the own color and the stripes', async () => {
    const el = await createBar(
      { segments: [{ value: 1, tone: 'success' }, { value: 1, tone: 'success', color: 'var(--mine)' }, { value: 1, tone: 'other' }, { value: 1, striped: true }] },
      { style: '--dile-segment-bar-success-color: rgb(1, 2, 3); --mine: rgb(4, 5, 6); --dile-segment-bar-neutral-color: rgb(7, 8, 9)' },
    );
    const styles = [...el.shadowRoot.querySelectorAll('[part="segment"]')].map((segment) => getComputedStyle(segment));
    expect(styles.map(({ backgroundColor }) => backgroundColor)).toEqual(['rgb(1, 2, 3)', 'rgb(4, 5, 6)', 'rgb(7, 8, 9)', 'rgb(7, 8, 9)']);
    expect(styles.map(({ backgroundImage }) => backgroundImage !== 'none')).toEqual([false, false, false, true]);
  });

  it('shows the text of a segment only when it fits', async () => {
    const el = await createBar({ segments: [{ value: 100, text: 'fits' }, { value: 1, text: 'too long' }] });
    const visibility = [...el.shadowRoot.querySelectorAll('[part="text"]')].map((text) => getComputedStyle(text).visibility);
    expect(visibility).toEqual(['visible', 'hidden']);
  });

  it('shows once the label shared by two consecutive segments, aligned with them', async () => {
    const el = await createBar({ segments: DAY }, { width: 800 });
    const labels = labelsOf(el);
    expect(textsOf(labels)).toEqual(['09:00', '14:00', '15:00', '19:00']);
    const track = trackOf(el).getBoundingClientRect();
    const rects = labels.map((label) => label.getBoundingClientRect());
    near(rects[0].left, track.left);
    near(rects[1].left + rects[1].width / 2, track.left + 400, 1.5);
    near(rects[3].right, track.right);
  });

  it('centers the label of a segment', async () => {
    const el = await createBar({ segments: [{ value: 1, label: 'A' }, { value: 1, label: 'B' }] });
    const rect = labelsOf(el)[1].getBoundingClientRect();
    near(rect.left + rect.width / 2 - trackOf(el).getBoundingClientRect().left, 300, 2);
  });

  it('hides the labels that do not fit, keeps the ends, and calculates it again with the width', async () => {
    const el = await createBar({ segments: DAY }, { width: 800 });
    expect(labelsOf(el)).toHaveLength(4);

    el.parentElement.style.width = '180px';
    await nextFrame();
    const labels = labelsOf(el);
    expect(textsOf(labels)).toEqual(['09:00', '14:00', '19:00']);
    const rects = labels.map((label) => label.getBoundingClientRect());
    rects.slice(1).forEach((rect, index) => expect(rect.left).toBeGreaterThan(rects[index].right));

    el.parentElement.style.width = '90px';
    await nextFrame();
    expect(textsOf(labelsOf(el))).toEqual(['09:00', '19:00']);

    el.parentElement.style.width = '800px';
    await nextFrame();
    expect(labelsOf(el)).toHaveLength(4);
  });

  it('places the labels when it is shown or attached again', async () => {
    const el = await createBar({ segments: DAY }, { style: 'display: none' });
    const parent = el.parentElement;
    parent.style.display = 'block';
    await nextFrame();
    near(labelsOf(el).at(-1).getBoundingClientRect().right, trackOf(el).getBoundingClientRect().right);

    el.remove();
    parent.style.width = '90px';
    parent.append(el);
    await nextFrame();
    expect(textsOf(labelsOf(el))).toEqual(['09:00', '19:00']);
  });

  it('follows the text direction', async () => {
    const el = await createBar({ segments: DAY }, { dir: 'rtl' });
    const track = trackOf(el).getBoundingClientRect();
    const [first] = boxesOf(el);
    near(first.start + first.width, 400);
    const labels = labelsOf(el);
    near(labels[0].getBoundingClientRect().right, track.right);
    near(labels.at(-1).getBoundingClientRect().left, track.left);
  });

  it('updates with a new array', async () => {
    const el = await createBar({ segments: DAY });
    el.segments = [{ start: 1, end: 2, endLabel: 'End' }];
    await el.updateComplete;
    await nextFrame();
    expect(boxesOf(el)).toHaveLength(1);
    expect(textsOf(labelsOf(el))).toEqual(['End']);
  });

  it('gives screen readers a named list instead of the drawing', async () => {
    const el = await createBar({
      label: 'Monday',
      segments: [
        { value: 1, description: 'Work, 09:00 to 10:00', label: 'ignored' },
        { value: 1, startLabel: '10:00', endLabel: '11:00' },
        { value: 1, text: '?', startLabel: '11:00' },
        { value: 1 },
      ],
    });
    expect(el.shadowRoot.querySelector('ul').getAttribute('aria-label')).toBe('Monday');
    expect(descriptionsOf(el)).toEqual(['Work, 09:00 to 10:00', '10:00 – 11:00', '?, 11:00']);
    expect(trackOf(el).getAttribute('aria-hidden')).toBe('true');
    expect(el.shadowRoot.querySelector('.labels').getAttribute('aria-hidden')).toBe('true');
    expect(el.shadowRoot.querySelector('[part="segment"]').title).toBe('Work, 09:00 to 10:00');
  });

  it('shows only the track without segments', async () => {
    for (const segments of [[], undefined, null]) {
      const el = await createBar({ segments });
      expect(boxesOf(el)).toHaveLength(0);
      expect(trackOf(el).offsetHeight).toBe(20);
      expect(el.shadowRoot.querySelector('ul')).toBeNull();
    }
  });
});

import { describe, it, expect, afterEach } from 'vitest';
import './rating.js';

describe('dile-rating', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderRating(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-rating');
    await el.updateComplete;
    return el;
  }

  function starValues(el) {
    return [...el.shadowRoot.querySelectorAll('dile-star')].map((star) => star.value);
  }

  function isUndefined(el) {
    return el.shadowRoot.querySelector('section').classList.contains('undefined');
  }

  function enterStar(el, index) {
    el.shadowRoot.querySelectorAll('dile-star')[index].dispatchEvent(new CustomEvent('dile-star-enter', {
      detail: { index },
    }));
    return el.updateComplete;
  }

  it('renders five dile-star elements', async () => {
    const el = await renderRating('<dile-rating value="3"></dile-rating>');
    expect(el.shadowRoot.querySelectorAll('dile-star').length).toBe(5);
    expect(el.value).toBe(3);
  });

  it('updates value and dispatches dile-rating-selected when a star is selected', async () => {
    const el = await renderRating('<dile-rating value="0"></dile-rating>');
    let detail = null;
    el.addEventListener('dile-rating-selected', (e) => { detail = e.detail; });

    el.shadowRoot.querySelectorAll('dile-star')[2].dispatchEvent(new CustomEvent('dile-star-selected', {
      detail: { index: 2 },
    }));

    expect(el.value).toBe(3);
    expect(detail).toEqual({ value: 3 });
  });

  it('ignores the clicks on the stars when readonly', async () => {
    const el = await renderRating('<dile-rating value="2" readonly></dile-rating>');
    let fired = false;
    el.addEventListener('dile-rating-selected', () => { fired = true; });

    el.shadowRoot.querySelectorAll('dile-star')[4].dispatchEvent(new CustomEvent('dile-star-selected', {
      detail: { index: 4 },
    }));

    expect(el.value).toBe(2);
    expect(fired).toBe(false);
    expect(el.shadowRoot.querySelector('section').classList.contains('interactive')).toBe(false);
  });

  it('shows the stars of the value on the first render', async () => {
    const el = await renderRating('<dile-rating value="2"></dile-rating>');
    expect(starValues(el)).toEqual([1, 1, 0, 0, 0]);
  });

  it('shows partial fills for float values', async () => {
    const el = await renderRating('<dile-rating value="2.5"></dile-rating>');
    expect(starValues(el)[2]).toBeCloseTo(0.5);
    expect(starValues(el).slice(3)).toEqual([0, 0]);
  });

  it('updates the stars when the value changes', async () => {
    const el = await renderRating('<dile-rating value="4"></dile-rating>');
    el.value = 1;
    await el.updateComplete;
    expect(starValues(el)).toEqual([1, 0, 0, 0, 0]);
  });

  it('marks the rating as undefined when the value is 0', async () => {
    const el = await renderRating('<dile-rating></dile-rating>');
    expect(isUndefined(el)).toBe(true);
    expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
  });

  it('clamps values out of range and treats null or NaN as 0', async () => {
    const el = await renderRating('<dile-rating value="7"></dile-rating>');
    expect(starValues(el)).toEqual([1, 1, 1, 1, 1]);

    el.value = -2;
    await el.updateComplete;
    expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
    expect(isUndefined(el)).toBe(true);

    el.setAttribute('value', 'abc');
    await el.updateComplete;
    expect(isUndefined(el)).toBe(true);

    el.setAttribute('value', '3');
    await el.updateComplete;
    el.removeAttribute('value');
    await el.updateComplete;
    expect(el.value).toBe(null);
    expect(isUndefined(el)).toBe(true);
    expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
  });

  it('previews the hovered star and goes back to the value on mouseleave', async () => {
    const el = await renderRating('<dile-rating value="0"></dile-rating>');
    await enterStar(el, 3);
    expect(starValues(el)).toEqual([1, 1, 1, 1, 0]);
    expect(isUndefined(el)).toBe(false);

    el.shadowRoot.querySelector('section').dispatchEvent(new Event('mouseleave'));
    await el.updateComplete;
    expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
    expect(isUndefined(el)).toBe(true);
  });

  it('does not preview on hover when readonly', async () => {
    const el = await renderRating('<dile-rating value="0" readonly></dile-rating>');
    await enterStar(el, 3);
    expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
    expect(isUndefined(el)).toBe(true);
  });

  it('ends the hover preview when the value changes, without mouseleave (touch)', async () => {
    const el = await renderRating('<dile-rating value="1"></dile-rating>');
    await enterStar(el, 4);
    expect(starValues(el)).toEqual([1, 1, 1, 1, 1]);

    el.value = 2;
    await el.updateComplete;
    expect(starValues(el)).toEqual([1, 1, 0, 0, 0]);
  });

  it('passes the default thresholds to the stars', async () => {
    const el = await renderRating('<dile-rating value="2.65"></dile-rating>');
    const star = el.shadowRoot.querySelectorAll('dile-star')[2];
    expect(star.halfBreak).toBe(0.25);
    expect(star.completeBreak).toBe(0.75);
  });

  it('passes custom thresholds to the stars', async () => {
    const el = await renderRating('<dile-rating value="2.65" halfThreshold="0.5" fullThreshold="0.6"></dile-rating>');
    const stars = el.shadowRoot.querySelectorAll('dile-star');
    for (const star of stars) {
      expect(star.halfBreak).toBe(0.5);
      expect(star.completeBreak).toBe(0.6);
    }
    await stars[2].updateComplete;
    expect(stars[2].computeIcon(stars[2].value, stars[2].halfBreak, stars[2].completeBreak))
      .toBe(stars[2].computeIcon(1, 0.5, 0.6));
  });
});

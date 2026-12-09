import { describe, it, expect, afterEach } from 'vitest';
import './star.js';
import { starIcon, starBorderIcon, starHalfIcon } from '@dile/icons/index.js';

describe('dile-star', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderStar(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-star');
    await el.updateComplete;
    return el;
  }

  it('renders an inner dile-icon', async () => {
    const el = await renderStar('<dile-star value="1" index="0"></dile-star>');
    expect(el.shadowRoot.querySelector('dile-icon')).toBeTruthy();
  });

  it('dispatches dile-star-selected with the index on click', async () => {
    const el = await renderStar('<dile-star value="1" index="2"></dile-star>');
    let detail = null;
    el.addEventListener('dile-star-selected', (e) => { detail = e.detail; });

    el.shadowRoot.querySelector('dile-icon').dispatchEvent(new Event('click'));

    expect(detail).toEqual({ index: 2 });
  });

  it('rounds the fill to the nearest empty, half or full star', async () => {
    const el = await renderStar('<dile-star value="0" index="0"></dile-star>');
    const iconFor = async (value) => {
      el.value = value;
      await el.updateComplete;
      return el.shadowRoot.querySelector('dile-icon').icon;
    };
    expect(await iconFor(0)).toBe(starBorderIcon);
    expect(await iconFor(0.2)).toBe(starBorderIcon);
    expect(await iconFor(0.3)).toBe(starHalfIcon);
    expect(await iconFor(0.65)).toBe(starHalfIcon);
    expect(await iconFor(0.8)).toBe(starIcon);
    expect(await iconFor(1)).toBe(starIcon);
  });
});

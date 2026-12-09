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

    el.shadowRoot.querySelector('dile-icon:not([hidden])').dispatchEvent(new Event('click', { bubbles: true, composed: true }));

    expect(detail).toEqual({ index: 2, half: false });
  });

  it('rounds the fill to the nearest empty, half or full star', async () => {
    const el = await renderStar('<dile-star value="0" index="0"></dile-star>');
    const iconFor = async (value) => {
      el.value = value;
      await el.updateComplete;
      const visible = el.shadowRoot.querySelectorAll('dile-icon:not([hidden])');
      expect(visible.length).toBe(1);
      return visible[0].icon;
    };
    expect(await iconFor(0)).toBe(starBorderIcon);
    expect(await iconFor(0.2)).toBe(starBorderIcon);
    expect(await iconFor(0.3)).toBe(starHalfIcon);
    expect(await iconFor(0.65)).toBe(starHalfIcon);
    expect(await iconFor(0.8)).toBe(starIcon);
    expect(await iconFor(1)).toBe(starIcon);
  });

  it('defaults to an empty star', async () => {
    const el = await renderStar('<dile-star index="0"></dile-star>');
    expect(el.value).toBe(0);
  });

  it('reports the half of the star under the pointer', async () => {
    const el = await renderStar('<dile-star value="1" index="1"></dile-star>');
    const details = [];
    el.addEventListener('dile-star-enter', (e) => details.push(e.detail));
    let selected = null;
    el.addEventListener('dile-star-selected', (e) => { selected = e.detail; });
    const rect = el.getBoundingClientRect();
    const icon = el.shadowRoot.querySelector('.star');

    icon.dispatchEvent(new PointerEvent('pointermove', { clientX: rect.left + rect.width * 0.25, pointerType: 'mouse' }));
    icon.dispatchEvent(new PointerEvent('pointermove', { clientX: rect.left + rect.width * 0.75, pointerType: 'mouse' }));
    icon.dispatchEvent(new MouseEvent('click', { clientX: rect.left + 1 }));

    expect(details).toEqual([
      { index: 1, half: true, pointerType: 'mouse' },
      { index: 1, half: false, pointerType: 'mouse' },
    ]);
    expect(selected).toEqual({ index: 1, half: true });
  });

  it('keeps the same icon elements when the fill changes', async () => {
    const el = await renderStar('<dile-star value="0" index="0"></dile-star>');
    const before = [...el.shadowRoot.querySelectorAll('dile-icon')];
    el.value = 1;
    await el.updateComplete;
    expect([...el.shadowRoot.querySelectorAll('dile-icon')]).toEqual(before);
    expect(before.every((icon) => icon.isConnected)).toBe(true);
  });
});

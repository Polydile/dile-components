import { afterEach, describe, expect, it, vi } from 'vitest';
import { html } from 'lit';
import '@dile/iconlib/lucide-icons/arrow-left.js';
import '@dile/iconlib/lucide-icons/arrow-right.js';
import './horizontal-scroll.js';

// Row of 320px with items of 100px and a gap of 10px: 3 items fit.
async function createScroll({ items = 10, width = 100, attributes = '', dir = 'ltr', style = '' } = {}) {
  document.body.innerHTML = `
    <div dir="${dir}" style="width: 320px">
      <dile-horizontal-scroll ${attributes} style="--dile-horizontal-scroll-gap: 10px; ${style}">
        ${Array.from({ length: items }, (_, i) => `<div style="width: ${width}px; height: 80px">Item ${i + 1}</div>`).join('')}
      </dile-horizontal-scroll>
    </div>`;
  const el = document.querySelector('dile-horizontal-scroll');
  await settle(el);
  return el;
}

async function settle(el) {
  await el.updateComplete;
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
  await el.updateComplete;
}

function mockReducedMotion(reduce) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: reduce && query === '(prefers-reduced-motion: reduce)',
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

const scrollerOf = (el) => el.shadowRoot.querySelector('[part="scroller"]');
const buttonOf = (el, name) => el.shadowRoot.querySelector(`[part~="${name}"]`);
const visibleButtons = (el) => ['previous', 'next'].filter((name) => buttonOf(el, name).offsetWidth > 0);
const scrollEnd = (el) => new Promise((resolve) => {
  el.addEventListener('dile-horizontal-scroll-end', resolve, { once: true });
});

async function act(el, action) {
  const ended = scrollEnd(el);
  action();
  const event = await ended;
  await el.updateComplete;
  return event;
}

describe('dile-horizontal-scroll', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    window.scrollTo(0, 0);
    vi.restoreAllMocks();
  });

  it('keeps the width of the elements in one row', async () => {
    const el = await createScroll();
    const [first, second] = el.children;
    expect(first.offsetWidth).toBe(100);
    expect(second.getBoundingClientRect().left - first.getBoundingClientRect().right).toBe(10);
    expect(el.offsetHeight).toBe(80);
  });

  it('has no buttons and takes no focus when everything fits', async () => {
    const el = await createScroll({ items: 2 });
    expect(visibleButtons(el)).toEqual([]);
    expect(scrollerOf(el).hasAttribute('tabindex')).toBe(false);
  });

  it('moves with the buttons, shown only when there is more content on their side', async () => {
    mockReducedMotion(true);
    const el = await createScroll({ items: 7 });
    expect(visibleButtons(el)).toEqual(['next']);

    await act(el, () => buttonOf(el, 'next').click());
    expect(scrollerOf(el).scrollLeft).toBe(330);
    expect(visibleButtons(el)).toEqual(['previous', 'next']);

    await act(el, () => buttonOf(el, 'next').click());
    expect(scrollerOf(el).scrollLeft).toBe(440);
    expect(visibleButtons(el)).toEqual(['previous']);

    // The last hidden item (the 4th) goes to the end of the row
    await act(el, () => buttonOf(el, 'previous').click());
    expect(scrollerOf(el).scrollLeft).toBe(110);
    await act(el, () => buttonOf(el, 'previous').click());
    expect(scrollerOf(el).scrollLeft).toBe(0);
    expect(visibleButtons(el)).toEqual(['next']);
  });

  async function positionsOf(el, actions) {
    const positions = [];
    for (const action of actions) {
      await act(el, () => el[action]());
      positions.push(scrollerOf(el).scrollLeft);
    }
    return positions;
  }

  it('moves the number of elements set by step', async () => {
    mockReducedMotion(true);
    const el = await createScroll({ items: 6, attributes: 'step="1"' });
    expect(await positionsOf(el, ['scrollToNext', 'scrollToNext', 'scrollToNext'])).toEqual([110, 220, 330]);
    expect(visibleButtons(el)).toEqual(['previous']);
    expect(await positionsOf(el, ['scrollToPrevious', 'scrollToPrevious', 'scrollToPrevious'])).toEqual([220, 110, 0]);

    el.step = 2;
    expect(await positionsOf(el, ['scrollToNext', 'scrollToNext', 'scrollToPrevious', 'scrollToPrevious'])).toEqual([220, 330, 110, 0]);
  });

  it('completes the element cut at the start when going back with step', async () => {
    mockReducedMotion(true);
    const el = await createScroll({ attributes: 'step="1"' });
    await act(el, () => scrollerOf(el).scrollTo(250, 0));
    expect(await positionsOf(el, ['scrollToPrevious', 'scrollToPrevious'])).toEqual([220, 110]);
  });

  it('reaches the end of a last element wider than the row with step', async () => {
    mockReducedMotion(true);
    const el = await createScroll({ items: 2, width: 500, attributes: 'step="1"' });
    expect(await positionsOf(el, ['scrollToNext', 'scrollToNext', 'scrollToPrevious', 'scrollToPrevious'])).toEqual([510, 690, 510, 0]);
  });

  it('adds up quick clicks with step, also from right to left', async () => {
    mockReducedMotion(false);
    const el = await createScroll({ attributes: 'step="1"', dir: 'rtl' });
    await act(el, () => {
      el.scrollToNext();
      el.scrollToNext();
      el.scrollToNext();
    });
    expect(scrollerOf(el).scrollLeft).toBe(-330);
  });

  it('moves all the visible elements with a step that is not valid', async () => {
    mockReducedMotion(true);
    for (const step of ['0', '-1', 'abc']) {
      const el = await createScroll({ attributes: `step="${step}"` });
      expect(await positionsOf(el, ['scrollToNext']), step).toEqual([330]);
    }
  });

  it('adds up quick clicks while it is still moving', async () => {
    mockReducedMotion(false);
    const el = await createScroll();
    await act(el, () => {
      el.scrollToNext();
      el.scrollToNext();
    });
    expect(scrollerOf(el).scrollLeft).toBe(660);
  });

  it('does not move the page', async () => {
    mockReducedMotion(true);
    const el = await createScroll();
    el.parentElement.style.margin = '300px 0 3000px';
    window.scrollTo(0, 100);
    await act(el, () => el.scrollToNext());
    expect(scrollerOf(el).scrollLeft).toBe(330);
    expect(window.scrollY).toBe(100);
  });

  it('shows the start and the end of elements wider than the row', async () => {
    mockReducedMotion(true);
    const el = await createScroll({ items: 2, width: 500 });
    const positions = [];
    for (const action of ['scrollToNext', 'scrollToNext', 'scrollToNext', 'scrollToPrevious', 'scrollToPrevious', 'scrollToPrevious']) {
      await act(el, () => el[action]());
      positions.push(scrollerOf(el).scrollLeft);
    }
    expect(positions).toEqual([180, 510, 690, 510, 180, 0]);
  });

  it('aligns the elements taking the padding into account', async () => {
    mockReducedMotion(true);
    const el = await createScroll({ style: '--dile-horizontal-scroll-padding: 20px' });
    await act(el, () => el.scrollToNext());
    // Only 2 items fit in 280px: the 3rd one goes to the start
    expect(scrollerOf(el).scrollLeft).toBe(220);
    await act(el, () => el.scrollToNext());
    expect(scrollerOf(el).scrollLeft).toBe(440);
  });

  it('works from right to left', async () => {
    mockReducedMotion(true);
    const el = await createScroll({ dir: 'rtl' });
    expect(visibleButtons(el)).toEqual(['next']);
    const area = el.getBoundingClientRect();
    expect(buttonOf(el, 'next').getBoundingClientRect().left).toBeLessThan(area.left + area.width / 2);

    await act(el, () => el.scrollToNext());
    expect(scrollerOf(el).scrollLeft).toBe(-330);
    await act(el, () => el.scrollToPrevious());
    expect(scrollerOf(el).scrollLeft).toBe(0);
  });

  describe('snap', () => {
    it('rests with an element at the start of the row, only with snap', async () => {
      mockReducedMotion(true);
      const free = await createScroll();
      await act(free, () => scrollerOf(free).scrollTo(250, 0));
      expect(scrollerOf(free).scrollLeft).toBe(250);

      const el = await createScroll({ attributes: 'snap' });
      await act(el, () => scrollerOf(el).scrollTo(250, 0));
      expect(scrollerOf(el).scrollLeft).toBe(220);
      await act(el, () => scrollerOf(el).scrollTo(5000, 0));
      expect(visibleButtons(el)).toEqual(['previous']);
    });

    it('moves with the buttons without skipping elements', async () => {
      mockReducedMotion(true);
      // Row of 290px: 2 items fit, and the 3rd one is cut
      const el = await createScroll({ items: 7, attributes: 'snap', style: 'width: 290px' });
      expect(await positionsOf(el, ['scrollToNext', 'scrollToNext', 'scrollToNext'])).toEqual([220, 440, 470]);
      // The 5th item is the last one hidden: the 4th one goes to the start to show both
      expect(await positionsOf(el, ['scrollToPrevious', 'scrollToPrevious', 'scrollToPrevious'])).toEqual([330, 110, 0]);
    });

    it('works with step, the padding and from right to left', async () => {
      mockReducedMotion(true);
      const el = await createScroll({ attributes: 'snap step="1"', dir: 'rtl', style: '--dile-horizontal-scroll-padding: 20px' });
      expect(await positionsOf(el, ['scrollToNext', 'scrollToNext', 'scrollToPrevious', 'scrollToPrevious'])).toEqual([-110, -220, -110, 0]);
    });

    it('moves through elements wider than the row in both directions', async () => {
      mockReducedMotion(true);
      const el = await createScroll({ items: 2, width: 500, attributes: 'snap' });
      expect(await positionsOf(el, ['scrollToNext', 'scrollToNext', 'scrollToNext'])).toEqual([180, 510, 690]);
      expect(await positionsOf(el, ['scrollToPrevious', 'scrollToPrevious', 'scrollToPrevious'])).toEqual([510, 180, 0]);
    });
  });

  describe('dots', () => {
    const dotsOf = (el) => [...el.shadowRoot.querySelectorAll('[part~="dot"]')];
    const activeOf = (el) => {
      const active = dotsOf(el).map((dot) => dot.part.contains('dot-active'));
      expect(active.filter(Boolean).length).toBe(1);
      return active.indexOf(true);
    };
    const clickDot = (el, index) => dotsOf(el)[index].closest('button').click();
    const middleOf = (element) => {
      const { top, height } = element.getBoundingClientRect();
      return top + height / 2;
    };

    it('has no dots by default', async () => {
      const el = await createScroll();
      expect(el.shadowRoot.querySelector('[part="dots"]')).toBeNull();
      expect(el.offsetHeight).toBe(80);
    });

    it('shows one dot for each position, not for each element', async () => {
      // 3 items visible
      expect(dotsOf(await createScroll({ items: 5, attributes: 'dots' })).length).toBe(3);
      expect(dotsOf(await createScroll({ items: 5, attributes: 'dots step="2" snap' })).length).toBe(3);
      // 1 item visible
      expect(dotsOf(await createScroll({ items: 3, width: 320, attributes: 'dots' })).length).toBe(3);
      // 2 items visible and the 3rd one cut: the end is another position
      expect(dotsOf(await createScroll({ items: 4, attributes: 'dots', style: 'width: 290px' })).length).toBe(3);
      // With the padding only 2 items fit: 0, 110, 220 and the end, 230
      expect(dotsOf(await createScroll({ items: 5, attributes: 'dots', style: '--dile-horizontal-scroll-padding: 5px' })).length).toBe(4);
    });

    it('shows no dots and takes no space when everything fits', async () => {
      const el = await createScroll({ items: 3, attributes: 'dots' });
      expect(el.shadowRoot.querySelector('[part="dots"]')).toBeNull();
      expect(el.offsetHeight).toBe(80);
    });

    it('activates the dot of the closest position, and the last one at the end', async () => {
      mockReducedMotion(true);
      const el = await createScroll({ items: 5, attributes: 'dots' });
      expect(activeOf(el)).toBe(0);
      await act(el, () => scrollerOf(el).scrollTo(50, 0));
      expect(activeOf(el)).toBe(0);
      await act(el, () => scrollerOf(el).scrollTo(60, 0));
      expect(activeOf(el)).toBe(1);
      await act(el, () => scrollerOf(el).scrollTo(5000, 0));
      expect(activeOf(el)).toBe(2);
      await act(el, () => el.scrollToPrevious());
      expect(activeOf(el)).toBe(0);

      // The last element is wider than the row: its end is after the last position
      const wide = await createScroll({ items: 2, width: 900, attributes: 'dots' });
      await act(wide, () => scrollerOf(wide).scrollTo(5000, 0));
      expect(activeOf(wide)).toBe(1);
    });

    for (const attributes of ['dots', 'dots snap']) {
      it(`moves to the position of the clicked dot (${attributes})`, async () => {
        mockReducedMotion(false);
        const el = await createScroll({ items: 6, attributes });
        const positions = [];
        for (const index of [2, 3, 1, 0]) {
          await act(el, () => clickDot(el, index));
          positions.push(scrollerOf(el).scrollLeft);
          expect(activeOf(el)).toBe(index);
        }
        expect(positions).toEqual([220, 330, 110, 0]);
      });
    }

    it('adds up quick clicks in the dots and the buttons', async () => {
      mockReducedMotion(false);
      const el = await createScroll({ attributes: 'dots step="1"' });
      await act(el, () => {
        clickDot(el, 4);
        buttonOf(el, 'next').click();
      });
      expect(scrollerOf(el).scrollLeft).toBe(550);
      await act(el, () => {
        buttonOf(el, 'previous').click();
        clickDot(el, 2);
      });
      expect(scrollerOf(el).scrollLeft).toBe(220);
    });

    it('updates the dots when the size or the elements change, and with the property', async () => {
      const el = await createScroll({ items: 5, attributes: 'dots' });
      el.style.width = '100px';
      await settle(el);
      expect(dotsOf(el).length).toBe(5);

      el.children[0].remove();
      await settle(el);
      expect(dotsOf(el).length).toBe(4);

      el.append(el.children[0].cloneNode(true), el.children[0].cloneNode(true));
      await settle(el);
      expect(dotsOf(el).length).toBe(6);

      [...el.children].forEach((item) => {
        item.textContent = '';
        item.style.width = '10px';
      });
      await settle(el);
      expect(dotsOf(el).length).toBe(2);

      el.style.width = '';
      await settle(el);
      expect(dotsOf(el).length).toBe(0);

      const added = await createScroll({ items: 5 });
      await act(added, () => scrollerOf(added).scrollTo(5000, 0));
      added.dots = true;
      await added.updateComplete;
      expect(activeOf(added)).toBe(2);
      added.dots = false;
      await added.updateComplete;
      expect(dotsOf(added).length).toBe(0);
    });

    it('works from right to left', async () => {
      mockReducedMotion(true);
      const el = await createScroll({ items: 5, attributes: 'dots snap', dir: 'rtl' });
      const [first, second] = dotsOf(el).map((dot) => dot.getBoundingClientRect().left);
      expect(first).toBeGreaterThan(second);
      expect(activeOf(el)).toBe(0);
      await act(el, () => clickDot(el, 1));
      expect(scrollerOf(el).scrollLeft).toBe(-110);
      expect(activeOf(el)).toBe(1);
      await act(el, () => clickDot(el, 2));
      expect(scrollerOf(el).scrollLeft).toBe(-220);
      expect(activeOf(el)).toBe(2);
    });

    it('keeps the buttons centered on the row', async () => {
      const el = await createScroll({ items: 5, attributes: 'dots' });
      expect(el.offsetHeight).toBeGreaterThan(100);
      expect(middleOf(buttonOf(el, 'next'))).toBeCloseTo(middleOf(scrollerOf(el)), 1);
    });

    it('has a clickable area of 24px at least, centered below the elements', async () => {
      for (const style of ['', '--dile-horizontal-scroll-dot-size: 4px; --dile-horizontal-scroll-dot-gap: 2px']) {
        const el = await createScroll({ items: 5, attributes: 'dots', style });
        const areas = dotsOf(el).map((dot) => dot.closest('button').getBoundingClientRect());
        areas.forEach(({ width, height }) => {
          expect(width).toBeGreaterThanOrEqual(24);
          expect(height).toBeGreaterThanOrEqual(24);
        });
        const row = el.getBoundingClientRect();
        expect((areas[0].left + areas.at(-1).right) / 2).toBeCloseTo(row.left + row.width / 2, 1);
        expect(areas[0].top).toBe(scrollerOf(el).getBoundingClientRect().bottom + 8);
      }
    });

    it('hides the dots from the keyboard and assistive technologies, without taking the focus', async () => {
      const el = await createScroll({ items: 5, attributes: 'dots' });
      scrollerOf(el).focus();
      dotsOf(el).forEach((dot) => {
        const button = dot.closest('button');
        expect(button.tabIndex).toBe(-1);
        expect(button.getAttribute('aria-hidden')).toBe('true');
        expect(button.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))).toBe(false);
      });
      expect(el.shadowRoot.activeElement).toBe(scrollerOf(el));
    });

    it('falls back to the primary color for the active dot', async () => {
      const el = await createScroll({ items: 5, attributes: 'dots', style: '--dile-primary-color: rgb(1, 2, 3)' });
      expect(getComputedStyle(dotsOf(el)[0]).backgroundColor).toBe('rgb(1, 2, 3)');
      el.style.setProperty('--dile-horizontal-scroll-dot-active-color', 'rgb(4, 5, 6)');
      expect(getComputedStyle(dotsOf(el)[0]).backgroundColor).toBe('rgb(4, 5, 6)');
    });
  });

  it('shows no buttons with hide-buttons, and the other ways to scroll still work', async () => {
    mockReducedMotion(true);
    const el = await createScroll({ attributes: 'hide-buttons' });
    expect(el.shadowRoot.querySelector('button')).toBeNull();
    expect(scrollerOf(el).tabIndex).toBe(0);
    await act(el, () => el.scrollToNext());
    expect(scrollerOf(el).scrollLeft).toBe(330);
    await act(el, () => el.scrollToPrevious());
    expect(scrollerOf(el).scrollLeft).toBe(0);

    el.dots = true;
    await settle(el);
    expect(buttonOf(el, 'next')).toBeNull();
    expect(el.shadowRoot.querySelector('[part="dots"]')).not.toBeNull();

    el.dots = false;
    el.hideButtons = false;
    await settle(el);
    expect(visibleButtons(el)).toEqual(['next']);
  });

  it('dispatches dile-horizontal-scroll-end when the scroll stops', async () => {
    mockReducedMotion(true);
    const el = await createScroll();
    const middle = await act(el, () => scrollerOf(el).scrollTo(200, 0));
    expect(middle.detail).toEqual({ atStart: false, atEnd: false });
    expect(middle.bubbles && middle.composed).toBe(true);
    const end = await act(el, () => scrollerOf(el).scrollTo(5000, 0));
    expect(end.detail).toEqual({ atStart: false, atEnd: true });
  });

  it('updates the buttons when the elements or their size change', async () => {
    const el = await createScroll({ items: 3 });
    expect(visibleButtons(el)).toEqual([]);

    el.children[0].style.width = '300px';
    await settle(el);
    expect(visibleButtons(el)).toEqual(['next']);

    el.children[0].remove();
    await settle(el);
    expect(visibleButtons(el)).toEqual([]);

    el.append(el.children[0].cloneNode(true), el.children[0].cloneNode(true));
    await settle(el);
    expect(visibleButtons(el)).toEqual(['next']);
  });

  it('shows chevrons, or the icons set by previous-icon and next-icon', async () => {
    const iconOf = (el, name) => buttonOf(el, name).querySelector('dile-icon');
    const glyphOf = (el, name) => iconOf(el, name).shadowRoot.querySelector('dile-iconlib');

    const el = await createScroll();
    expect(glyphOf(el, 'previous').getAttribute('icon')).toBe('lucide.chevron-left');
    expect(glyphOf(el, 'next').getAttribute('icon')).toBe('lucide.chevron-right');

    const custom = await createScroll({ attributes: 'previous-icon="lucide.arrow-left" next-icon="lucide.arrow-right"' });
    expect(glyphOf(custom, 'previous').getAttribute('icon')).toBe('lucide.arrow-left');
    expect(glyphOf(custom, 'next').getAttribute('icon')).toBe('lucide.arrow-right');
    expect(glyphOf(custom, 'next').shadowRoot.querySelector('dile-lucide-icon-arrow-right')).not.toBeNull();

    custom.nextIcon = html`<b>Next</b>`;
    await settle(custom);
    expect(iconOf(custom, 'next').shadowRoot.querySelector('b').textContent).toBe('Next');
  });

  it('keeps working after moving it in the page', async () => {
    const el = await createScroll({ items: 3 });
    document.body.append(el);
    el.style.width = '200px';
    await settle(el);
    expect(visibleButtons(el)).toEqual(['next']);
  });

  it('can be focused, with its accessible name, and hides the buttons from assistive technologies', async () => {
    const el = await createScroll({ attributes: 'accessible-label="Related products"' });
    const scroller = scrollerOf(el);
    expect(scroller.tabIndex).toBe(0);
    expect(scroller.getAttribute('role')).toBe('group');
    expect(scroller.getAttribute('aria-label')).toBe('Related products');
    expect(buttonOf(el, 'next').getAttribute('aria-hidden')).toBe('true');
    expect(buttonOf(el, 'next').tabIndex).toBe(-1);

    const unnamed = await createScroll();
    expect(scrollerOf(unnamed).hasAttribute('role')).toBe(false);
    expect(scrollerOf(unnamed).hasAttribute('aria-label')).toBe(false);
  });
});

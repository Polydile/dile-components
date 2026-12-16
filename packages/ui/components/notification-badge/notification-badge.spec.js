import { afterEach, describe, expect, it } from 'vitest';
import './notification-badge.js';

async function createBadge(attributes = '', wrapperAttributes = '') {
  document.body.innerHTML = `
    <div style="padding: 50px" ${wrapperAttributes}>
      <dile-notification-badge ${attributes}>
        <button style="width: 100px; height: 100px; padding: 0; border: 0">Inbox</button>
      </dile-notification-badge>
    </div>`;
  const el = document.querySelector('dile-notification-badge');
  await el.updateComplete;
  return el;
}

const badgeOf = (el) => el.shadowRoot.querySelector('[part="badge"]');
const countOf = (el) => el.shadowRoot.querySelector('.count')?.textContent;

// Center of the badge, relative to the top left corner of the content.
function centerOf(el) {
  const badge = badgeOf(el).getBoundingClientRect();
  const content = el.querySelector('button').getBoundingClientRect();
  return {
    x: badge.x + badge.width / 2 - content.x,
    y: badge.y + badge.height / 2 - content.y,
  };
}

function expectCenter(el, x, y) {
  const center = centerOf(el);
  expect(Math.abs(center.x - x)).toBeLessThan(0.6);
  expect(Math.abs(center.y - y)).toBeLessThan(0.6);
}

describe('dile-notification-badge', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders the slotted content and takes its size', async () => {
    const el = await createBadge('count="5"');
    const [button] = el.shadowRoot.querySelector('slot').assignedElements();
    expect(button.textContent).toBe('Inbox');
    expect(el.offsetWidth).toBe(100);
    expect(el.offsetHeight).toBe(100);
  });

  it('shows the count and updates it', async () => {
    const el = await createBadge('count="5"');
    expect(countOf(el)).toBe('5');
    el.count = 6;
    await el.updateComplete;
    expect(countOf(el)).toBe('6');
  });

  it('is hidden without a valid count', async () => {
    for (const attributes of ['', 'count="0"', 'count="-1"', 'count="abc"']) {
      expect(badgeOf(await createBadge(attributes)), attributes).toBeNull();
    }
    const el = await createBadge('count="5"');
    el.count = null;
    await el.updateComplete;
    expect(badgeOf(el)).toBeNull();
  });

  it('shows 0 with show-zero, but not a missing count', async () => {
    expect(countOf(await createBadge('count="0" show-zero'))).toBe('0');
    expect(badgeOf(await createBadge('show-zero'))).toBeNull();
  });

  it('limits the number to max', async () => {
    expect(countOf(await createBadge('count="99"'))).toBe('99');
    expect(countOf(await createBadge('count="100"'))).toBe('99+');
    expect(countOf(await createBadge('count="10" max="9"'))).toBe('9+');
    expect(countOf(await createBadge('count="1500" max="0"'))).toBe('1500');
  });

  it('shows a dot without the number, hidden when the count is 0', async () => {
    const el = await createBadge('dot');
    expect(badgeOf(el).offsetWidth).toBe(10);
    expect(badgeOf(el).offsetHeight).toBe(10);
    expect(countOf(await createBadge('dot count="5"'))).toBeUndefined();
    expect(badgeOf(await createBadge('dot count="5"'))).not.toBeNull();
    expect(badgeOf(await createBadge('dot count="0"'))).toBeNull();
  });

  it('is centered on the corner set by position, whatever its width', async () => {
    expectCenter(await createBadge('count="5"'), 100, 0);
    expectCenter(await createBadge('count="500"'), 100, 0);
    expectCenter(await createBadge('count="500" position="top-start"'), 0, 0);
    expectCenter(await createBadge('count="500" position="bottom-end"'), 100, 100);
    expectCenter(await createBadge('count="500" position="bottom-start"'), 0, 100);
  });

  it('follows the text direction', async () => {
    expectCenter(await createBadge('count="500"', 'dir="rtl"'), 0, 0);
    expectCenter(await createBadge('count="500" position="bottom-start"', 'dir="rtl"'), 100, 100);
  });

  it('is centered on the edge of the circle with circular overlap', async () => {
    expectCenter(await createBadge('count="5" overlap="circular"'), 85.4, 14.6);
    expectCenter(await createBadge('count="5" overlap="circular" position="bottom-start"'), 14.6, 85.4);
  });

  it('moves towards the center with the offset custom properties', async () => {
    const style = 'style="--dile-notification-badge-offset-x: 10px; --dile-notification-badge-offset-y: 5px"';
    expectCenter(await createBadge(`count="5" ${style}`), 90, 5);
    expectCenter(await createBadge(`count="5" position="bottom-start" ${style}`), 10, 95);
  });

  it('gives screen readers the label instead of the number', async () => {
    const el = await createBadge('count="5" label="5 unread notifications"');
    expect(el.shadowRoot.querySelector('.label').textContent).toBe('5 unread notifications');
    expect(el.shadowRoot.querySelector('.count').getAttribute('aria-hidden')).toBe('true');

    const unlabelled = await createBadge('count="5"');
    expect(unlabelled.shadowRoot.querySelector('.label')).toBeNull();
    expect(unlabelled.shadowRoot.querySelector('.count').hasAttribute('aria-hidden')).toBe(false);
  });

  it('does not block the pointer on the content', async () => {
    const el = await createBadge('count="5"');
    const { x, y, height } = badgeOf(el).getBoundingClientRect();
    // Bottom left part of the badge, the one over the content.
    expect(document.elementFromPoint(x + 5, y + height - 4)).toBe(el.querySelector('button'));
  });
});

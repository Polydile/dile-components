import { describe, it, expect, afterEach } from 'vitest';
import './message.js';

describe('dile-message', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderMessage(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-message');
    await el.updateComplete;
    return el;
  }

  it('renders closed by default with a close icon', async () => {
    const el = await renderMessage('<dile-message></dile-message>');
    expect(el.opened).toBe(false);
    expect(el.shadowRoot.querySelector('dile-icon.icon')).toBeTruthy();
  });

  it('opens and shows the message text via openMessage()', async () => {
    const el = await renderMessage('<dile-message></dile-message>');
    el.openMessage('Saved successfully');
    await el.updateComplete;

    expect(el.opened).toBe(true);
    expect(el.shadowRoot.querySelector('.content').textContent.trim()).toBe('Saved successfully');
  });

  it('dispatches dile-message-closed-by-user when the close icon is clicked', async () => {
    const el = await renderMessage('<dile-message opened></dile-message>');
    let closed = false;
    el.addEventListener('dile-message-closed-by-user', () => { closed = true; });

    el.shadowRoot.querySelector('dile-icon.icon').click();
    await el.updateComplete;

    expect(closed).toBe(true);
    expect(el.opened).toBe(false);
  });

  it('shows a fixed message in the top layer while it is opened', async () => {
    const el = await renderMessage('<dile-message></dile-message>');
    const box = el.shadowRoot.getElementById('message');
    expect(box.matches(':popover-open')).toBe(false);

    el.openMessage('Hello');
    expect(box.matches(':popover-open')).toBe(true);
    await el.updateComplete;
    expect(getComputedStyle(box).bottom).toBe('0px');

    el.close();
    await expect.poll(() => box.matches(':popover-open'), { timeout: 2000 }).toBe(false);
  });

  it('does not use the top layer with position relative', async () => {
    const el = await renderMessage('<dile-message position="relative"></dile-message>');
    el.openMessage('Hello');
    await el.updateComplete;
    const box = el.shadowRoot.getElementById('message');
    expect(box.hasAttribute('popover')).toBe(false);
    expect(getComputedStyle(box).position).toBe('relative');
  });

  it('sets the bottom and right separation of position right-bottom separately', async () => {
    const el = await renderMessage(
      '<dile-message position="right-bottom" style="--dile-message-right-bottom-separation: 10px; --dile-message-right-bottom-bottom: 80px"></dile-message>'
    );
    const box = el.shadowRoot.getElementById('message');
    expect(getComputedStyle(box).bottom).toBe('80px');
    expect(getComputedStyle(box).right).toBe('10px');
  });
});

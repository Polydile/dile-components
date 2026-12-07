import { describe, it, expect, afterEach } from 'vitest';
import './toast-persistent.js';

describe('dile-toast-persistent', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderToast(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-toast-persistent');
    await el.updateComplete;
    return el;
  }

  it('is shown in the top layer while it is opened', async () => {
    const el = await renderToast('<dile-toast-persistent>Offline</dile-toast-persistent>');
    expect(el.matches(':popover-open')).toBe(false);

    el.open();
    await el.updateComplete;
    expect(el.getAttribute('popover')).toBe('manual');
    expect(el.matches(':popover-open')).toBe(true);
    expect(getComputedStyle(el).position).toBe('fixed');

    el.close();
    await el.updateComplete;
    await expect.poll(() => el.matches(':popover-open'), { timeout: 2000 }).toBe(false);
  });

  it('places the toast on the right side', async () => {
    const el = await renderToast('<dile-toast-persistent right style="--dile-toast-persistent-gap: 20px">Offline</dile-toast-persistent>');
    el.open();
    await el.updateComplete;
    const styles = getComputedStyle(el);
    expect(styles.right).toBe('20px');
    expect(styles.bottom).toBe('20px');
  });

  it('does not use the top layer when inline', async () => {
    const el = await renderToast('<dile-toast-persistent inline>Offline</dile-toast-persistent>');
    el.open();
    await el.updateComplete;
    expect(el.hasAttribute('popover')).toBe(false);
    expect(getComputedStyle(el).position).toBe('relative');
  });
});

describe('dile-toast-persistent event names', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('dispatches dile-toast-persistent-opened / -closed and the deprecated overlay-opened / overlay-closed', async () => {
    document.body.innerHTML = '<dile-toast-persistent></dile-toast-persistent>';
    const el = document.body.querySelector('dile-toast-persistent');
    await el.updateComplete;
    const events = [];
    ['dile-toast-persistent-opened', 'overlay-opened', 'dile-toast-persistent-closed', 'overlay-closed']
      .forEach((name) => el.addEventListener(name, () => events.push(name)));

    const opened = new Promise((resolve) => el.addEventListener('dile-toast-persistent-opened', resolve, { once: true }));
    el.opened = true;
    await opened;
    el.opened = false;
    await el.updateComplete;

    expect(events).toEqual(['dile-toast-persistent-opened', 'overlay-opened', 'dile-toast-persistent-closed', 'overlay-closed']);
  });
});

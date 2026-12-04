import { describe, it, expect, afterEach } from 'vitest';
import './avatar.js';

describe('dile-avatar', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderAvatar(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-avatar');
    await el.updateComplete;
    return el;
  }

  it('renders an image placeholder div when no initial is set', async () => {
    const el = await renderAvatar('<dile-avatar></dile-avatar>');
    expect(el.shadowRoot.querySelector('#img')).toBeTruthy();
  });

  it('renders the first letter of the initial property', async () => {
    const el = await renderAvatar('<dile-avatar initial="Miguel"></dile-avatar>');
    expect(el.shadowRoot.querySelector('.initial').textContent.trim()).toBe('M');
  });

  it('computes the default font size as the size minus 14px', async () => {
    const el = await renderAvatar('<dile-avatar initial="M"></dile-avatar>');
    const div = el.shadowRoot.querySelector('.initial');
    expect(getComputedStyle(div).fontSize).toBe('22px');
  });

  it('subtracts --dile-avatar-font-size-subtract from --dile-avatar-size', async () => {
    const el = await renderAvatar('<dile-avatar initial="M" style="--dile-avatar-size: 50px; --dile-avatar-font-size-subtract: 20px"></dile-avatar>');
    const div = el.shadowRoot.querySelector('.initial');
    expect(getComputedStyle(div).fontSize).toBe('30px');
  });
});

import { describe, it, expect, afterEach } from 'vitest';
import './avatar.js';
import '@dile/iconlib/lucide-icons/user.js';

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

  it('renders the default user icon when there is no image, initial nor icon', async () => {
    const el = await renderAvatar('<dile-avatar></dile-avatar>');
    expect(el.shadowRoot.querySelector('#img').classList.contains('default-icon')).toBe(true);
    expect(el.shadowRoot.querySelector('svg.default-icon')).toBeTruthy();
    expect(el.shadowRoot.querySelector('#img').getBoundingClientRect().width).toBe(36);
  });

  it('renders an img element when src is set', async () => {
    const el = await renderAvatar('<dile-avatar src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" initial="M"></dile-avatar>');
    expect(el.shadowRoot.querySelector('img').getAttribute('src')).toContain('data:image/gif');
    expect(el.shadowRoot.querySelector('.initial')).toBeNull();
  });

  it('falls back to the initial when the image fails to load', async () => {
    const el = await renderAvatar('<dile-avatar src="/this-image-does-not-exist.png" initial="Ana"></dile-avatar>');
    const img = el.shadowRoot.querySelector('img');
    await new Promise((resolve) => img.addEventListener('error', resolve, { once: true }));
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('img')).toBeNull();
    expect(el.shadowRoot.querySelector('.initial').textContent.trim()).toBe('A');
  });

  it('renders the iconlib icon set in the icon property', async () => {
    const el = await renderAvatar('<dile-avatar icon="lucide.user"></dile-avatar>');
    const icon = el.shadowRoot.querySelector('dile-iconlib');
    expect(icon.getAttribute('icon')).toBe('lucide.user');
    expect(el.shadowRoot.querySelector('svg.default-icon')).toBeNull();
  });

  it('prefers the initial over the icon', async () => {
    const el = await renderAvatar('<dile-avatar icon="lucide.user" initial="Z"></dile-avatar>');
    expect(el.shadowRoot.querySelector('dile-iconlib')).toBeNull();
    expect(el.shadowRoot.querySelector('.initial').textContent.trim()).toBe('Z');
  });

  it('colors the icon in white by default and in dark with darkicon', async () => {
    const el = await renderAvatar('<dile-avatar icon="lucide.user"></dile-avatar>');
    const div = el.shadowRoot.querySelector('#img');
    expect(getComputedStyle(div).getPropertyValue('--dile-icon-color').trim()).toBe('#fff');
    el.darkIcon = true;
    await el.updateComplete;
    expect(getComputedStyle(div).getPropertyValue('--dile-icon-color').trim()).toBe('#303030');
  });

  it('uses --dile-avatar-icon-color and --dile-avatar-icon-size for the icon', async () => {
    const el = await renderAvatar('<dile-avatar icon="lucide.user" style="--dile-avatar-icon-color: red; --dile-avatar-icon-size: 20px"></dile-avatar>');
    const div = el.shadowRoot.querySelector('#img');
    expect(getComputedStyle(div).getPropertyValue('--dile-icon-color').trim()).toBe('red');
    expect(getComputedStyle(div).getPropertyValue('--dile-icon-size').trim()).toBe('20px');
  });

  it('sets the accessible name from alt', async () => {
    const el = await renderAvatar('<dile-avatar alt="Ana López" initial="A"></dile-avatar>');
    expect(el.shadowRoot.querySelector('#img').getAttribute('aria-label')).toBe('Ana López');
    const noAlt = await renderAvatar('<dile-avatar></dile-avatar>');
    expect(noAlt.shadowRoot.querySelector('#img').hasAttribute('aria-label')).toBe(false);
  });

  it('applies --dile-avatar-border-radius', async () => {
    const el = await renderAvatar('<dile-avatar style="--dile-avatar-border-radius: 4px"></dile-avatar>');
    expect(getComputedStyle(el.shadowRoot.querySelector('#img')).borderTopLeftRadius).toBe('4px');
  });
});

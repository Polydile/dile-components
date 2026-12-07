import { describe, it, expect, afterEach, vi } from 'vitest';
import '../dile-iconlib.js';
import '../dile-lucide-icon.js';
import '../dile-material-icon.js';
import '../lucide-icons/house.js';
import '../material-icons/home.js';

describe('family icon wrappers (DileIconWrapperBase)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('dile-lucide-icon re-renders when the icon property is set', () => {
    document.body.innerHTML = '<dile-lucide-icon></dile-lucide-icon>';
    const el = document.body.querySelector('dile-lucide-icon');
    expect(el.shadowRoot.querySelector('dile-lucide-icon-dot')).toBeTruthy();
    el.icon = 'house';
    expect(el.icon).toBe('house');
    expect(el.shadowRoot.querySelector('dile-lucide-icon-house')).toBeTruthy();
    expect(el.shadowRoot.querySelector('dile-lucide-icon-dot')).toBeNull();
  });

  it('dile-material-icon re-renders when the icon attribute changes', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    document.body.innerHTML = '<dile-material-icon icon="house-not-material"></dile-material-icon>';
    const el = document.body.querySelector('dile-material-icon');
    el.setAttribute('icon', 'home');
    expect(el.shadowRoot.querySelector('dile-material-icon-home')).toBeTruthy();
  });

  it('keeps rounded when the icon changes', () => {
    document.body.innerHTML = '<dile-lucide-icon rounded icon="dot"></dile-lucide-icon>';
    const el = document.body.querySelector('dile-lucide-icon');
    el.icon = 'house';
    expect(el.shadowRoot.querySelector('dile-lucide-icon-house').hasAttribute('rounded')).toBe(true);
  });

  it('reserves --dile-icon-size for an icon element that is not defined yet', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    document.body.innerHTML = `
      <dile-iconlib icon="lucide.reserved-size-for-test" style="--dile-icon-size: 40px"></dile-iconlib>
      <dile-lucide-icon icon="reserved-size-for-test-2"></dile-lucide-icon>`;
    const custom = document.body.querySelector('dile-iconlib').shadowRoot.firstElementChild;
    expect(custom.matches(':defined')).toBe(false);
    const box = custom.getBoundingClientRect();
    expect(box.width).toBe(40);
    expect(box.height).toBe(40);

    const byDefault = document.body.querySelector('dile-lucide-icon').shadowRoot.firstElementChild.getBoundingClientRect();
    expect(byDefault.width).toBe(24);
    expect(byDefault.height).toBe(24);
  });

  it('shows the icon when its element is defined later, with the size of a defined icon', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    document.body.innerHTML = '<dile-iconlib icon="lucide.defined-later-for-test" style="--dile-icon-size: 32px"></dile-iconlib>';
    const custom = document.body.querySelector('dile-iconlib').shadowRoot.firstElementChild;
    const House = customElements.get('dile-lucide-icon-house');
    customElements.define('dile-lucide-icon-defined-later-for-test', class extends House {});
    expect(custom.matches(':defined')).toBe(true);
    expect(custom.shadowRoot.querySelector('svg')).toBeTruthy();
    const box = custom.getBoundingClientRect();
    expect(box.width).toBe(32);
    expect(box.height).toBe(32);
  });
});

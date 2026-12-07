import { describe, it, expect, afterEach, vi } from 'vitest';
import '../dile-iconlib.js';
import '../lucide-icons/house.js';

const nextTask = () => new Promise((resolve) => setTimeout(resolve, 10));

describe('dile-iconlib', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('renders the icon element of the family.name in the icon attribute', () => {
    document.body.innerHTML = '<dile-iconlib icon="lucide.house"></dile-iconlib>';
    const el = document.body.querySelector('dile-iconlib');
    expect(el.shadowRoot.querySelector('dile-lucide-icon-house')).toBeTruthy();
  });

  it('re-renders when the icon property is set', () => {
    document.body.innerHTML = '<dile-iconlib icon="lucide.dot"></dile-iconlib>';
    const el = document.body.querySelector('dile-iconlib');
    el.icon = 'lucide.house';
    expect(el.shadowRoot.querySelector('dile-lucide-icon-house')).toBeTruthy();
  });

  it('keeps a value set on the element before it was upgraded', () => {
    const el = document.createElement('dile-iconlib-pending');
    el.icon = 'lucide.house';
    document.body.append(el);
    customElements.define('dile-iconlib-pending', class extends customElements.get('dile-iconlib') {});
    expect(el.icon).toBe('lucide.house');
    expect(el.shadowRoot.querySelector('dile-lucide-icon-house')).toBeTruthy();
  });

  it('warns once, naming the module, when the icon is not imported', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    document.body.innerHTML = '<dile-iconlib icon="lucide.missing-for-test"></dile-iconlib><dile-iconlib icon="lucide.missing-for-test"></dile-iconlib>';
    await nextTask();
    const calls = warn.mock.calls.filter(([message]) => message.includes('missing-for-test'));
    expect(calls.length).toBe(1);
    expect(calls[0][0]).toContain('@dile/iconlib/lucide-icons/missing-for-test.js');
  });

  it('does not warn when the icon is defined later in the same task', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    document.body.innerHTML = '<dile-iconlib icon="lucide.late-for-test"></dile-iconlib>';
    customElements.define('dile-lucide-icon-late-for-test', class extends HTMLElement {});
    await nextTask();
    expect(warn.mock.calls.some(([message]) => message.includes('late-for-test'))).toBe(false);
  });
});

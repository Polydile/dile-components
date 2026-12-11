import { describe, it, expect, afterEach, vi } from 'vitest';
import './dile-iconlib.js';
import './src/DileIconBadge.js';
import './lucide-icons/house.js';
import { setIconLoader } from './icon-loader.js';
import { createUrlIconLoader } from './url-icon-loader.js';

const nextTask = () => new Promise((resolve) => setTimeout(resolve, 20));

function defineIcon(family, name) {
  customElements.define(`dile-${family}-icon-${name}`, class extends customElements.get('dile-lucide-icon-house') {});
}

describe('icon loader', () => {
  afterEach(() => {
    setIconLoader(null);
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  const rendered = (selector = 'dile-iconlib') => document.querySelector(selector).shadowRoot.querySelector('[class*="flex"], .badge-icon');

  it('loads once the icons whose module is not imported, without warnings', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const loader = vi.fn(async (family, name) => defineIcon(family, name));
    setIconLoader(loader);
    document.body.innerHTML = '<dile-iconlib icon="lucide.loader-a"></dile-iconlib><dile-iconlib icon="lucide.loader-a"></dile-iconlib>';
    await nextTask();

    expect(loader.mock.calls).toEqual([['lucide', 'loader-a']]);
    expect(rendered().shadowRoot.querySelector('svg')).toBeTruthy();
    expect(warn).not.toHaveBeenCalled();
  });

  it('does not load the icons already imported, nor those defined in the same task', async () => {
    const loader = vi.fn();
    setIconLoader(loader);
    document.body.innerHTML = '<dile-iconlib icon="lucide.house"></dile-iconlib><dile-iconlib icon="lucide.loader-same-task"></dile-iconlib>';
    defineIcon('lucide', 'loader-same-task');
    await nextTask();
    expect(loader).not.toHaveBeenCalled();
  });

  it('loads the icons rendered before the loader was registered', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    document.body.innerHTML = '<dile-iconlib icon="tabler.loader-late"></dile-iconlib>';
    await nextTask();
    setIconLoader(async (family, name) => {
      if (name === 'loader-late') defineIcon(family, name);
    });
    await nextTask();
    expect(rendered().matches(':defined')).toBe(true);
  });

  it('warns once when the loader fails, and tries again the next time the icon is rendered', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = new Error('offline');
    const loader = vi.fn().mockRejectedValue(error);
    setIconLoader(loader);
    const markup = '<dile-iconlib icon="lucide.loader-fails"></dile-iconlib>';
    document.body.innerHTML = markup;
    await nextTask();
    expect(warn.mock.calls).toEqual([[expect.stringContaining('@dile/iconlib/lucide-icons/loader-fails.js'), error]]);

    loader.mockImplementation(async (family, name) => defineIcon(family, name));
    document.body.innerHTML = markup;
    await nextTask();
    expect(rendered().matches(':defined')).toBe(true);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('loads the icon of dile-icon-badge', async () => {
    const loader = vi.fn(async (family, name) => defineIcon(family, name));
    setIconLoader(loader);
    document.body.innerHTML = '<dile-icon-badge icon="material.loader-badge">New</dile-icon-badge>';
    await nextTask();
    expect(loader.mock.calls).toEqual([['material', 'loader-badge']]);
    expect(rendered('dile-icon-badge').matches(':defined')).toBe(true);
  });

  it('createUrlIconLoader imports the module of the icon from the base URL', async () => {
    expect(customElements.get('dile-phosphor-icon-acorn')).toBeUndefined();
    setIconLoader(createUrlIconLoader(new URL('.', import.meta.url)));
    document.body.innerHTML = '<dile-iconlib icon="phosphor.acorn"></dile-iconlib>';
    await customElements.whenDefined('dile-phosphor-icon-acorn');
    expect(rendered().shadowRoot.querySelector('svg')).toBeTruthy();
  });
});

import { describe, it, expect, afterEach } from 'vitest';
import { showInTopLayer, hideFromTopLayer, raiseTopLayerPopovers, supportsPopover } from './top-layer.js';

describe('top-layer helpers', () => {
  afterEach(() => {
    document.querySelectorAll('[popover]').forEach((el) => hideFromTopLayer(el));
    document.body.innerHTML = '';
  });

  function addBox(id) {
    const el = document.createElement('div');
    el.id = id;
    el.textContent = id;
    document.body.appendChild(el);
    return el;
  }

  it('detects the Popover API', () => {
    expect(supportsPopover()).toBe(true);
  });

  it('shows an element as a manual popover and hides it', () => {
    const el = addBox('box');
    showInTopLayer(el);
    expect(el.getAttribute('popover')).toBe('manual');
    expect(el.matches(':popover-open')).toBe(true);

    hideFromTopLayer(el);
    expect(el.matches(':popover-open')).toBe(false);
  });

  it('does nothing with an element that is not connected', () => {
    const el = document.createElement('div');
    showInTopLayer(el);
    expect(el.hasAttribute('popover')).toBe(false);
  });

  it('shows again the opened popovers when raising them', () => {
    const first = addBox('first');
    const second = addBox('second');
    showInTopLayer(first);
    showInTopLayer(second);
    hideFromTopLayer(second);

    const toggles = [];
    first.addEventListener('beforetoggle', (e) => toggles.push(`first:${e.newState}`));
    second.addEventListener('beforetoggle', (e) => toggles.push(`second:${e.newState}`));
    raiseTopLayerPopovers();

    expect(toggles).toEqual(['first:closed', 'first:open']);
    expect(first.matches(':popover-open')).toBe(true);
  });
});

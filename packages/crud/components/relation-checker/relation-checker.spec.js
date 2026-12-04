import { describe, it, expect, afterEach } from 'vitest';
import './relation-checker.js';
import './relation-checker-item.js';

describe('dile-relation-checker styles', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderChecker(style = '') {
    const el = document.createElement('dile-relation-checker');
    el.label = 'Tags';
    // No endpoints: the component must not reach the network in these tests.
    el.refresh = () => {};
    el.setAttribute('style', style);
    document.body.appendChild(el);
    await el.updateComplete;
    return el;
  }

  const title = (el) => getComputedStyle(el.shadowRoot.querySelector('h2'));

  it('uses the default title styles', async () => {
    const el = await renderChecker();
    expect(title(el).color).toBe('rgb(48, 48, 48)');
    expect(title(el).fontSize).toBe('20px');
  });

  it('reads the --dile-relation-checker-* custom properties', async () => {
    const el = await renderChecker('--dile-relation-checker-title-color: rgb(255, 0, 0); --dile-relation-checker-title-font-size: 30px');
    expect(title(el).color).toBe('rgb(255, 0, 0)');
    expect(title(el).fontSize).toBe('30px');
  });

  it('still reads the old --relation-checker-* names as fallbacks', async () => {
    const el = await renderChecker('--relation-checker-title-color: rgb(0, 0, 255); --relation-checker-title-font-weight: 300');
    expect(title(el).color).toBe('rgb(0, 0, 255)');
    expect(title(el).fontWeight).toBe('300');
  });

  it('prefers the new name over the old one', async () => {
    const el = await renderChecker('--dile-relation-checker-title-color: rgb(255, 0, 0); --relation-checker-title-color: rgb(0, 0, 255)');
    expect(title(el).color).toBe('rgb(255, 0, 0)');
  });

  it('passes the checkbox size to the items, with the old name as fallback', async () => {
    const item = document.createElement('dile-relation-checker-item');
    item.item = { id: 1, label: 'One', checked: false };
    item.style.setProperty('--relation-checker-checkbox-size', '40px');
    document.body.appendChild(item);
    await item.updateComplete;
    expect(getComputedStyle(item).getPropertyValue('--dile-checkbox-size').trim()).toBe('40px');
    item.style.setProperty('--dile-relation-checker-checkbox-size', '30px');
    expect(getComputedStyle(item).getPropertyValue('--dile-checkbox-size').trim()).toBe('30px');
  });
});

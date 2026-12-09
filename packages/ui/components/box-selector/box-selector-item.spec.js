import { describe, it, expect, afterEach } from 'vitest';
import './box-selector-item.js';

describe('dile-box-selector-item', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderItem(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-box-selector-item');
    await el.updateComplete;
    return el;
  }

  it('renders the label property', async () => {
    const el = await renderItem('<dile-box-selector-item label="Option A"></dile-box-selector-item>');
    expect(el.shadowRoot.textContent.trim()).toBe('Option A');
  });

  it('reflects selected attribute when clicked', async () => {
    const el = await renderItem('<dile-box-selector-item label="Option A"></dile-box-selector-item>');
    el.select();
    await el.updateComplete;
    expect(el.selected).toBe(false);
  });

  it('keeps a 1px solid border when the theme sets --dile-primary-dark-color', async () => {
    const el = await renderItem('<dile-box-selector-item label="Option A" style="--dile-primary-dark-color: rgb(26, 76, 122)"></dile-box-selector-item>');
    const style = getComputedStyle(el);
    expect(style.borderTopStyle).toBe('solid');
    expect(style.borderTopWidth).toBe('1px');
    expect(style.borderTopColor).toBe('rgb(26, 76, 122)');
  });

  it('uses --dile-box-selector-item-border as the whole border', async () => {
    const el = await renderItem('<dile-box-selector-item label="Option A" style="--dile-primary-dark-color: rgb(26, 76, 122); --dile-box-selector-item-border: 4px dashed rgb(255, 0, 0)"></dile-box-selector-item>');
    const style = getComputedStyle(el);
    expect(style.borderTopStyle).toBe('dashed');
    expect(style.borderTopWidth).toBe('4px');
    expect(style.borderTopColor).toBe('rgb(255, 0, 0)');
  });

  it('uses --dile-box-selector-item-border-width with the theme color', async () => {
    const el = await renderItem('<dile-box-selector-item label="Option A" style="--dile-primary-dark-color: rgb(26, 76, 122); --dile-box-selector-item-border-width: 3px"></dile-box-selector-item>');
    const style = getComputedStyle(el);
    expect(style.borderTopStyle).toBe('solid');
    expect(style.borderTopWidth).toBe('3px');
    expect(style.borderTopColor).toBe('rgb(26, 76, 122)');
  });
});

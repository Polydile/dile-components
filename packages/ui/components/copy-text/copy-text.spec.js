import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import './copy-text.js';

describe('dile-copy-text', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderCopyText(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-copy-text');
    await el.updateComplete;
    return el;
  }

  it('renders the slotted content inside a button', async () => {
    const el = await renderCopyText('<dile-copy-text content="hello">Copy me</dile-copy-text>');
    const button = el.shadowRoot.querySelector('button');
    expect(button).toBeTruthy();
    expect(el.textContent.trim()).toBe('Copy me');
  });

  it('dispatches dile-text-copied with the content on copy()', async () => {
    const el = await renderCopyText('<dile-copy-text content="hello">Copy me</dile-copy-text>');
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });

    let detail = null;
    el.addEventListener('dile-text-copied', (e) => { detail = e.detail; });

    await el.copy();

    expect(writeText).toHaveBeenCalledWith('hello');
    expect(detail).toEqual({ text: 'hello' });

    vi.unstubAllGlobals();
  });
});

describe('dile-copy-text keyboard', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
  });

  it('copies once with Enter and once with Space', async () => {
    document.body.innerHTML = '<dile-copy-text content="hello">Copy me</dile-copy-text>';
    const el = document.body.querySelector('dile-copy-text');
    await el.updateComplete;
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });

    el.shadowRoot.querySelector('button').focus();
    await userEvent.keyboard('{Enter}');
    expect(writeText).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    expect(writeText).toHaveBeenCalledTimes(2);
  });
});

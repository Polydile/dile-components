import { describe, it, expect, afterEach, vi } from 'vitest';
import './web-visor.js';

describe('dile-web-visor', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderWebVisor(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-web-visor');
    await el.updateComplete;
    return el;
  }

  // First test of the file: the warning is only logged for the first instance of the page.
  it('warns once that it is deprecated', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await renderWebVisor('<dile-web-visor url="https://example.com"></dile-web-visor>');
    await renderWebVisor('<dile-web-visor url="https://example.com"></dile-web-visor>');

    expect(warn.mock.calls.filter(([message]) => String(message).includes('dile-web-visor is deprecated'))).toHaveLength(1);
    warn.mockRestore();
  });

  it('renders an iframe pointing at the url', async () => {
    const el = await renderWebVisor('<dile-web-visor url="https://example.com" title="Example"></dile-web-visor>');
    const iframe = el.shadowRoot.querySelector('iframe');

    expect(iframe).toBeTruthy();
    expect(iframe.getAttribute('src')).toBe('https://example.com');
  });

  it('increases zoom when zoom in is clicked', async () => {
    const el = await renderWebVisor('<dile-web-visor url="https://example.com"></dile-web-visor>');
    const zoomInButton = el.shadowRoot.querySelectorAll('.controls dile-button')[1];
    zoomInButton.click();
    await el.updateComplete;

    expect(el._zoom).toBeCloseTo(1.1);
  });

  it('colors the toolbar icons with --dile-web-visor-icon-color', async () => {
    const el = await renderWebVisor('<dile-web-visor url="https://example.com" style="--dile-web-visor-icon-color: rgb(255, 0, 0)"></dile-web-visor>');
    const icon = el.shadowRoot.querySelector('.zoom');

    expect(getComputedStyle(icon).getPropertyValue('--dile-icon-color').trim()).toBe('rgb(255, 0, 0)');
  });
});

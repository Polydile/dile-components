import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './network.js';

describe('dile-network', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderNetwork(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-network');
    await el.updateComplete;
    return el;
  }

  it('reflects the current navigator.onLine status', async () => {
    const el = await renderNetwork('<dile-network></dile-network>');
    expect(el.onLine).toBe(window.navigator.onLine);
  });

  it('does not render the offline toast when online and showOffLineStatus is unset', async () => {
    const el = await renderNetwork('<dile-network></dile-network>');
    expect(el.shadowRoot.querySelector('#eltoast')).toBeNull();
  });

  it('renders the offline toast when forced offline with showOffLineStatus', async () => {
    const el = await renderNetwork('<dile-network showOffLineStatus></dile-network>');
    el.onLine = false;
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('#eltoast')).toBeTruthy();
  });

  it('uses iconlib icons for the warning and the close button', async () => {
    const el = await renderNetwork('<dile-network showOffLineStatus showCloseIcon></dile-network>');
    el.onLine = false;
    await el.updateComplete;

    const icons = [...el.shadowRoot.querySelectorAll('dile-icon')].map(icon => icon.icon);
    expect(icons).toEqual(['material.warning', 'material.highlight-off']);
    expect(customElements.get('dile-material-icon-warning')).toBeTruthy();
    expect(customElements.get('dile-material-icon-highlight-off')).toBeTruthy();
  });
});

describe('dile-network close button', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('has a translated name and closes the message with the keyboard', async () => {
    document.body.innerHTML = '<dile-network lang="es" showOffLineStatus showCloseIcon></dile-network>';
    const el = document.body.querySelector('dile-network');
    el.onLine = false;
    await el.updateComplete;
    const button = el.shadowRoot.querySelector('button.closeicon');
    expect(button.getAttribute('aria-label')).toBe('Cerrar');
    const toast = el.shadowRoot.querySelector('#eltoast');
    await expect.poll(() => toast.opened).toBe(true);

    button.focus();
    await userEvent.keyboard('{Enter}');

    expect(toast.opened).toBe(false);
  });
});

import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './modal-help.js';

describe('dile-modal-help', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderModalHelp(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-modal-help');
    await el.updateComplete;
    return el;
  }

  it('renders a trigger button with the default label and a closed inner modal', async () => {
    const el = await renderModalHelp('<dile-modal-help>Help content</dile-modal-help>');
    const button = el.shadowRoot.querySelector('dile-button');
    expect(button).toBeTruthy();
    expect(button.textContent.trim()).toBe('Help');
    expect(el.elmodal.opened).toBe(false);
  });

  it('opens the inner modal on open()', async () => {
    const el = await renderModalHelp('<dile-modal-help heading="Info">Help content</dile-modal-help>');
    el.open();
    await el.elmodal.updateComplete;

    expect(el.elmodal.opened).toBe(true);
    expect(el.shadowRoot.querySelector('h1').textContent.trim()).toBe('Info');
  });

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    document.body.innerHTML = '<dile-modal-help heading="My heading"></dile-modal-help>';
    const el = document.body.querySelector('dile-modal-help');
    await el.updateComplete;
    expect(el.heading).toBe('My heading');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.textContent).toContain('My heading');
    document.body.innerHTML = '';
  });
});

describe('dile-modal-help default icon', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('defaults to "material.help", passes it to the inner dile-button and its icon element is defined', async () => {
    document.body.innerHTML = '<dile-modal-help></dile-modal-help>';
    const el = document.body.querySelector('dile-modal-help');
    await el.updateComplete;
    expect(el.icon).toBe('material.help');

    const iconlib = await buttonIconlibOf(el);
    expect(iconlib.getAttribute('icon')).toBe('material.help');
    expect(iconlib.shadowRoot.querySelector('dile-material-icon-help')).toBeTruthy();
    expect(customElements.get('dile-material-icon-help')).toBeTruthy();
  });

  it('accepts another family.name string from the attribute', async () => {
    document.body.innerHTML = '<dile-modal-help icon="material.close"></dile-modal-help>';
    const el = document.body.querySelector('dile-modal-help');
    await el.updateComplete;
    const iconlib = await buttonIconlibOf(el);
    expect(iconlib.getAttribute('icon')).toBe('material.close');
  });
});

async function buttonIconlibOf(el) {
  const button = el.shadowRoot.querySelector('dile-button');
  await button.updateComplete;
  return button.shadowRoot.querySelector('dile-iconlib');
}

describe('dile-modal-help onlyicon', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders the default icon in a rounded dile-icon', async () => {
    document.body.innerHTML = '<dile-modal-help onlyicon></dile-modal-help>';
    const el = document.body.querySelector('dile-modal-help');
    await el.updateComplete;
    const dileIcon = el.shadowRoot.querySelector('dile-icon[rounded]');
    expect(dileIcon.icon).toBe('material.help');
  });
});

describe('dile-modal-help onlyicon button', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is named by label and opens the help with the keyboard', async () => {
    document.body.innerHTML = '<dile-modal-help onlyicon label="About prices">Help</dile-modal-help>';
    const el = document.body.querySelector('dile-modal-help');
    await el.updateComplete;
    const button = el.shadowRoot.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('About prices');

    button.focus();
    await userEvent.keyboard('{Enter}');

    expect(el.elmodal.opened).toBe(true);
  });
});

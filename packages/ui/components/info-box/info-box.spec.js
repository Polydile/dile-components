import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './info-box.js';
import { doneIcon } from '@dile/icons/index.js';
import '@dile/iconlib/material-icons/done.js';

describe('dile-info-box', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderInfoBox(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-info-box');
    await el.updateComplete;
    return el;
  }

  it('renders the slotted content and a default info icon', async () => {
    const el = await renderInfoBox('<dile-info-box>Some info</dile-info-box>');
    expect(el.textContent.trim()).toBe('Some info');
    expect(el.shadowRoot.querySelector('.info dile-iconlib').icon).toBe('material.info');

    el.isError = true;
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.info dile-iconlib').icon).toBe('material.warning');
  });

  it('renders the title when set', async () => {
    const el = await renderInfoBox('<dile-info-box heading="Heads up">Some info</dile-info-box>');
    const title = el.shadowRoot.querySelector('.title');
    expect(title).toBeTruthy();
    expect(title.textContent.trim()).toBe('Heads up');
  });

  it('shows the close button only when showCloseButton is set', async () => {
    const el = await renderInfoBox('<dile-info-box>Some info</dile-info-box>');
    expect(el.shadowRoot.querySelector('.close')).toBeNull();

    el.showCloseButton = true;
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('.close button')).toBeTruthy();
  });

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    document.body.innerHTML = '<dile-info-box heading="My heading"></dile-info-box>';
    const el = document.body.querySelector('dile-info-box');
    await el.updateComplete;
    expect(el.heading).toBe('My heading');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.textContent).toContain('My heading');
    document.body.innerHTML = '';
  });
});

describe('dile-info-box icon kinds', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a family.name string with dile-iconlib instead of the info icon', async () => {
    document.body.innerHTML = '<dile-info-box icon="material.done">Saved</dile-info-box>';
    const el = document.body.querySelector('dile-info-box');
    await el.updateComplete;
    const iconlib = el.shadowRoot.querySelector('.info dile-iconlib');
    expect(iconlib.getAttribute('icon')).toBe('material.done');
    expect(iconlib.shadowRoot.querySelector('dile-material-icon-done')).toBeTruthy();
    expect(el.shadowRoot.querySelector('.info > svg')).toBeNull();
  });

  it('renders a template icon as it is', async () => {
    document.body.innerHTML = '<dile-info-box>Saved</dile-info-box>';
    const el = document.body.querySelector('dile-info-box');
    el.icon = doneIcon;
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.info dile-iconlib')).toBeNull();
    expect(el.shadowRoot.querySelector('.info svg')).toBeTruthy();
  });
});

describe('dile-info-box close button', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('has a translated name', async () => {
    document.body.innerHTML = '<dile-info-box showCloseButton>Info</dile-info-box><dile-info-box showCloseButton lang="es">Info</dile-info-box>';
    const [el, spanish] = document.body.querySelectorAll('dile-info-box');
    await spanish.updateComplete;
    expect(el.shadowRoot.querySelector('.close button').getAttribute('aria-label')).toBe('Close');
    expect(spanish.shadowRoot.querySelector('.close button').getAttribute('aria-label')).toBe('Cerrar');
  });

  it('cannot get the focus once the box is closed', async () => {
    document.body.innerHTML = '<dile-info-box showCloseButton>Info</dile-info-box>';
    const el = document.body.querySelector('dile-info-box');
    await el.updateComplete;
    const button = el.shadowRoot.querySelector('.close button');
    button.focus();
    await userEvent.keyboard('{Enter}');

    button.focus();
    expect(el.shadowRoot.activeElement).toBeNull();
  });
});

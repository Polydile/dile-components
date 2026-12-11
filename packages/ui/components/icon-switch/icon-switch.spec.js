import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import { closeIcon } from '@dile/icons/index.js';
import './icon-switch.js';
import '@dile/iconlib/material-icons/done.js';

describe('dile-icon-switch', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderIconSwitch(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-icon-switch');
    el.icon = closeIcon;
    await el.updateComplete;
    return el;
  }

  it('starts inactive by default', async () => {
    const el = await renderIconSwitch('<dile-icon-switch name="one"></dile-icon-switch>');
    expect(el.active).toBeFalsy();
    expect(el.shadowRoot.querySelector('dile-icon')).toBeTruthy();
  });

  it('toggles active and dispatches dile-icon-switch-changed on click', async () => {
    const el = await renderIconSwitch('<dile-icon-switch name="one"></dile-icon-switch>');
    let detail = null;
    el.addEventListener('dile-icon-switch-changed', (e) => { detail = e.detail; });

    el.shadowRoot.querySelector('dile-icon').click();
    await el.updateComplete;

    expect(el.active).toBe(true);
    expect(detail).toEqual({ active: true, name: 'one' });
  });
});

describe('dile-icon-switch icon kinds', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a family.name string from the attribute with dile-iconlib', async () => {
    document.body.innerHTML = '<dile-icon-switch icon="material.done"></dile-icon-switch>';
    const el = document.body.querySelector('dile-icon-switch');
    await el.updateComplete;
    const dileIcon = el.shadowRoot.querySelector('dile-icon');
    await dileIcon.updateComplete;
    const iconlib = dileIcon.shadowRoot.querySelector('dile-iconlib');
    expect(iconlib.getAttribute('icon')).toBe('material.done');
    expect(iconlib.shadowRoot.querySelector('dile-material-icon-done')).toBeTruthy();
  });

  it('renders a template icon set as a property', async () => {
    document.body.innerHTML = '<dile-icon-switch></dile-icon-switch>';
    const el = document.body.querySelector('dile-icon-switch');
    el.icon = closeIcon;
    await el.updateComplete;
    const dileIcon = el.shadowRoot.querySelector('dile-icon');
    await dileIcon.updateComplete;
    expect(dileIcon.shadowRoot.querySelector('svg')).toBeTruthy();
    expect(dileIcon.shadowRoot.querySelector('dile-iconlib')).toBeNull();
  });
});

describe('dile-icon-switch accessibility', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is a named toggle button that works with the keyboard', async () => {
    document.body.innerHTML = '<dile-icon-switch name="fav" accessibleLabel="Favorite"></dile-icon-switch>';
    const el = document.body.querySelector('dile-icon-switch');
    await el.updateComplete;
    const button = el.shadowRoot.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Favorite');
    expect(button.getAttribute('aria-pressed')).toBe('false');

    button.focus();
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;
    expect(el.active).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');

    await userEvent.keyboard(' ');
    expect(el.active).toBe(false);
  });

  it('is named by name without accessibleLabel', async () => {
    document.body.innerHTML = '<dile-icon-switch name="fav"></dile-icon-switch><dile-icon-switch></dile-icon-switch>';
    const [named, unnamed] = document.body.querySelectorAll('dile-icon-switch');
    await unnamed.updateComplete;
    expect(named.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('fav');
    expect(unnamed.shadowRoot.querySelector('button').hasAttribute('aria-label')).toBe(false);
  });
});

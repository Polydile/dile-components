import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../components/crud/crud.js';
import { CrudConfigBuilder } from '../lib/CrudConfigBuilder.js';
import { defaultConfig } from '../lib/defaultConfig.js';
import { panelPreset } from './panel.js';
import './panel.css';

describe('panel preset', () => {
  beforeEach(() => {
    window.axiosInstance = { get: vi.fn(() => new Promise(() => {})) };
  });

  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  async function renderCrud(style = '') {
    document.body.innerHTML = `<div class="dile-crud-panel" style="${style}"><dile-chip>Other</dile-chip></div>`;
    const el = document.createElement('dile-crud');
    el.config = new CrudConfigBuilder('/api/items', panelPreset, {
      customization: { disableKeywordSearch: false, disablePagination: false },
    }).getConfig();
    el.keyword = 'abc';
    document.body.firstChild.append(el);
    let chip;
    await vi.waitFor(() => {
      chip = el.shadowRoot.querySelector('.toolbar-summary dile-crud-filters-list')
        ?.shadowRoot.querySelector('dile-crud-filters-list-item')?.shadowRoot.querySelector('dile-chip');
      expect(chip?.shadowRoot.querySelector('div')).toBeTruthy();
    });
    return { el, chip };
  }
  const background = (chip) => getComputedStyle(chip.shadowRoot.querySelector('div')).backgroundColor;

  it('only has options of the default config, and none about what the CRUD can do', () => {
    expect(Object.keys(panelPreset)).toEqual(['customization', 'icons']);
    for (const name of Object.keys(panelPreset.customization)) {
      expect(defaultConfig.customization).toHaveProperty(name);
      expect(name).not.toMatch(/^(disable|hide)/);
    }
  });

  it('registers its icons', () => {
    for (const icon of Object.values(panelPreset.icons)) {
      const [family, name] = icon.split('.');
      expect(customElements.get(`dile-${family}-icon-${name}`), icon).toBeTruthy();
    }
  });

  it('takes the colors from the theme and does not change the chips outside the CRUD', async () => {
    const { chip } = await renderCrud('--dile-primary-light-color: rgb(1, 2, 3)');
    expect(background(chip)).toBe('rgb(1, 2, 3)');
    expect(background(document.querySelector('dile-chip'))).toBe('rgb(229, 229, 229)');
  });

  it('gives the toolbar buttons the accent color of the theme, or the one of the application', async () => {
    const color = (el) => {
      const button = el.shadowRoot.querySelector('dile-crud-page-size').shadowRoot
        .querySelector('dile-crud-list-options').shadowRoot.querySelector('dile-button');
      return getComputedStyle(button.shadowRoot.querySelector('button')).backgroundColor;
    };
    const themed = await renderCrud('--dile-primary-light-color: rgb(1, 2, 3); --dile-button-background-color: rgb(9, 9, 9)');
    expect(color(themed.el)).toBe('rgb(1, 2, 3)');
    const custom = await renderCrud('--dile-crud-panel-button-color: rgb(7, 8, 9)');
    expect(color(custom.el)).toBe('rgb(7, 8, 9)');
  });

  it('is replaced by the rules of the application for the same element', async () => {
    const { el, chip } = await renderCrud('--dile-crud-panel-accent-color: rgb(4, 5, 6); --dile-crud-toolbar-panel-padding: 3px');
    expect(background(chip)).toBe('rgb(4, 5, 6)');
    expect(getComputedStyle(el.shadowRoot.querySelector('.toolbar-panel')).paddingTop).toBe('3px');
  });

  it('loses the cards with the flat property, and a rule for the component still wins', async () => {
    const { el } = await renderCrud();
    const panel = getComputedStyle(el.shadowRoot.querySelector('.toolbar-panel'));
    const list = () => getComputedStyle(el.listElement).getPropertyValue('--dile-crud-list-border');
    expect(panel.borderTopWidth).toBe('1px');
    expect(list()).toContain('1px solid');

    el.flat = true;
    await el.updateComplete;
    expect(panel.borderTopStyle).toBe('none');
    expect(panel.paddingLeft).toBe('0px');
    expect(panel.boxShadow).toBe('none');
    expect(panel.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(list()).toBe('none');

    el.style.setProperty('--dile-crud-toolbar-panel-padding', '5px');
    expect(panel.paddingLeft).toBe('5px');
  });

  it('gives the icons the color of the text of their buttons, also on hover, with other colors in the application', async () => {
    const { el } = await renderCrud('--dile-button-icon-color: rgb(9, 9, 9); --dile-button-icon-hover-color: rgb(9, 9, 9)');
    const pageSize = el.shadowRoot.querySelector('dile-crud-page-size').shadowRoot.querySelector('dile-crud-list-options');
    const buttons = [
      el.shadowRoot.querySelector('.insertButtonContainer dile-button'),
      pageSize.shadowRoot.querySelector('dile-button'),
    ];
    for (const button of buttons) {
      const value = (name) => getComputedStyle(button).getPropertyValue(name);
      expect(value('--dile-button-icon-color')).not.toBe('rgb(9, 9, 9)');
      expect(value('--dile-button-icon-hover-color')).toBe(value('--dile-button-hover-text-color'));
    }
  });

  it('does not mix uppercase buttons with the ones of the toolbar', async () => {
    const { el } = await renderCrud('--dile-button-text-transform: uppercase');
    const button = el.shadowRoot.querySelector('.insertButtonContainer dile-button');
    expect(getComputedStyle(button.shadowRoot.querySelector('button')).textTransform).toBe('none');
  });
});

import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { LitElement, html } from 'lit';
import { DileForm } from '../../mixins/form/index.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import './combobox.js';
import '../button/button.js';

const OPTIONS = `
  <dile-menu-group label="Europe">
    <dile-menu-item value="es">España</dile-menu-item>
    <dile-menu-item value="fr">France</dile-menu-item>
  </dile-menu-group>
  <dile-menu-divider></dile-menu-divider>
  <dile-menu-group label="America">
    <dile-menu-item value="ar" label="Argentina">Argentina <small>Buenos Aires</small></dile-menu-item>
    <dile-menu-item value="pe" disabled>Perú</dile-menu-item>
    <dile-menu-item value="br">Brasil</dile-menu-item>
  </dile-menu-group>
`;

describe('dile-combobox', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const settle = async (el) => {
    await el.updateComplete;
    await Promise.all(el.options.map((option) => option.updateComplete));
    await el.updateComplete;
  };
  async function render(attributes = '', options = OPTIONS, wrap = (field) => field) {
    document.body.innerHTML = wrap(`<dile-combobox ${attributes}>${options}</dile-combobox>`);
    const el = document.querySelector('dile-combobox');
    await settle(el);
    return el;
  }
  const visible = (el) => el.options.filter((option) => option.checkVisibility()).map((option) => option.value);
  const highlighted = (el) => el.querySelector('[data-highlighted]')?.value;
  const text = (el) => el.shadowRoot.querySelector('input').value;
  const part = (el, name) => el.shadowRoot.querySelector(`[part="${name}"]`);
  async function type(el, value) {
    el.focus();
    el.el.select();
    await userEvent.keyboard(value === '' ? '{Backspace}' : value);
    await settle(el);
  }
  async function press(el, keys) {
    await userEvent.keyboard(keys);
    await settle(el);
  }

  describe('Rendering', () => {
    it('shows the text of the option of its value', async () => {
      const el = await render('value="ar"');
      expect(text(el)).toBe('Argentina');
      el.value = 'br';
      await settle(el);
      expect(text(el)).toBe('Brasil');
      el.value = 'other';
      await settle(el);
      expect(text(el)).toBe('');
      expect(el.value).toBe('other');
    });

    it('has the roles of a combobox with a listbox', async () => {
      const el = await render('label="Country" value="es" required');
      const input = el.el;
      expect(input.getAttribute('role')).toBe('combobox');
      expect(input.getAttribute('aria-expanded')).toBe('false');
      expect(input.getAttribute('aria-required')).toBe('true');
      expect(input.labels[0].textContent).toBe('Country');
      expect(el.shadowRoot.getElementById(input.getAttribute('aria-controls')).getAttribute('role')).toBe('listbox');
      expect(el.options.every((option) => option.getAttribute('role') === 'option' && !option.hasAttribute('tabindex'))).toBe(true);
      expect(el.options.map((option) => option.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false', 'false']);
    });

    it('picks up the options added, changed and removed later', async () => {
      const el = await render('value="pt"');
      expect(text(el)).toBe('');
      el.insertAdjacentHTML('beforeend', '<dile-menu-item value="pt">Portugal</dile-menu-item>');
      await vi.waitFor(() => expect(text(el)).toBe('Portugal'));
      const option = el.lastElementChild;
      option.firstChild.data = 'Portugal 2';
      await vi.waitFor(() => expect(text(el)).toBe('Portugal 2'));
      option.label = 'PT';
      await vi.waitFor(() => expect(text(el)).toBe('PT'));
      option.remove();
      await vi.waitFor(() => expect(text(el)).toBe(''));
      await vi.waitFor(() => expect(option.getAttribute('role')).toBe('menuitem'));
    });

    it('keeps working after being moved in the page', async () => {
      const el = await render('value="es"');
      const div = document.createElement('div');
      document.body.append(div);
      div.append(el);
      await settle(el);
      expect(el.options[0].getAttribute('role')).toBe('option');
      expect(el.options[0].getAttribute('aria-selected')).toBe('true');
    });

    it('accepts options that a wrapper passes through its slot', async () => {
      customElements.define('test-combobox-wrapper', class extends LitElement {
        render() {
          return html`<dile-combobox value="b"><slot></slot></dile-combobox>`;
        }
      });
      document.body.innerHTML = '<test-combobox-wrapper><dile-menu-item value="a">A</dile-menu-item><dile-menu-item value="b">B</dile-menu-item></test-combobox-wrapper>';
      const wrapper = document.querySelector('test-combobox-wrapper');
      await wrapper.updateComplete;
      const el = wrapper.shadowRoot.querySelector('dile-combobox');
      await vi.waitFor(() => expect(text(el)).toBe('B'));
      el.focus();
      await press(el, '{ArrowDown}{ArrowUp}{Enter}');
      expect(el.value).toBe('a');
    });
  });

  describe('Filter', () => {
    it('ignores case and accents, and highlights the first match', async () => {
      const el = await render();
      await type(el, 'ESPAN');
      expect(el.opened).toBe(true);
      expect(visible(el)).toEqual(['es']);
      expect(highlighted(el)).toBe('es');
      expect(el.el.ariaActiveDescendantElement).toBe(el.options[0]);
      expect(el.shadowRoot.activeElement).toBe(el.el);
    });

    it('also searches in the description', async () => {
      const el = await render();
      await type(el, 'buenos');
      expect(visible(el)).toEqual(['ar']);
    });

    it('finds the options by their keywords, which are not shown', async () => {
      const el = await render('', `
        <dile-menu-item value="fr">France</dile-menu-item>
        <dile-menu-item value="gb" keywords="UK, England, Gran Bretaña">United Kingdom</dile-menu-item>
      `);
      for (const keyword of ['uk', 'ENGL', 'gran bretana', 'kingdom']) {
        await type(el, keyword);
        expect(visible(el)).toEqual(['gb']);
      }
      // The words can be in the text and in the keywords, but a word can't join the end of one and the start of the other.
      await type(el, 'uk kingdom');
      expect(visible(el)).toEqual(['gb']);
      await type(el, 'kingdomuk');
      expect(visible(el)).toEqual([]);
      await type(el, 'england');
      await press(el, '{Enter}');
      expect(el.value).toBe('gb');
      expect(text(el)).toBe('United Kingdom');
    });

    it('highlights the best match without moving the options', async () => {
      const el = await render('', `
        <dile-menu-item value="ar">Argentina</dile-menu-item>
        <dile-menu-item value="gi" keywords="Indias">Gibraltar</dile-menu-item>
        <dile-menu-item value="io">British Indian Ocean Territory</dile-menu-item>
        <dile-menu-item value="in">India</dile-menu-item>
        <dile-menu-item value="id">Indonesia</dile-menu-item>
        <dile-menu-item value="ua">Ukraine</dile-menu-item>
        <dile-menu-item value="gb" keywords="England, UK">United Kingdom</dile-menu-item>
        <dile-menu-item value="ne">Niger (Republic)</dile-menu-item>
      `);
      const best = async (keyword) => {
        await type(el, keyword);
        return highlighted(el);
      };
      expect(await best('in')).toBe('in');
      expect(visible(el)).toEqual(['ar', 'gi', 'io', 'in', 'id', 'ua', 'gb']);
      expect(await best('indo')).toBe('id');
      expect(await best('uk')).toBe('gb');
      expect(await best('ukr')).toBe('ua');
      expect(await best('engl')).toBe('gb');
      expect(await best('terr')).toBe('io');
      expect(await best('rep')).toBe('ne');
      expect(await best('n')).toBe('ne');
      expect(await best('tin')).toBe('ar');
      el.options[3].disabled = true;
      await settle(el);
      expect(await best('in')).toBe('id');
    });

    it('updates the results when the keywords change', async () => {
      const el = await render();
      await type(el, 'hexagon');
      expect(visible(el)).toEqual([]);
      el.options[1].keywords = 'Hexagon';
      await settle(el);
      await vi.waitFor(() => expect(visible(el)).toEqual(['fr']));
    });

    it('finds the options with all the words, in any order', async () => {
      const el = await render();
      await type(el, 'aires  ARG');
      expect(visible(el)).toEqual(['ar']);
      expect(highlighted(el)).toBe('ar');
      await type(el, 'buenos españa');
      expect(visible(el)).toEqual([]);
    });

    it('uses the filter function instead of the search', async () => {
      const el = await render();
      const filter = vi.fn((option, typed) => option.value.startsWith(typed.toLowerCase()));
      el.filter = filter;
      await type(el, ' B ');
      expect(filter).toHaveBeenCalledWith(el.options[0], 'B');
      expect(visible(el)).toEqual(['br']);
      el.filter = (option) => option.value === 'fr';
      await settle(el);
      expect(visible(el)).toEqual(['fr']);
      el.filter = undefined;
      await settle(el);
      expect(visible(el)).toEqual(['ar', 'br']);
    });

    it('highlights the words found in the text of the options', async () => {
      const matches = () => [...(CSS.highlights.get('dile-combobox-match') ?? [])].map((range) => range.toString()).sort();
      const el = await render();
      await type(el, 'espan');
      expect(matches()).toEqual(['Españ']);
      await type(el, 'bue a');
      // Also in the description, but not in the keywords or the label.
      expect(matches()).toEqual(['A', 'A', 'Bue', 'a']);
      await press(el, '{Escape}');
      expect(matches()).toEqual([]);
      await type(el, 'fra');
      el.remove();
      expect(matches()).toEqual([]);
    });

    it('hides the groups and dividers without options', async () => {
      const el = await render();
      const [europe, divider, america] = el.children;
      await type(el, 'fran');
      expect([europe, divider, america].map((element) => element.checkVisibility())).toEqual([true, false, false]);
      await type(el, 'r');
      expect([europe, divider, america].map((element) => element.checkVisibility())).toEqual([true, true, true]);
    });

    it('shows and announces a message without results', async () => {
      const el = await render('emptyMessage="Nothing"');
      await type(el, 'xyz');
      expect(part(el, 'empty').textContent).toBe('Nothing');
      expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('Nothing');
      await press(el, '{Enter}');
      expect(el.value).toBe(undefined);
      expect(text(el)).toBe('');
    });

    it('keeps hidden the options with the hidden attribute', async () => {
      const el = await render();
      el.options[1].hidden = true;
      await type(el, 'a');
      expect(visible(el)).toEqual(['es', 'ar', 'br']);
    });
  });

  describe('Choosing', () => {
    it('chooses the first match with Enter and dispatches the events', async () => {
      const el = await render('name="country"');
      const changed = vi.fn();
      const elementChanged = vi.fn();
      const inner = vi.fn();
      el.addEventListener('dile-combobox-changed', (e) => changed(e.detail));
      el.addEventListener('element-changed', (e) => elementChanged(e.detail));
      el.addEventListener('dile-menu-item-selected', inner);
      await type(el, 'arg');
      await press(el, '{Enter}');
      expect(el.value).toBe('ar');
      expect(text(el)).toBe('Argentina');
      expect(el.opened).toBe(false);
      expect(changed.mock.calls).toEqual([[{ name: 'country', value: 'ar', text: 'Argentina' }]]);
      expect(elementChanged.mock.calls).toEqual([[{ name: 'country', value: 'ar' }]]);

      el.options[0].click();
      await settle(el);
      expect(inner).not.toHaveBeenCalled();
      expect(el.value).toBe('es');

      el.value = 'fr';
      await settle(el);
      expect(changed).toHaveBeenCalledTimes(2);
      expect(elementChanged).toHaveBeenCalledTimes(3);
    });

    it('opens with a click, shows all the options and stays opened with a second one', async () => {
      const el = await render('value="es"');
      await userEvent.click(el.el);
      await settle(el);
      expect(el.opened).toBe(true);
      expect(visible(el)).toHaveLength(5);
      expect(highlighted(el)).toBe('es');
      await vi.waitFor(() => expect(part(el, 'panel').classList.contains('opened')).toBe(true));
      await userEvent.click(el.el);
      expect(el.opened).toBe(true);
      await userEvent.click(el.options[4]);
      await settle(el);
      expect(el.value).toBe('br');
      expect(el.opened).toBe(false);
      expect(el.shadowRoot.activeElement).toBe(el.el);
    });

    it('replaces the current text when typing after opening with a click', async () => {
      const el = await render('value="es"');
      await userEvent.click(el.el);
      await press(el, 'bra');
      expect(text(el)).toBe('bra');
      expect(visible(el)).toEqual(['br']);
    });

    it('replaces the current text when typing after opening with the keyboard', async () => {
      const el = await render();
      await type(el, 'esp');
      await press(el, '{Enter}{ArrowDown}bra');
      expect(text(el)).toBe('bra');
    });

    it('toggles the panel with the arrow button', async () => {
      const el = await render();
      await userEvent.click(part(el, 'toggle-button'));
      expect(el.opened).toBe(true);
      expect(el.shadowRoot.activeElement).toBe(el.el);
      await userEvent.click(part(el, 'toggle-button'));
      expect(el.opened).toBe(false);
    });

    it('does not choose a disabled option', async () => {
      const el = await render();
      await userEvent.click(el.el);
      el.options[3].click();
      await settle(el);
      expect(el.value).toBe(undefined);
      expect(el.opened).toBe(true);
    });

    it('is as wide as the field', async () => {
      const el = await render('style="width: 420px"');
      el.open();
      expect(part(el, 'panel').offsetWidth).toBe(420);
    });

    it('marks the chosen option with its style, and with a check mark only when asked', async () => {
      const el = await render('value="es" style="--dile-menu-item-selected-background-color: rgb(1, 2, 3)"');
      el.open();
      el._highlight(null);
      await settle(el);
      const [selected, other] = el.options;
      const indicator = (option) => option.shadowRoot.querySelector('[part="indicator"]');
      expect(getComputedStyle(selected).fontWeight).toBe('700');
      expect(getComputedStyle(selected).backgroundColor).toBe('rgb(1, 2, 3)');
      expect(getComputedStyle(other).fontWeight).toBe('400');
      expect(indicator(selected).checkVisibility()).toBe(false);
      expect(indicator(other).checkVisibility()).toBe(false);

      el.close();
      el.checkMark = true;
      el.open();
      await settle(el);
      // The highlight is visible in the chosen option.
      expect(getComputedStyle(selected).backgroundColor).not.toBe('rgb(1, 2, 3)');
      expect(indicator(selected).querySelector('dile-icon').checkVisibility()).toBe(true);
      expect(indicator(other).checkVisibility()).toBe(true);
      expect(indicator(other).querySelector('dile-icon')).toBe(null);
    });

    it('indents the options of the groups, unless they have the space of the check mark', async () => {
      const el = await render('', `${OPTIONS}<dile-menu-item value="x">Out</dile-menu-item>`);
      el.open();
      const start = (option) => option.shadowRoot.querySelector('.label').getBoundingClientRect().left;
      const indent = () => Math.round(start(el.options[0]) - start(el.options[5]));
      expect(indent()).toBe(12);
      expect(el.options[0].offsetWidth).toBe(el.options[5].offsetWidth);
      el.style.setProperty('--dile-menu-group-indent', '30px');
      expect(indent()).toBe(30);
      el.style.removeProperty('--dile-menu-group-indent');
      el.checkMark = true;
      await settle(el);
      expect(indent()).toBe(0);
    });

    it('ignores the type and href of the items', async () => {
      const el = await render('', '<dile-menu-item value="a" type="checkbox">A</dile-menu-item><dile-menu-item value="b" href="#x">B</dile-menu-item>');
      expect(el.options[0].hasAttribute('aria-checked')).toBe(false);
      expect(el.options[1].shadowRoot.querySelector('a')).toBe(null);
      el.options[0].click();
      await settle(el);
      expect(el.value).toBe('a');
      expect(el.options[0].checked).toBe(false);
    });
  });

  describe('Options from somewhere else', () => {
    it('dispatches the searched text when it changes', async () => {
      const el = await render('name="country"');
      const searched = vi.fn();
      el.addEventListener('dile-combobox-search', (e) => searched(e.detail));
      await type(el, 'fr');
      await press(el, ' ');
      // Once per character, but not for the spaces of the ends.
      expect(searched.mock.calls.map(([detail]) => detail.text)).toEqual(['f', 'fr']);
      expect(searched.mock.calls[0][0].name).toBe('country');
      await press(el, '{Enter}');
      // The typed text is replaced by the one of the option.
      expect(searched.mock.calls.map(([detail]) => detail.text)).toEqual(['f', 'fr', '']);
    });

    it('shows and announces a message while loading', async () => {
      const el = await render('', '');
      el.focus();
      el.open();
      await settle(el);
      expect(part(el, 'empty')).not.toBe(null);
      el.loading = true;
      await settle(el);
      expect(part(el, 'empty')).toBe(null);
      expect(part(el, 'loading').textContent).toBe('Loading...');
      expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('Loading...');
      el.loadingMessage = 'Searching';
      el.lang = 'es';
      await settle(el);
      expect(part(el, 'loading').textContent).toBe('Searching');
      el.loading = false;
      await settle(el);
      expect(part(el, 'loading')).toBe(null);
      expect(part(el, 'empty')).not.toBe(null);
    });
  });

  describe('Creatable', () => {
    const row = (el) => el.shadowRoot.getElementById('create');
    const shown = (el) => Boolean(row(el)?.checkVisibility());

    it('shows a row to create the typed text when no option has it', async () => {
      const el = await render('creatable name="country"');
      const created = vi.fn();
      el.addEventListener('dile-combobox-create', (e) => created(e.detail));
      await type(el, 'fra');
      expect(shown(el)).toBe(true);
      expect(row(el).textContent.trim()).toBe('Create "fra"');
      expect(row(el).getAttribute('role')).toBe('option');
      expect(el.options).not.toContain(row(el));
      // The best match is still the highlighted one.
      expect(highlighted(el)).toBe('fr');
      await type(el, 'FRANCE');
      expect(shown(el)).toBe(false);
      await type(el, ' Chile $& ');
      expect(shown(el)).toBe(true);
      expect(row(el).textContent.trim()).toBe('Create "Chile $&"');
      expect(part(el, 'empty')).toBe(null);
      // Without other results, Enter creates.
      expect(el._highlighted).toBe(row(el));
      await press(el, '{Enter}');
      expect(created.mock.calls).toEqual([[{ name: 'country', text: 'Chile $&' }]]);
      expect(el.isEmpty()).toBe(true);
      expect(el.opened).toBe(false);
      expect(text(el)).toBe('');
    });

    it('reaches the row with the arrow keys and the pointer, and the app adds the option', async () => {
      const el = await render('creatable lang="es"');
      el.addEventListener('dile-combobox-create', (e) => {
        el.insertAdjacentHTML('beforeend', `<dile-menu-item value="new">${e.detail.text}</dile-menu-item>`);
        el.value = 'new';
      });
      await type(el, 'a');
      expect(row(el).textContent.trim()).toBe('Crear "a"');
      expect(highlighted(el)).toBe('ar');
      // After the last option.
      await press(el, '{ArrowDown}{ArrowDown}');
      expect(el._highlighted).toBe(row(el));
      await press(el, '{ArrowDown}');
      expect(highlighted(el)).toBe('es');
      row(el).click();
      await settle(el);
      expect(el.value).toBe('new');
      expect(text(el)).toBe('a');
    });

    it('keeps the panel opened with multiple, and hides the row at the maximum', async () => {
      const el = await render('creatable multiple max="2" value="es"');
      const created = vi.fn();
      el.addEventListener('dile-combobox-create', (e) => created(e.detail.text));
      await type(el, 'Chile');
      await press(el, '{Enter}');
      expect(created.mock.calls).toEqual([['Chile']]);
      expect(el.opened).toBe(true);
      expect(text(el)).toBe('');
      expect(el.value).toEqual(['es']);
      el.value = ['es', 'fr'];
      await settle(el);
      await type(el, 'Perú2');
      expect(shown(el)).toBe(false);
      expect(part(el, 'empty')).not.toBe(null);
    });

    it('is not shown without creatable', async () => {
      const el = await render();
      await type(el, 'Chile');
      expect(row(el)).toBe(null);
      expect(part(el, 'empty')).not.toBe(null);
    });
  });

  describe('Text without an option', () => {
    it('restores the text of the current option when leaving the field', async () => {
      const el = await render('value="es"');
      await type(el, 'fra');
      await press(el, '{Tab}');
      expect(el.value).toBe('es');
      expect(text(el)).toBe('España');
      expect(el.opened).toBe(false);
    });

    it('removes the value when the field was emptied', async () => {
      const el = await render('value="es"');
      await type(el, '');
      expect(el.value).toBe('es');
      expect(visible(el)).toHaveLength(5);
      el.el.blur();
      await settle(el);
      expect(el.value).toBe('');
    });

    it('restores the text with Escape, which does not reach the container', async () => {
      const onKeydown = vi.fn();
      const el = await render('value="es"', OPTIONS, (field) => `<div>${field}</div>`);
      el.parentElement.addEventListener('keydown', (e) => e.key === 'Escape' && onKeydown());
      await type(el, '');
      await press(el, '{Escape}');
      expect(el.value).toBe('es');
      expect(text(el)).toBe('España');
      expect(onKeydown).not.toHaveBeenCalled();
      await press(el, '{Escape}');
      expect(onKeydown).toHaveBeenCalledTimes(1);
    });

    it('closes with a click outside', async () => {
      const el = await render('value="es"', OPTIONS, (field) => `${field}<p style="margin-top: 400px">Out</p>`);
      await userEvent.click(el.el);
      await vi.waitFor(() => expect(part(el, 'panel').classList.contains('opened')).toBe(true));
      await userEvent.click(document.querySelector('p'));
      expect(el.opened).toBe(false);
    });
  });

  describe('Keyboard', () => {
    it('moves the highlighted option, skipping the disabled ones', async () => {
      const el = await render('value="fr"');
      el.focus();
      expect(el.opened).toBe(false);
      await press(el, '{ArrowDown}');
      expect(highlighted(el)).toBe('fr');
      await press(el, '{ArrowDown}{ArrowDown}');
      expect(highlighted(el)).toBe('br');
      await press(el, '{ArrowDown}');
      expect(highlighted(el)).toBe('es');
      await press(el, '{ArrowUp}');
      expect(highlighted(el)).toBe('br');
      expect(el.el.ariaActiveDescendantElement).toBe(el.options[4]);
      await press(el, '{Tab}');
      expect(el.value).toBe('fr');
    });
  });

  describe('Clear button', () => {
    it('removes the value, and is only there when it can', async () => {
      const el = await render('value="es"');
      const changed = vi.fn();
      el.addEventListener('dile-combobox-changed', (e) => changed(e.detail.value));
      await userEvent.click(part(el, 'clear-button'));
      await settle(el);
      expect(el.value).toBe('');
      expect(text(el)).toBe('');
      expect(changed.mock.calls).toEqual([['']]);
      expect(part(el, 'clear-button')).toBe(null);
      expect(el.shadowRoot.activeElement).toBe(el.el);
      el.value = 'es';
      el.required = true;
      await settle(el);
      expect(part(el, 'clear-button')).toBe(null);
    });
  });

  describe('States', () => {
    it.each(['disabled', 'readonly'])('does not open when %s', async (attribute) => {
      const el = await render(`value="es" ${attribute}`);
      el.open();
      part(el, 'toggle-button').click();
      el.options[1].click();
      await settle(el);
      expect(el.opened).toBe(false);
      expect(el.value).toBe('es');
    });

    it('clears the error with hideErrorOnInput', async () => {
      const el = await render('errored message="Wrong" hideErrorOnInput');
      expect(el.el.getAttribute('aria-invalid')).toBe('true');
      await type(el, 'e');
      expect(el.errored).toBe(false);
      expect(el.message).toBe('');
    });
  });

  describe('Multiple', () => {
    const chips = (el) => [...el.shadowRoot.querySelectorAll('[part="chip"]')].map((chip) => chip.textContent.trim());

    it('shows the options of its value as chips', async () => {
      const el = await render('multiple value="fr, ar" label="Countries" placeholder="Search"');
      expect(el.value).toEqual(['fr', 'ar']);
      expect(chips(el)).toEqual(['France', 'Argentina']);
      expect(text(el)).toBe('');
      expect(el.el.placeholder).toBe('');
      expect(el.shadowRoot.querySelector('[role="listbox"]').getAttribute('aria-multiselectable')).toBe('true');
      expect(el.options.map((option) => option.getAttribute('aria-selected'))).toEqual(['false', 'true', 'true', 'false', 'false']);
      expect(el.shadowRoot.getElementById(el.el.getAttribute('aria-describedby')).textContent).toBe('France, Argentina');
      el.value = ['es'];
      await settle(el);
      expect(chips(el)).toEqual(['España']);
      el.clear();
      await settle(el);
      expect(el.value).toEqual([]);
      expect(el.isEmpty()).toBe(true);
      expect(el.el.placeholder).toBe('Search');
    });

    it('adds and removes options without closing the panel', async () => {
      const el = await render('multiple name="countries"');
      const changed = vi.fn();
      const elementChanged = vi.fn();
      el.addEventListener('dile-combobox-changed', (e) => changed(e.detail));
      el.addEventListener('element-changed', (e) => elementChanged(e.detail.value));
      await type(el, 'bra');
      await press(el, '{Enter}');
      expect(el.opened).toBe(true);
      expect(text(el)).toBe('');
      expect(visible(el)).toHaveLength(5);
      expect(highlighted(el)).toBe('br');
      await userEvent.click(el.options[0]);
      await settle(el);
      expect(el.value).toEqual(['br', 'es']);
      expect(changed.mock.lastCall).toEqual([{ name: 'countries', value: ['br', 'es'], text: 'Brasil, España' }]);
      await userEvent.click(el.options[4]);
      await settle(el);
      expect(el.value).toEqual(['es']);
      expect(elementChanged.mock.calls).toEqual([[['br']], [['br', 'es']], [['es']]]);
      expect(el.shadowRoot.activeElement).toBe(el.el);
    });

    it('does not report a change with an equal array', async () => {
      const el = await render('multiple value="es,fr"');
      const changed = vi.fn();
      el.addEventListener('element-changed', changed);
      el.value = ['es', 'fr'];
      await settle(el);
      expect(changed).not.toHaveBeenCalled();
    });

    it('removes options with the chip buttons and Backspace', async () => {
      const el = await render('multiple value="es,fr,ar"');
      const button = el.shadowRoot.querySelector('[part="chip-button"]');
      expect(button.getAttribute('aria-label')).toBe('Remove España');
      await userEvent.click(button);
      await settle(el);
      expect(el.value).toEqual(['fr', 'ar']);
      expect(el.opened).toBe(false);
      expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('España removed');
      expect(el.shadowRoot.activeElement).toBe(el.el);
      await press(el, 'x{Backspace}');
      expect(el.value).toEqual(['fr', 'ar']);
      await press(el, '{Backspace}');
      expect(el.value).toEqual(['fr']);
      await userEvent.click(part(el, 'clear-button'));
      await settle(el);
      expect(el.value).toEqual([]);
    });

    it('shows the values without an option as they are, until it is added', async () => {
      const el = await render('multiple value="es,it,pt"');
      expect(chips(el)).toEqual(['España', 'it', 'pt']);
      expect(el.selectedOptions.map((option) => option.value)).toEqual(['es']);
      expect(el.shadowRoot.getElementById('chosen').textContent).toBe('España, it, pt');
      el.insertAdjacentHTML('beforeend', '<dile-menu-item value="it">Italia</dile-menu-item>');
      await vi.waitFor(() => expect(chips(el)).toEqual(['España', 'Italia', 'pt']));
      el.options[0].remove();
      await vi.waitFor(() => expect(chips(el)).toEqual(['es', 'Italia', 'pt']));
      expect(el.value).toEqual(['es', 'it', 'pt']);
    });

    it('removes the values without an option with Backspace and their chip buttons', async () => {
      const el = await render('multiple value="it,es,pt"');
      const changed = vi.fn();
      el.addEventListener('dile-combobox-changed', (e) => changed(e.detail));
      el.focus();
      await press(el, '{Backspace}');
      expect(el.value).toEqual(['it', 'es']);
      expect(changed.mock.lastCall[0].text).toBe('it, España');
      expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('pt removed');
      const button = el.shadowRoot.querySelector('[part="chip-button"]');
      expect(button.getAttribute('aria-label')).toBe('Remove it');
      await userEvent.click(button);
      await settle(el);
      expect(el.value).toEqual(['es']);
    });

    const focusedChip = (el) => el.shadowRoot.activeElement.closest('[part="chip"]')?.textContent.trim();

    it.each([['ltr', 'ArrowLeft', 'ArrowRight'], ['rtl', 'ArrowRight', 'ArrowLeft']])('moves through the chips with the arrow keys in %s', async (dir, back, forward) => {
      const el = await render(`multiple value="es,fr,ar" dir="${dir}"`);
      el.focus();
      await press(el, `{${forward}}`);
      expect(el.shadowRoot.activeElement).toBe(el.el);
      await press(el, `{${back}}`);
      expect(focusedChip(el)).toBe('Argentina');
      await press(el, `{${back}}{${back}}{${back}}`);
      expect(focusedChip(el)).toBe('España');
      await press(el, `{${forward}}`);
      expect(focusedChip(el)).toBe('France');
      await press(el, '{Home}');
      expect(focusedChip(el)).toBe('España');
      await press(el, '{End}');
      expect(el.shadowRoot.activeElement).toBe(el.el);
      await press(el, `{${back}}{${forward}}`);
      expect(el.shadowRoot.activeElement).toBe(el.el);
    });

    it('removes the focused chip with the keyboard, and focuses the next one', async () => {
      const el = await render('multiple value="es,fr,ar,br"');
      el.focus();
      await press(el, '{ArrowLeft}{ArrowLeft}{ArrowLeft}{Delete}');
      expect(el.value).toEqual(['es', 'ar', 'br']);
      expect(focusedChip(el)).toBe('Argentina');
      expect(el.shadowRoot.querySelector('[role="status"]').textContent).toBe('France removed');
      await press(el, '{ArrowRight}{Backspace}');
      expect(el.value).toEqual(['es', 'ar']);
      expect(focusedChip(el)).toBe('Argentina');
      await press(el, '{Enter}');
      expect(el.value).toEqual(['es']);
      expect(el.shadowRoot.activeElement).toBe(el.el);
      await press(el, '{ArrowLeft}{Delete}');
      expect(el.value).toEqual([]);
      expect(el.shadowRoot.activeElement).toBe(el.el);
    });

    it('closes the panel when moving to the chips, and searches when typing there', async () => {
      const el = await render('multiple value="es"');
      el.focus();
      await press(el, '{ArrowDown}{ArrowLeft}');
      expect(el.opened).toBe(false);
      expect(focusedChip(el)).toBe('España');
      await press(el, 'bra');
      expect(text(el)).toBe('bra');
      expect(highlighted(el)).toBe('br');
      await press(el, '{ArrowLeft}');
      expect(el.shadowRoot.activeElement).toBe(el.el);
    });

    const locked = (el) => el.options.filter((option) => option.getAttribute('aria-disabled') === 'true').map((option) => option.value);
    const status = (el) => el.shadowRoot.querySelector('[role="status"]').textContent;

    it('announces the options chosen and removed in the panel, until the user moves to another one', async () => {
      const el = await render('multiple value="es" lang="es"');
      el.focus();
      await press(el, '{ArrowDown}{ArrowDown}{Enter}');
      expect(el.value).toEqual(['es', 'fr']);
      expect(status(el)).toBe('France: añadido');
      await press(el, '{Enter}');
      expect(el.value).toEqual(['es']);
      expect(status(el)).toBe('France: quitado');
      await press(el, '{ArrowDown}');
      expect(status(el)).toBe(el._supportsElementReferences ? '' : 'Argentina');
      await press(el, '{Enter}{Escape}');
      expect(el.opened).toBe(false);
      expect(status(el)).toBe('Argentina: añadido');
      await type(el, 'bra');
      expect(status(el)).not.toContain('añadido');
    });

    it('does not let the user choose more options than the maximum, and says why', async () => {
      const el = await render('multiple max="2" value="es"');
      expect(locked(el)).toEqual(['pe']);
      await type(el, 'fra');
      await press(el, '{Enter}');
      expect(el.value).toEqual(['es', 'fr']);
      expect(locked(el)).toEqual(['ar', 'pe', 'br']);
      // The property belongs to the app.
      expect(el.options[2].disabled).toBe(false);
      expect(part(el, 'max').textContent).toBe('You have reached the maximum (2)');
      expect(status(el)).toBe('France added. You have reached the maximum (2)');
      el.options[2].click();
      await settle(el);
      expect(el.value).toEqual(['es', 'fr']);
      await press(el, '{ArrowDown}');
      expect(highlighted(el)).toBe('es');
      expect(status(el)).toBe('You have reached the maximum (2)');
      await press(el, 'bra');
      expect(highlighted(el)).toBeUndefined();
      await press(el, '{Enter}');
      expect(el.value).toEqual(['es', 'fr']);
      await press(el, '{Backspace}');
      expect(el.value).toEqual(['es']);
      expect(locked(el)).toEqual(['pe']);
      expect(part(el, 'max')).toBe(null);
    });

    it('keeps a value longer than the maximum, and updates it with the property', async () => {
      const el = await render('multiple max="2" value="es,fr,ar,it" max-message="Only two"');
      expect(el.value).toEqual(['es', 'fr', 'ar', 'it']);
      expect(part(el, 'max').textContent).toBe('Only two');
      el.focus();
      el.open();
      el.options[0].click();
      await settle(el);
      expect(el.value).toEqual(['fr', 'ar', 'it']);
      expect(highlighted(el)).toBeUndefined();
      expect(locked(el)).toEqual(['es', 'pe', 'br']);
      el.max = 4;
      await settle(el);
      expect(locked(el)).toEqual(['pe']);
      el.max = 1;
      el.multiple = false;
      await settle(el);
      expect(locked(el)).toEqual(['pe']);
      expect(part(el, 'max')).toBe(null);
    });

    it('can remove all with an option without a value when the maximum is reached', async () => {
      const el = await render('multiple max="1" value="es"', `<dile-menu-item>None</dile-menu-item>${OPTIONS}`);
      el.options[0].click();
      await settle(el);
      expect(el.value).toEqual([]);
    });

    const row = (el) => el.shadowRoot.getElementById('select-all');

    it('chooses and removes all the options with the row of select-all', async () => {
      const el = await render('multiple select-all value="it,pe"');
      const changed = vi.fn();
      el.addEventListener('dile-combobox-changed', changed);
      expect(row(el).getAttribute('role')).toBe('option');
      expect(row(el).textContent).toBe('Select all (4)');
      el.focus();
      await press(el, '{ArrowDown}');
      expect(highlighted(el)).toBe('es');
      await press(el, '{ArrowUp}');
      expect(row(el).hasAttribute('data-highlighted')).toBe(true);
      await press(el, '{Enter}');
      // The disabled option and the value without an option are kept.
      expect(el.value).toEqual(['it', 'pe', 'es', 'fr', 'ar', 'br']);
      expect(changed).toHaveBeenCalledOnce();
      expect(el.opened).toBe(true);
      expect(row(el).textContent).toBe('Deselect all (4)');
      expect(status(el)).toBe('Selected options: 6');
      await press(el, '{ArrowDown}');
      expect(highlighted(el)).toBe('es');
      await userEvent.click(row(el));
      await settle(el);
      expect(el.value).toEqual(['it', 'pe']);
    });

    it('hides the row of select-all with only one option found', async () => {
      const el = await render('multiple select-all');
      await type(el, 'ar');
      expect(visible(el)).toEqual(['ar']);
      expect(row(el).checkVisibility()).toBe(false);
    });

    it('only chooses the options found while searching, and does not leave the row highlighted', async () => {
      const el = await render('multiple select-all');
      await type(el, 'r');
      expect(visible(el)).toEqual(['fr', 'ar', 'pe', 'br']);
      expect(highlighted(el)).toBe('fr');
      await press(el, '{ArrowUp}');
      expect(row(el).textContent).toBe('Select all (3)');
      await press(el, '{Enter}');
      expect(el.value).toEqual(['fr', 'ar', 'br']);
      expect(text(el)).toBe('');
      expect(row(el).textContent).toBe('Select all (4)');
      expect(row(el).hasAttribute('data-highlighted')).toBe(false);
    });

    it('hides the row of select-all when the options exceed the maximum', async () => {
      const el = await render('multiple select-all max="3"');
      el.focus();
      el.open();
      await settle(el);
      expect(row(el).checkVisibility()).toBe(false);
      await press(el, '{ArrowDown}');
      expect(highlighted(el)).toBe('es');
      el.max = 4;
      await settle(el);
      expect(row(el).checkVisibility()).toBe(true);
      el.multiple = false;
      await settle(el);
      expect(row(el)).toBe(null);
    });

    it('limits the height of the chips, which scroll inside the field', async () => {
      const many = Array.from({ length: 40 }, (_, index) => `<dile-menu-item value="${index}">Option ${index}</dile-menu-item>`).join('');
      const el = await render('multiple select-all style="width: 300px"', many);
      const field = part(el, 'field');
      const values = el.shadowRoot.querySelector('.values');
      const inView = (element) => {
        const box = element.getBoundingClientRect();
        const { top, bottom } = field.getBoundingClientRect();
        return box.top >= top && box.bottom <= bottom;
      };
      const empty = field.offsetHeight;
      expect(values.scrollHeight).toBe(values.clientHeight);
      el.focus();
      await press(el, '{ArrowDown}{ArrowUp}{Enter}');
      expect(chips(el)).toHaveLength(40);
      expect(field.offsetHeight).toBeGreaterThan(empty);
      expect(field.offsetHeight).toBeLessThan(150);
      expect(inView(el.el)).toBe(true);
      const buttons = el.shadowRoot.querySelectorAll('[part="chip-button"]');
      expect(inView(buttons[0])).toBe(false);
      await press(el, '{ArrowLeft}{Home}');
      expect(inView(buttons[0])).toBe(true);
      // With the pointer, the next chips stay where they were.
      await userEvent.click(buttons[1]);
      await settle(el);
      expect(el.value).toHaveLength(39);
      expect(el.shadowRoot.activeElement).toBe(el.el);
      expect(values.scrollTop).toBe(0);
      el.style.setProperty('--dile-combobox-chips-max-height', 'none');
      expect(field.offsetHeight).toBeGreaterThan(300);
    });

    it('shows only some chips and the number of the others while it does not have the focus', async () => {
      const el = await render('multiple max-chips="1" label="Countries" value="es,fr,ar"', OPTIONS, (field) => `<button id="before">Before</button>${field}`);
      const summary = () => part(el, 'summary');
      expect(chips(el)).toEqual(['España']);
      expect(summary().textContent.replace(/\s+/g, ' ').trim()).toBe('+2 2 more');
      // The description of the field still has all of them.
      expect(el.shadowRoot.getElementById('chosen').textContent).toBe('España, France, Argentina');
      document.getElementById('before').focus();
      await userEvent.tab();
      await settle(el);
      expect(chips(el)).toHaveLength(3);
      expect(summary()).toBe(null);
      // Moving between its chips and its input keeps them all.
      await press(el, '{ArrowLeft}');
      expect(el.shadowRoot.activeElement).toBe(el.shadowRoot.querySelectorAll('[part="chip-button"]')[2]);
      expect(chips(el)).toHaveLength(3);
      await userEvent.tab({ shift: true });
      await settle(el);
      expect(document.activeElement.id).toBe('before');
      expect(chips(el)).toHaveLength(1);
      // A click in the summary works like a click in the field.
      await userEvent.click(summary());
      await settle(el);
      expect(el.opened).toBe(true);
      expect(chips(el)).toHaveLength(3);
    });

    it('shows the number of chosen options instead of the chips with max-chips="0"', async () => {
      const el = await render('multiple max-chips="0" value="es,fr" lang="es"');
      expect(chips(el)).toHaveLength(0);
      expect(part(el, 'summary').textContent).toBe('Opciones seleccionadas: 2');
      el.value = [];
      await settle(el);
      expect(part(el, 'summary')).toBe(null);
      expect(el.el.placeholder).toBe('');
      el.placeholder = 'Search';
      await settle(el);
      expect(el.el.placeholder).toBe('Search');
      el.value = ['es'];
      el.maxChips = 1;
      await settle(el);
      expect(chips(el)).toHaveLength(1);
      expect(part(el, 'summary')).toBe(null);
      el.maxChips = undefined;
      el.value = ['es', 'fr', 'ar'];
      await settle(el);
      expect(chips(el)).toHaveLength(3);
    });

    it('discards the typed text when leaving the field, and keeps the value', async () => {
      const el = await render('multiple value="es"');
      await type(el, 'fra');
      await press(el, '{Tab}');
      expect(el.value).toEqual(['es']);
      expect(text(el)).toBe('');
    });

    it('opens with a click in the empty space of the field, and follows its height', async () => {
      const el = await render('multiple value="es,fr" style="width: 190px"');
      part(el, 'field').click();
      await settle(el);
      expect(el.opened).toBe(true);
      expect(el.shadowRoot.activeElement).toBe(el.el);
      const gap = () => Math.round(part(el, 'panel').getBoundingClientRect().top - part(el, 'field').getBoundingClientRect().bottom);
      await vi.waitFor(() => expect(gap()).toBe(2));
      const { height } = part(el, 'field').getBoundingClientRect();
      el.options[2].click();
      el.options[4].click();
      await settle(el);
      expect(part(el, 'field').getBoundingClientRect().height).toBeGreaterThan(height);
      await vi.waitFor(() => expect(gap()).toBe(2));
    });

    it.each(['disabled', 'readonly'])('has no buttons in the chips when %s', async (attribute) => {
      const el = await render(`multiple value="es" ${attribute}`);
      expect(chips(el)).toEqual(['España']);
      expect(part(el, 'chip-button')).toBe(null);
      el.el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
      expect(el.value).toEqual(['es']);
    });

    it('works in native forms like a select multiple', async () => {
      const el = await render('multiple required name="countries" value="es,fr"', OPTIONS, (field) => `<form>${field}</form>`);
      const form = document.querySelector('form');
      const all = (name = 'countries') => new FormData(form).getAll(name);
      expect(all()).toEqual(['es', 'fr']);
      el.options[2].click();
      expect(all()).toEqual(['es', 'fr', 'ar']);
      el.name = 'places';
      await settle(el);
      expect(all('places')).toEqual(['es', 'fr', 'ar']);
      expect(all()).toEqual([]);
      el.clear();
      await settle(el);
      expect(all('places')).toEqual([]);
      expect(form.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
      form.reset();
      await settle(el);
      expect(all('places')).toEqual(['es', 'fr']);
      expect(form.checkValidity()).toBe(true);
      el.disabled = true;
      await settle(el);
      expect(all('places')).toEqual([]);
    });

    it('gets and sets arrays in a DileForm', async () => {
      customElements.define('test-combobox-multiple-form', class extends DileForm(LitElement) {
        render() {
          return html`
            <dile-combobox multiple required name="countries" label="Countries">
              <dile-menu-item value="es">Spain</dile-menu-item>
              <dile-menu-item value="fr">France</dile-menu-item>
            </dile-combobox>
          `;
        }
      });
      const form = document.createElement('test-combobox-multiple-form');
      document.body.append(form);
      await form.updateComplete;
      const el = form.shadowRoot.querySelector('dile-combobox');
      await settle(el);
      expect(form.getData()).toEqual({ countries: [] });
      expect((await form.validate()).valid).toBe(false);
      await form.setData({ countries: ['fr', 'es'] });
      await settle(el);
      expect(chips(el)).toEqual(['France', 'Spain']);
      expect(form.getData()).toEqual({ countries: ['fr', 'es'] });
      expect((await form.validate()).valid).toBe(true);
      form.showErrors({ 'countries.1': 'Not available' });
      await settle(el);
      expect(el.errored).toBe(true);
      expect(el.message).toBe('Not available');
      form.clearData();
      expect(form.getData()).toEqual({ countries: [] });
    });

    it.each([['', []], ['value="es, fr"', ['es', 'fr']]])('is the initial data of a DileForm as an array (%s)', async (attributes, initial) => {
      const tag = `test-combobox-initial-${initial.length}`;
      customElements.define(tag, class extends DileForm(LitElement) {
        firstUpdated() {
          super.firstUpdated();
          this.initial = structuredClone(this.firstValue);
        }
        render() {
          return html`${unsafeHTML(`<dile-combobox multiple name="countries" ${attributes}>${OPTIONS}</dile-combobox>`)}`;
        }
      });
      const form = document.createElement(tag);
      document.body.append(form);
      await form.updateComplete;
      const el = form.shadowRoot.querySelector('dile-combobox');
      await settle(el);
      expect(form.initial).toEqual({ countries: initial });
      expect(form.isDirty()).toBe(false);
      el.options[2].click();
      await settle(el);
      expect(form.isDirty()).toBe(true);
      await form.resetData();
      await settle(el);
      expect(el.value).toEqual(initial);
      expect(form.isDirty()).toBe(false);
    });

    it('resets to its initial value although the app changes the array', async () => {
      const el = await render('multiple name="countries" value="es"', OPTIONS, (field) => `<form>${field}</form>`);
      el.value.push('fr');
      document.querySelector('form').reset();
      await settle(el);
      expect(el.value).toEqual(['es']);
      el.formStateRestoreCallback(new FormData(), 'restore');
      await settle(el);
      expect(el.value).toEqual([]);
    });
  });

  describe('Forms', () => {
    const inForm = (extra = '') => (field) => `<form>${field}${extra}</form>`;
    const data = () => Object.fromEntries(new FormData(document.querySelector('form')));

    it('sends the value of the option, and nothing when empty or disabled', async () => {
      const el = await render('name="country"', OPTIONS, (field) => `<form><fieldset>${field}</fieldset></form>`);
      expect(data()).toEqual({});
      el.value = 'es';
      await settle(el);
      expect(data()).toEqual({ country: 'es' });
      document.querySelector('fieldset').disabled = true;
      await settle(el);
      expect(data()).toEqual({});
      expect(el.el.disabled).toBe(true);
      document.querySelector('fieldset').disabled = false;
      el.disabled = true;
      await settle(el);
      expect(data()).toEqual({});
    });

    it('is validated when required', async () => {
      const el = await render('name="country" required', OPTIONS, inForm());
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
      await type(el, 'esp');
      expect(el.checkValidity()).toBe(false);
      await press(el, '{Enter}');
      expect(el.checkValidity()).toBe(true);
    });

    it('restores the initial value with a reset', async () => {
      const el = await render('name="country" value="es"', OPTIONS, inForm());
      await type(el, 'fra');
      await press(el, '{Enter}');
      expect(data()).toEqual({ country: 'fr' });
      document.querySelector('form').reset();
      await settle(el);
      expect(text(el)).toBe('España');
      expect(data()).toEqual({ country: 'es' });
    });

    it('submits with Enter only when the panel is closed', async () => {
      const el = await render('name="country"', OPTIONS, inForm('<input name="other"><button>Send</button>'));
      const sent = [];
      document.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        sent.push(data().country);
      });
      await type(el, 'esp');
      await press(el, '{Enter}');
      expect(sent).toEqual([]);
      await press(el, '{Enter}');
      expect(sent).toEqual(['es']);
      document.querySelector('button').disabled = true;
      await press(el, '{Enter}');
      expect(sent).toEqual(['es']);
      document.querySelector('button').remove();
      await press(el, '{Enter}');
      expect(sent).toEqual(['es']);
      document.querySelector('[name="other"]').remove();
      await press(el, '{Enter}');
      expect(sent).toEqual(['es', 'es']);
    });

    it('submits with Enter through a dile-button', async () => {
      const el = await render('multiple name="country" value="es,fr"', OPTIONS, inForm('<input name="other"><dile-button type="submit">Send</dile-button>'));
      const submitted = vi.fn((e) => e.preventDefault());
      document.querySelector('form').addEventListener('submit', submitted);
      el.focus();
      await press(el, '{Enter}');
      expect(submitted).toHaveBeenCalledTimes(1);
      document.querySelector('dile-button').loading = true;
      await press(el, '{Enter}');
      expect(submitted).toHaveBeenCalledTimes(1);
    });

    it('works inside a DileForm', async () => {
      customElements.define('test-combobox-form', class extends DileForm(LitElement) {
        render() {
          return html`
            <dile-combobox name="country" label="Country" required>
              <dile-menu-item value="es">Spain</dile-menu-item>
            </dile-combobox>
          `;
        }
      });
      const form = document.createElement('test-combobox-form');
      document.body.append(form);
      await form.updateComplete;
      const el = form.shadowRoot.querySelector('dile-combobox');
      expect((await form.validate()).valid).toBe(false);
      expect(el.errored).toBe(true);
      form.setData({ country: 'es' });
      await settle(el);
      expect(text(el)).toBe('Spain');
      expect(form.getData()).toEqual({ country: 'es' });
      expect((await form.validate()).valid).toBe(true);
      expect(el.errored).toBe(false);
    });
  });
});

describe('dile-combobox disabled background', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('can be customized', async () => {
    document.body.innerHTML = '<dile-combobox disabled></dile-combobox>';
    const el = document.body.querySelector('dile-combobox');
    await el.updateComplete;
    const field = getComputedStyle(el.shadowRoot.querySelector('input'));
    expect(field.backgroundColor).toBe('rgb(245, 245, 245)');
    el.style.setProperty('--dile-input-disabled-background-color', 'rgb(1, 2, 3)');
    expect(field.backgroundColor).toBe('rgb(1, 2, 3)');
  });
});

describe('dile-combobox multiple disabled background', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('can be customized', async () => {
    document.body.innerHTML = '<dile-combobox multiple disabled></dile-combobox>';
    const el = document.body.querySelector('dile-combobox');
    await el.updateComplete;
    const field = getComputedStyle(el.shadowRoot.querySelector('.multiple'));
    expect(field.backgroundColor).toBe('rgb(245, 245, 245)');
    el.style.setProperty('--dile-input-disabled-background-color', 'rgb(1, 2, 3)');
    expect(field.backgroundColor).toBe('rgb(1, 2, 3)');
  });
});

describe('dile-combobox disabled text color', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('is softer than the normal one and can be customized', async () => {
    document.body.innerHTML = '<dile-combobox disabled></dile-combobox>';
    const el = document.body.querySelector('dile-combobox');
    await el.updateComplete;
    const field = getComputedStyle(el.shadowRoot.querySelector('input'));
    expect(field.color).toBe('color(srgb 0.188235 0.188235 0.188235 / 0.72)');
    el.style.setProperty('--dile-input-disabled-color', 'rgb(1, 2, 3)');
    expect(field.color).toBe('rgb(1, 2, 3)');
  });
});

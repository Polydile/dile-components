import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import './dile-editor-toolbar.js';
import { defaultToolbarConfig } from './defaultToolbarConfig.js';
import { EditorState } from 'prosemirror-state';
import { schema } from 'prosemirror-markdown';

describe('dile-editor-toolbar', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function fakeEditorView() {
    return {
      state: EditorState.create({ schema }),
      dispatch: () => {},
      focus: () => {},
    };
  }

  async function renderToolbar() {
    document.body.innerHTML = '<dile-editor-toolbar></dile-editor-toolbar>';
    const el = document.body.querySelector('dile-editor-toolbar');
    el.menuConfig = { ...defaultToolbarConfig };
    el.editorView = fakeEditorView();
    await el.updateComplete;
    return el;
  }

  it('renders a toolbar item for each enabled mark command', async () => {
    const el = await renderToolbar();
    expect(el.shadowRoot.querySelectorAll('dile-editor-toolbar-item').length).toBeGreaterThan(0);
  });

  it('wraps its buttons to fit in a narrow container', async () => {
    const el = await renderToolbar();
    const controls = [...el.shadowRoot.querySelectorAll('dile-editor-toolbar-item, dile-select')];
    await Promise.all(controls.map(control => control.updateComplete));

    for (const width of [400, 320, 280]) {
      el.style.width = `${width}px`;
      const right = el.getBoundingClientRect().right;
      const overflowing = controls.filter(control => control.getBoundingClientRect().right > right);
      expect(overflowing.length, `controls out of a ${width}px toolbar`).toBe(0);
    }
  });

  it('renders the block type select', async () => {
    const el = await renderToolbar();
    expect(el.shadowRoot.getElementById('blockselect')).toBeTruthy();
  });

  it('does not render an item for a command disabled in menuConfig', async () => {
    document.body.innerHTML = '<dile-editor-toolbar></dile-editor-toolbar>';
    const el = document.body.querySelector('dile-editor-toolbar');
    el.menuConfig = { ...defaultToolbarConfig, bold: false };
    el.editorView = fakeEditorView();
    await el.updateComplete;

    const items = [...el.shadowRoot.querySelectorAll('dile-editor-toolbar-item')];
    expect(items.some(item => item.item.commandName === 'bold')).toBe(false);
  });

  describe('toolbar pattern', () => {
    async function renderSettled() {
      const el = await renderToolbar();
      // Translations load asynchronously on connect
      await vi.waitFor(() => expect(el.translations.toolbar).toBeTruthy());
      await el.updateComplete;
      const items = [...el.shadowRoot.querySelectorAll('dile-editor-toolbar-item')];
      await Promise.all(items.map(item => item.updateComplete));
      return el;
    }

    function focusedControl(el) {
      let active = el.shadowRoot.activeElement;
      while (active?.shadowRoot?.activeElement) {
        active = active.shadowRoot.activeElement;
      }
      return active;
    }

    function tabStops(el) {
      const buttons = [...el.shadowRoot.querySelectorAll('dile-editor-toolbar-item')]
        .map(item => item.shadowRoot.querySelector('button'));
      return [...buttons, el.blockselect.querySelector('select')].filter(control => control.tabIndex === 0);
    }

    it('has the toolbar role and a translated name', async () => {
      const el = await renderSettled();
      expect(el.getAttribute('role')).toBe('toolbar');
      expect(el.getAttribute('aria-label')).toBe('Formatting');
      expect(el.blockselect.querySelector('select').getAttribute('aria-label')).toBe('Block type');
    });

    it('is a single Tab stop', async () => {
      const el = await renderSettled();
      const stops = tabStops(el);
      expect(stops.length).toBe(1);
      expect(stops[0].getAttribute('aria-label')).toBe('Bold');
    });

    it('moves the focus with the arrow keys, Home and End', async () => {
      const el = await renderSettled();
      const items = [...el.shadowRoot.querySelectorAll('dile-editor-toolbar-item')];
      items[0].focus();

      await userEvent.keyboard('{ArrowRight}');
      expect(focusedControl(el).getAttribute('aria-label')).toBe('Italic');

      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
      expect(focusedControl(el).getAttribute('aria-label')).toBe('Redo');

      await userEvent.keyboard('{Home}');
      expect(focusedControl(el).getAttribute('aria-label')).toBe('Bold');

      await userEvent.keyboard('{End}');
      expect(focusedControl(el).getAttribute('aria-label')).toBe('Redo');
      await Promise.all(items.map(item => item.updateComplete));
      expect(tabStops(el).map(control => control.getAttribute('aria-label'))).toEqual(['Redo']);
    });

    it('includes the block type select in the arrow navigation', async () => {
      const el = await renderSettled();
      const undo = [...el.shadowRoot.querySelectorAll('dile-editor-toolbar-item')].find(item => item.item.commandName === 'undo');
      undo.focus();

      await userEvent.keyboard('{ArrowLeft}');

      expect(focusedControl(el)).toBe(el.blockselect.querySelector('select'));
    });
  });
});

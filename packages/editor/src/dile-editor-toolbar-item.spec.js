import { describe, it, expect, afterEach, vi } from 'vitest';
import './dile-editor-toolbar-item.js';
import { formatShortcut } from './prosemirror/toolbar-item.js';

describe('dile-editor-toolbar-item', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderItem(item, enabled = false, pressed = undefined) {
    document.body.innerHTML = '<dile-editor-toolbar-item></dile-editor-toolbar-item>';
    const el = document.body.querySelector('dile-editor-toolbar-item');
    el.item = item;
    el.enabled = enabled;
    el.pressed = pressed;
    await el.updateComplete;
    // Wait for the translations, loaded asynchronously on connect
    await vi.waitFor(() => expect(el.translations.bold).toBeTruthy());
    await el.updateComplete;
    return el;
  }

  const buttonOf = (el) => el.shadowRoot.querySelector('button');

  it('renders a button with the icon of the item', async () => {
    const el = await renderItem({ icon: '<svg></svg>', commandName: 'bold' });
    expect(buttonOf(el).getAttribute('type')).toBe('button');
    expect(buttonOf(el).querySelector('dile-icon')).toBeTruthy();
  });

  it('gives the button a translated name and a tooltip with the shortcut', async () => {
    const el = await renderItem({ icon: '<svg></svg>', commandName: 'bold', shortcut: 'Mod-b' });
    expect(buttonOf(el).getAttribute('aria-label')).toBe('Bold');
    expect(buttonOf(el).getAttribute('title')).toBe(`Bold (${formatShortcut('Mod-b')})`);
  });

  it('translates the name to the language', async () => {
    document.body.innerHTML = '<dile-editor-toolbar-item language="es"></dile-editor-toolbar-item>';
    const el = document.body.querySelector('dile-editor-toolbar-item');
    el.item = { icon: '<svg></svg>', commandName: 'italic' };
    await el.updateComplete;
    await vi.waitFor(() => expect(el.translations.bold).toBeTruthy());
    await el.updateComplete;
    expect(buttonOf(el).getAttribute('aria-label')).toBe('Cursiva');
  });

  it('passes the resolved language to dialogTemplate when it has no language', async () => {
    document.body.innerHTML = '<div lang="fr"><dile-editor-toolbar-item></dile-editor-toolbar-item></div>';
    const el = document.body.querySelector('dile-editor-toolbar-item');
    const languages = [];
    el.item = { icon: '<svg></svg>', commandName: 'image', dialog: 'imageDialog', dialogTemplate: (language) => { languages.push(language); return ''; } };
    await el.updateComplete;
    expect(languages.at(-1)).toBe('fr');
    el.language = 'es';
    await el.updateComplete;
    expect(languages.at(-1)).toBe('es');
  });

  it('uses the label of the item, or its commandName when there is no translation', async () => {
    let el = await renderItem({ icon: '<svg></svg>', commandName: 'custom', label: 'undo' });
    expect(buttonOf(el).getAttribute('aria-label')).toBe('Undo');
    el = await renderItem({ icon: '<svg></svg>', commandName: 'custom', label: 'My command' });
    expect(buttonOf(el).getAttribute('aria-label')).toBe('My command');
    el = await renderItem({ icon: '<svg></svg>', commandName: 'custom' });
    expect(buttonOf(el).getAttribute('aria-label')).toBe('custom');
  });

  it('sets aria-disabled when the command does not apply', async () => {
    let el = await renderItem({ icon: '<svg></svg>', commandName: 'bold' }, false);
    expect(buttonOf(el).getAttribute('aria-disabled')).toBe('true');
    el = await renderItem({ icon: '<svg></svg>', commandName: 'bold' }, true);
    expect(buttonOf(el).getAttribute('aria-disabled')).toBe('false');
  });

  it('sets aria-pressed only on toggle commands', async () => {
    let el = await renderItem({ icon: '<svg></svg>', commandName: 'undo' }, true);
    expect(buttonOf(el).hasAttribute('aria-pressed')).toBe(false);
    el = await renderItem({ icon: '<svg></svg>', commandName: 'bold' }, true, false);
    expect(buttonOf(el).getAttribute('aria-pressed')).toBe('false');
    el = await renderItem({ icon: '<svg></svg>', commandName: 'bold' }, true, true);
    expect(buttonOf(el).getAttribute('aria-pressed')).toBe('true');
  });

  it('dispatches dile-toolbar-command when enabled and clicked', async () => {
    const el = await renderItem({ icon: '<svg></svg>', commandName: 'bold' }, true);
    let detail = null;
    el.addEventListener('dile-toolbar-command', (e) => { detail = e.detail; });

    buttonOf(el).click();

    expect(detail.item.commandName).toBe('bold');
  });

  it('does not dispatch dile-toolbar-command when disabled', async () => {
    const el = await renderItem({ icon: '<svg></svg>', commandName: 'bold' }, false);
    let fired = false;
    el.addEventListener('dile-toolbar-command', () => { fired = true; });

    buttonOf(el).click();

    expect(fired).toBe(false);
  });

  it('renders the tabindex given by the toolbar', async () => {
    const el = await renderItem({ icon: '<svg></svg>', commandName: 'bold' }, true);
    expect(buttonOf(el).getAttribute('tabindex')).toBe('-1');
    el.rovingTabIndex = 0;
    await el.updateComplete;
    expect(buttonOf(el).getAttribute('tabindex')).toBe('0');
  });
});

describe('formatShortcut', () => {
  it('formats ProseMirror key bindings', () => {
    expect(formatShortcut('Mod-b', false)).toBe('Ctrl+B');
    expect(formatShortcut('Shift-Mod-z', false)).toBe('Shift+Ctrl+Z');
    expect(formatShortcut('Mod-[', false)).toBe('Ctrl+[');
    expect(formatShortcut('Mod-b', true)).toBe('⌘+B');
    expect(formatShortcut(undefined)).toBe('');
  });
});

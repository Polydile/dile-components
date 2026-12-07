import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { html } from 'lit';
import { TextSelection } from 'prosemirror-state';
import { schema, defaultMarkdownSerializer } from 'prosemirror-markdown';
import { editIcon } from '@dile/icons';
import './dile-editor-markdown.js';
import '../editor.js';
import { defaultToolbarConfig } from './defaultToolbarConfig.js';
import { ToolbarImage } from './prosemirror/toolbar-item.js';
import { buildKeymap } from './prosemirror/keymap.js';
import { translationService } from './translationService.js';
import { translations as en } from './i18n/en.js';

describe('dile-editor-markdown architecture', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  function waitForEvent(el, eventName) {
    return new Promise((resolve) => {
      el.addEventListener(eventName, (e) => resolve(e), { once: true });
    });
  }

  async function renderEditor({ content = '', additionalCommands = {}, ...props } = {}) {
    document.body.innerHTML = '<style>.ProseMirror { white-space: pre-wrap; }</style><dile-editor-markdown></dile-editor-markdown>';
    const el = document.body.querySelector('dile-editor-markdown');
    el._menuConfig = { ...defaultToolbarConfig };
    el.additionalCommands = additionalCommands;
    Object.assign(el, props);
    await waitForEvent(el, 'dile-editor-markdown-initialized');
    await el.updateComplete;
    await settle(el);
    if (content) {
      el.updateEditorContent(content);
    }
    return el;
  }

  function toolbarOf(el) {
    return el.querySelector('dile-editor-toolbar');
  }

  async function settle(el) {
    const toolbar = toolbarOf(el);
    await toolbar.updateComplete;
    await Promise.all([...toolbar.shadowRoot.querySelectorAll('dile-editor-toolbar-item')].map(i => i.updateComplete));
  }

  function findTextPos(view, text) {
    let from = null;
    view.state.doc.descendants((node, pos) => {
      if (from === null && node.isText && node.text.includes(text)) {
        from = pos + node.text.indexOf(text);
      }
    });
    return from;
  }

  function selectText(view, text) {
    const from = findTextPos(view, text);
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, from, from + text.length)));
  }

  describe('change events and serialization', () => {
    it('does not dispatch dile-editor-change for selection changes', async () => {
      const el = await renderEditor({ content: 'hello **world**' });
      const changes = [];
      el.addEventListener('dile-editor-change', (e) => changes.push(e.detail.content));

      selectText(el.view, 'hello');
      expect(changes).toEqual([]);

      el.view.dispatch(el.view.state.tr.insertText('bye'));
      expect(changes).toEqual(['bye **world**']);
    });

    it('updates the toolbar state on selection changes', async () => {
      const el = await renderEditor({ content: 'hello **world**' });
      const bold = toolbarOf(el).getItemElement('bold');

      selectText(el.view, 'world');
      await settle(el);
      expect(bold.button.getAttribute('aria-pressed')).toBe('true');

      selectText(el.view, 'hello');
      await settle(el);
      expect(bold.button.getAttribute('aria-pressed')).toBe('false');
    });

    it('only serializes the Markdown again when the document changes', async () => {
      const el = await renderEditor({ content: 'some text' });
      const serialize = vi.spyOn(defaultMarkdownSerializer, 'serialize');

      expect(el.editorMarkdown).toBe('some text');
      expect(el.editorMarkdown).toBe('some text');
      selectText(el.view, 'some');
      expect(el.editorMarkdown).toBe('some text');
      expect(serialize).toHaveBeenCalledTimes(1);

      el.view.dispatch(el.view.state.tr.insertText('other'));
      expect(el.editorMarkdown).toBe('other text');
      expect(serialize).toHaveBeenCalledTimes(2);
    });

    it('keeps value, element-changed and the textarea of dile-editor in sync with each edit', async () => {
      document.body.innerHTML = '<dile-editor name="body"></dile-editor>';
      const editor = document.body.querySelector('dile-editor');
      await editor.updateComplete;
      await vi.waitFor(() => expect(editor.initialized).toBe(true));
      const changes = [];
      editor.addEventListener('element-changed', (e) => changes.push(e.detail.value));

      editor.editor.view.dispatch(editor.editor.view.state.tr.insertText('typed'));
      expect(editor.value).toBe('typed');
      await editor.updateComplete;
      expect(changes).toEqual(['typed']);
      expect(editor.shadowRoot.getElementById('eltextarea').value).toBe('typed');
    });
  });

  describe('toolbar rendered by the editor', () => {
    it('binds the language and the hidden state to the toolbar', async () => {
      const el = await renderEditor({ language: 'es' });
      const toolbar = toolbarOf(el);
      expect(toolbar.language).toBe('es');
      expect(toolbar.hidden).toBe(false);

      el.readonly = true;
      await el.updateComplete;
      expect(toolbar.hidden).toBe(true);
      el.readonly = false;
      el.language = 'fr';
      await el.updateComplete;
      expect(toolbar.hidden).toBe(false);
      expect(toolbar.language).toBe('fr');
      await vi.waitFor(() => expect(toolbar.getAttribute('aria-label')).toBe('Mise en forme'));
    });

    it('renders one link dialog and one image dialog for the whole toolbar', async () => {
      const el = await renderEditor();
      const toolbar = toolbarOf(el);
      expect(toolbar.shadowRoot.querySelectorAll('dile-editor-link-dialog').length).toBe(1);
      expect(toolbar.shadowRoot.querySelectorAll('dile-editor-image-dialog').length).toBe(1);
      const items = [...toolbar.shadowRoot.querySelectorAll('dile-editor-toolbar-item')];
      items.forEach(item => {
        expect(item.shadowRoot.querySelector('dile-editor-link-dialog, dile-editor-image-dialog')).toBeNull();
      });
    });

    it('gives the same styles to the link and image dialogs', async () => {
      const el = await renderEditor();
      const toolbar = toolbarOf(el);
      const dialogs = [toolbar.getDialog('linkDialog'), toolbar.getDialog('imageDialog')];
      const styleOf = (dialog) => {
        const host = getComputedStyle(dialog);
        const grid = getComputedStyle(dialog.shadowRoot.querySelector('.grid'));
        return ['--dile-menu-overlay-padding', '--dile-button-padding-y', '--dile-button-font-size', '--dile-button-border-width']
          .map(name => host.getPropertyValue(name).trim())
          .concat([grid.display, grid.columnGap, grid.rowGap]);
      };
      expect(styleOf(dialogs[0])).toEqual(['0.5rem', '0.15rem', '0.8rem', '2px', 'grid', '12.8px', '6.4px']);
      expect(styleOf(dialogs[1])).toEqual(styleOf(dialogs[0]));
    });

    it('opens the shared image dialog from the image button and inserts the image', async () => {
      const el = await renderEditor({ content: 'pic' });
      el.focus();
      const dialog = toolbarOf(el).getDialog('imageDialog');
      const ready = waitForEvent(dialog.menu, 'dile-overlay-ready');

      toolbarOf(el).getItemElement('image').button.click();
      await ready;
      await userEvent.keyboard('https://example.com/a.png{Enter}');

      expect(el.editorMarkdown).toContain('![](https://example.com/a.png)');
      expect(el.view.hasFocus()).toBe(true);
    });

    it('opens the dialog of a custom item with its own dialogTemplate', async () => {
      const customImage = new ToolbarImage({
        commandName: 'customImage',
        icon: editIcon,
        dialogTemplate: (language) => html`<dile-editor-image-dialog language="${language}" id="imageDialog"></dile-editor-image-dialog>`,
      });
      const el = await renderEditor({ content: 'pic', additionalCommands: { toolbarItems: [customImage] } });
      const item = toolbarOf(el).getItemElement('customImage');
      const ownDialog = item.shadowRoot.getElementById('imageDialog');
      const shared = toolbarOf(el).getDialog('imageDialog');
      const open = vi.spyOn(ownDialog, 'open');
      const sharedOpen = vi.spyOn(shared, 'open');

      item.button.click();
      expect(open).toHaveBeenCalledWith(el.view);
      expect(sharedOpen).not.toHaveBeenCalled();
      ownDialog.close();

      // Accepting the own dialog inserts the image, as before
      ownDialog.srcInput.value = 'https://example.com/b.png';
      ownDialog.onUrlInput();
      ownDialog.accept();
      expect(el.editorMarkdown).toContain('![](https://example.com/b.png)');
    });

    it('opens the shared image dialog from a custom ToolbarImage without dialogTemplate', async () => {
      const customImage = new ToolbarImage({ commandName: 'customImage', icon: editIcon });
      const el = await renderEditor({ additionalCommands: { toolbarItems: [customImage] } });
      const shared = toolbarOf(el).getDialog('imageDialog');
      const open = vi.spyOn(shared, 'open');

      toolbarOf(el).getItemElement('customImage').button.click();
      expect(open).toHaveBeenCalledWith(el.view);
      shared.close();
    });
  });

  describe('keymap', () => {
    it('binds the documented shortcuts', () => {
      const keys = buildKeymap(schema);
      ['Mod-b', 'Mod-i', 'Mod-`', 'Mod-z', 'Shift-Mod-z', 'Shift-Ctrl-8', 'Shift-Ctrl-9', 'Mod-[', 'Mod-]',
        'Shift-Ctrl-0', 'Shift-Ctrl-\\', 'Shift-Ctrl-1', 'Shift-Ctrl-6', 'Mod-_', 'Shift-Enter', 'Mod-Enter', 'Enter', 'Backspace']
        .forEach(key => expect(typeof keys[key], key).toBe('function'));
    });

    it('turns a paragraph into a heading with Shift-Ctrl-2', async () => {
      const el = await renderEditor({ content: 'title' });
      el.focus();
      await userEvent.keyboard('{Shift>}{Control>}2{/Control}{/Shift}');
      expect(el.editorMarkdown).toBe('## title');
    });
  });

  describe('languages', () => {
    it('has every key of the English translations in each language', async () => {
      for (const language of ['es', 'ca', 'fr', 'de']) {
        const { translations } = await import(`./i18n/${language}.js`);
        expect(Object.keys(translations).sort(), language).toEqual(Object.keys(en).sort());
      }
    });

    it('falls back to English for unknown languages', async () => {
      const warn = vi.spyOn(console, 'warn');
      const translations = await translationService.loadTranslations('xx');
      expect(translations).toEqual(en);
      expect(warn).not.toHaveBeenCalled();
    });
  });
});

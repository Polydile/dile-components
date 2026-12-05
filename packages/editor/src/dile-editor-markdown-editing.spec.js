import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { TextSelection } from 'prosemirror-state';
import { GapCursor } from 'prosemirror-gapcursor';
import { schema } from 'prosemirror-markdown';
import './dile-editor-markdown.js';
import { defaultToolbarConfig } from './defaultToolbarConfig.js';
import { setLinkCommand, removeLinkCommand, getLinkDialogContext } from './prosemirror/link-commands.js';

describe('dile-editor-markdown editing features', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function waitForEvent(el, eventName) {
    return new Promise((resolve) => {
      el.addEventListener(eventName, (e) => resolve(e), { once: true });
    });
  }

  async function renderEditor({ menuConfig = {}, content = '', ...props } = {}) {
    // dile-editor gives this style to the surface: without it Chrome types trailing spaces as &nbsp;
    document.body.innerHTML = '<style>.ProseMirror { white-space: pre-wrap; }</style><dile-editor-markdown></dile-editor-markdown>';
    const el = document.body.querySelector('dile-editor-markdown');
    el._menuConfig = { ...defaultToolbarConfig, ...menuConfig };
    el.additionalCommands = {};
    Object.assign(el, props);
    await waitForEvent(el, 'dile-editor-markdown-initialized');
    await el.updateComplete;
    await toolbarOf(el).updateComplete;
    if (content) {
      el.updateEditorContent(content);
    }
    return el;
  }

  function toolbarOf(el) {
    return el.querySelector('dile-editor-toolbar');
  }

  function toolbarItem(el, commandName) {
    return [...toolbarOf(el).shadowRoot.querySelectorAll('dile-editor-toolbar-item')]
      .find(item => item.item.commandName === commandName);
  }

  async function settle(el) {
    const toolbar = toolbarOf(el);
    await toolbar.updateComplete;
    await Promise.all([...toolbar.shadowRoot.querySelectorAll('dile-editor-toolbar-item')].map(i => i.updateComplete));
  }

  async function clickToolbarItem(el, commandName) {
    await settle(el);
    toolbarItem(el, commandName).shadowRoot.querySelector('button').click();
    await settle(el);
  }

  function findTextPos(view, text) {
    let from = null;
    view.state.doc.descendants((node, pos) => {
      if (from === null && node.isText && node.text.includes(text)) {
        from = pos + node.text.indexOf(text);
      }
    });
    if (from === null) throw new Error(`"${text}" not found`);
    return from;
  }

  function placeCursor(view, text, offset = 0) {
    const pos = findTextPos(view, text) + offset;
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos)));
  }

  function selectText(view, text) {
    const from = findTextPos(view, text);
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, from, from + text.length)));
  }

  async function typeIn(el, text) {
    el.focus();
    await userEvent.keyboard(text);
  }

  function imageFile(name = 'photo.png', type = 'image/png') {
    return new File([new Uint8Array([137, 80, 78, 71])], name, { type });
  }

  function pasteFiles(el, files) {
    const data = new DataTransfer();
    files.forEach(file => data.items.add(file));
    const event = new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true });
    el.view.dom.dispatchEvent(event);
    return event;
  }

  describe('markdown input rules', () => {
    it('turns # at the start of a block into a heading of its level', async () => {
      const el = await renderEditor();
      await typeIn(el, '## Title');
      expect(el.view.state.doc.firstChild.type.name).toBe('heading');
      expect(el.view.state.doc.firstChild.attrs.level).toBe(2);
      expect(el.editorMarkdown).toBe('## Title');
    });

    it('creates bulleted and numbered lists, blockquotes and code blocks', async () => {
      const el = await renderEditor();
      await typeIn(el, '- one');
      expect(el.editorMarkdown).toBe('* one');

      el.updateEditorContent('');
      await typeIn(el, '1. first');
      expect(el.editorMarkdown).toBe('1. first');

      el.updateEditorContent('');
      await typeIn(el, '> quoted');
      expect(el.editorMarkdown).toBe('> quoted');

      el.updateEditorContent('');
      await typeIn(el, '```code');
      expect(el.view.state.doc.firstChild.type.name).toBe('code_block');
    });

    it('applies bold, italic and inline code marks around text', async () => {
      const el = await renderEditor();
      await typeIn(el, 'a **strong** b *em* c `code` d');
      expect(el.editorMarkdown).toBe('a **strong** b *em* c `code` d');
      const marks = [];
      el.view.state.doc.descendants(node => {
        if (node.isText && node.marks.length) marks.push(`${node.text}:${node.marks[0].type.name}`);
      });
      expect(marks).toEqual(['strong:strong', 'em:em', 'code:code']);
    });

    it('does not apply underscore rules inside words', async () => {
      const el = await renderEditor();
      await typeIn(el, 'snake_case_name and _em_');
      const marked = [];
      el.view.state.doc.descendants(node => {
        if (node.isText && node.marks.length) marked.push(node.text);
      });
      expect(marked).toEqual(['em']);
    });

    it('undoes the rule with Backspace right after it', async () => {
      const el = await renderEditor();
      await typeIn(el, '# ');
      expect(el.view.state.doc.firstChild.type.name).toBe('heading');
      await userEvent.keyboard('{Backspace}');
      expect(el.view.state.doc.firstChild.type.name).toBe('paragraph');
      expect(el.view.state.doc.textContent).toBe('# ');
    });

    it('does not apply the rules of the disabled toolbar options', async () => {
      const el = await renderEditor({ menuConfig: { h1: false, bold: false, unordered_list: false } });
      await typeIn(el, '# x');
      expect(el.view.state.doc.firstChild.type.name).toBe('paragraph');

      el.updateEditorContent('');
      await typeIn(el, '## y');
      expect(el.view.state.doc.firstChild.type.name).toBe('heading');

      el.updateEditorContent('');
      await typeIn(el, '- **b**');
      expect(el.view.state.doc.firstChild.type.name).toBe('paragraph');
      expect(el.view.state.doc.textContent).toBe('- **b**');
    });

    it('follows changes of the toolbar config after initialization', async () => {
      const el = await renderEditor();
      el._menuConfig = { ...defaultToolbarConfig, blockquote: false };
      await el.updateComplete;
      await typeIn(el, '> no');
      expect(el.view.state.doc.firstChild.type.name).toBe('paragraph');
    });

    it('keeps the undo history when the toolbar config changes', async () => {
      const el = await renderEditor();
      await typeIn(el, 'abc');
      el._menuConfig = { ...defaultToolbarConfig, h2: false };
      await el.updateComplete;
      await settle(el);
      expect(toolbarItem(el, 'undo').enabled).toBe(true);
    });

    it('does not apply the rules inside code blocks', async () => {
      const el = await renderEditor({ content: '```\n\n```' });
      el.view.dispatch(el.view.state.tr.setSelection(TextSelection.create(el.view.state.doc, 1)));
      await typeIn(el, '**x** # ');
      expect(el.view.state.doc.firstChild.type.name).toBe('code_block');
      expect(el.view.state.doc.textContent).toBe('**x** # ');
    });
  });

  describe('new toolbar items', () => {
    it('renders blockquote, horizontal rule and indent items, and h5 / h6 in the block selector', async () => {
      const el = await renderEditor();
      await settle(el);
      expect(toolbarItem(el, 'blockquote')).toBeTruthy();
      expect(toolbarItem(el, 'horizontal_rule')).toBeTruthy();
      expect(toolbarItem(el, 'sink')).toBeTruthy();
      expect(toolbarItem(el, 'blockquote').button.getAttribute('aria-label')).toBe('Quote');
      expect(toolbarItem(el, 'sink').button.getAttribute('title')).toMatch(/^Increase indent \(/);
      const options = [...toolbarOf(el).shadowRoot.querySelectorAll('#blockselect option')].map(o => o.value);
      expect(options).toContain('h5');
      expect(options).toContain('h6');
    });

    it('hides the new items disabled in the config', async () => {
      const el = await renderEditor({ menuConfig: { blockquote: false, horizontal_rule: false, sink: false, h5: false, h6: false } });
      await settle(el);
      expect(toolbarItem(el, 'blockquote')).toBeFalsy();
      expect(toolbarItem(el, 'horizontal_rule')).toBeFalsy();
      expect(toolbarItem(el, 'sink')).toBeFalsy();
      const options = [...toolbarOf(el).shadowRoot.querySelectorAll('#blockselect option')].map(o => o.value);
      expect(options).not.toContain('h5');
    });

    it('wraps the paragraph in a blockquote', async () => {
      const el = await renderEditor({ content: 'quote me' });
      placeCursor(el.view, 'quote', 1);
      await clickToolbarItem(el, 'blockquote');
      expect(el.editorMarkdown).toBe('> quote me');
    });

    it('toggles the blockquote: the pressed button moves the paragraph out of it', async () => {
      const el = await renderEditor({ content: 'quote me' });
      placeCursor(el.view, 'quote', 1);
      await settle(el);
      expect(toolbarItem(el, 'blockquote').button.getAttribute('aria-pressed')).toBe('false');

      await clickToolbarItem(el, 'blockquote');
      expect(el.editorMarkdown).toBe('> quote me');
      expect(toolbarItem(el, 'blockquote').button.getAttribute('aria-pressed')).toBe('true');

      await clickToolbarItem(el, 'blockquote');
      expect(el.editorMarkdown).toBe('quote me');
      expect(toolbarItem(el, 'blockquote').button.getAttribute('aria-pressed')).toBe('false');
    });

    it('moves only the selected paragraph out of a longer blockquote', async () => {
      const el = await renderEditor({ content: '> one\n>\n> two\n>\n> three' });
      placeCursor(el.view, 'two', 1);
      await clickToolbarItem(el, 'blockquote');
      expect(el.editorMarkdown).toBe('> one\n\ntwo\n\n> three');
    });

    it('toggles the blockquote with Ctrl->', async () => {
      const el = await renderEditor({ content: 'quote me' });
      el.focus();
      placeCursor(el.view, 'quote', 1);
      await userEvent.keyboard('{Control>}{Shift>}>{/Shift}{/Control}');
      expect(el.editorMarkdown).toBe('> quote me');
      await userEvent.keyboard('{Control>}{Shift>}>{/Shift}{/Control}');
      expect(el.editorMarkdown).toBe('quote me');
    });

    it('does not quote with Ctrl-> when the blockquote option is disabled', async () => {
      const el = await renderEditor({ content: 'quote me', menuConfig: { blockquote: false } });
      el.focus();
      placeCursor(el.view, 'quote', 1);
      await userEvent.keyboard('{Control>}{Shift>}>{/Shift}{/Control}');
      expect(el.editorMarkdown).toBe('quote me');
    });

    describe('shortcuts of disabled toolbar options', () => {
      const mod = /Mac|iP(hone|[oa]d)/.test(navigator.platform) ? 'Meta' : 'Control';

      async function press(el, keys) {
        el.focus();
        await userEvent.keyboard(keys);
      }

      it('does not apply bold or italic with Mod-b / Mod-i when they are disabled', async () => {
        const el = await renderEditor({ content: 'hello world', menuConfig: { bold: false, italic: false } });
        el.focus();
        selectText(el.view, 'world');
        await press(el, `{${mod}>}b{/${mod}}`);
        await press(el, `{${mod}>}i{/${mod}}`);
        expect(el.editorMarkdown).toBe('hello world');
        expect(el.view.dom.querySelector('b, strong, i, em')).toBeNull();
      });

      it('does not change the block type with the shortcuts of disabled options', async () => {
        const el = await renderEditor({ content: 'Title', menuConfig: { h1: false, code: false, unordered_list: false } });
        el.focus();
        placeCursor(el.view, 'Title', 1);
        await press(el, '{Control>}{Shift>}1{/Shift}{/Control}');
        await press(el, '{Control>}{Shift>}8{/Shift}{/Control}');
        expect(el.editorMarkdown).toBe('Title');

        await press(el, '{Control>}{Shift>}2{/Shift}{/Control}');
        expect(el.editorMarkdown).toBe('## Title');
      });

      it('does not indent list items with Tab or Mod-] when sink is disabled', async () => {
        const el = await renderEditor({ content: '* one\n* two', menuConfig: { sink: false } });
        el.focus();
        placeCursor(el.view, 'two', 1);
        await press(el, `{${mod}>}]{/${mod}}`);
        expect(el.editorMarkdown).toBe('* one\n* two');
        el.focus();
        placeCursor(el.view, 'two', 1);
        await press(el, '{Tab}');
        expect(el.editorMarkdown).toBe('* one\n* two');
      });

      it('keeps undo and redo shortcuts when their buttons are disabled', async () => {
        const el = await renderEditor({ menuConfig: { undo: false, redo: false } });
        await typeIn(el, 'typed');
        await press(el, `{${mod}>}z{/${mod}}`);
        expect(el.editorMarkdown).toBe('');
      });

      it('applies config changes after initialization to the shortcuts', async () => {
        const el = await renderEditor({ content: 'hello world' });
        el._menuConfig = { ...defaultToolbarConfig, bold: false };
        await el.updateComplete;
        el.focus();
        selectText(el.view, 'world');
        await press(el, `{${mod}>}b{/${mod}}`);
        expect(el.editorMarkdown).toBe('hello world');

        el._menuConfig = { ...defaultToolbarConfig };
        await el.updateComplete;
        el.focus();
        selectText(el.view, 'world');
        await press(el, `{${mod}>}b{/${mod}}`);
        expect(el.editorMarkdown).toBe('hello **world**');
      });
    });

    it('inserts a horizontal rule', async () => {
      const el = await renderEditor({ content: 'before' });
      placeCursor(el.view, 'before', 6);
      await clickToolbarItem(el, 'horizontal_rule');
      expect(el.view.state.doc.child(1).type.name).toBe('horizontal_rule');
      expect(el.editorMarkdown).toContain('---');
    });

    it('indents a list item with the sink item, only when it can', async () => {
      const el = await renderEditor({ content: '* one\n* two' });
      placeCursor(el.view, 'one', 1);
      await settle(el);
      expect(toolbarItem(el, 'sink').enabled).toBe(false);

      placeCursor(el.view, 'two', 1);
      await settle(el);
      expect(toolbarItem(el, 'sink').enabled).toBe(true);
      await clickToolbarItem(el, 'sink');
      expect(el.editorMarkdown).toBe('* one\n  * two');
    });

    it('indents and outdents list items with Tab and Shift-Tab', async () => {
      const el = await renderEditor({ content: '* one\n* two' });
      el.focus();
      placeCursor(el.view, 'two', 1);
      await userEvent.keyboard('{Tab}');
      expect(el.editorMarkdown).toBe('* one\n  * two');
      expect(el.view.hasFocus()).toBe(true);

      await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
      expect(el.editorMarkdown).toBe('* one\n* two');
    });

    it('does not handle Tab outside lists, so the focus can leave the editor', async () => {
      const el = await renderEditor({ content: 'text' });
      el.focus();
      placeCursor(el.view, 'text', 1);
      const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      el.view.dom.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
      expect(el.editorMarkdown).toBe('text');
    });
  });

  describe('links', () => {
    it('inserts a link with its text at the cursor', async () => {
      const el = await renderEditor({ content: 'go here' });
      placeCursor(el.view, 'here');
      setLinkCommand({ href: 'https://example.com', text: 'Example' })(el.view.state, el.view.dispatch);
      expect(el.editorMarkdown).toBe('go [Example](https://example.com)here');
    });

    it('uses the URL as text when the inserted link has no text', async () => {
      const el = await renderEditor({ content: 'go' });
      placeCursor(el.view, 'go', 2);
      setLinkCommand({ href: 'https://example.com' })(el.view.state, el.view.dispatch);
      expect(el.view.state.doc.textContent).toBe('gohttps://example.com');
      expect(el.view.state.doc.firstChild.lastChild.marks[0].attrs.href).toBe('https://example.com');
    });

    it('edits the link at the cursor', async () => {
      const el = await renderEditor({ content: 'see [docs](https://old.example.com "Old") now' });
      placeCursor(el.view, 'docs', 2);
      expect(getLinkDialogContext(el.view.state)).toEqual({
        mode: 'edit', href: 'https://old.example.com', title: 'Old', text: 'docs',
      });
      setLinkCommand({ href: 'https://new.example.com', title: '' })(el.view.state, el.view.dispatch);
      expect(el.editorMarkdown).toBe('see [docs](https://new.example.com) now');

      placeCursor(el.view, 'docs', 1);
      setLinkCommand({ href: 'https://new.example.com', text: 'the docs' })(el.view.state, el.view.dispatch);
      expect(el.editorMarkdown).toBe('see [the docs](https://new.example.com) now');
    });

    it('rejects unsafe URLs', async () => {
      const el = await renderEditor({ content: 'click me' });
      selectText(el.view, 'me');
      const applied = setLinkCommand({ href: 'javascript:alert(1)' })(el.view.state, el.view.dispatch);
      expect(applied).toBe(false);
      expect(el.editorMarkdown).toBe('click me');
    });

    it('removes the whole link at the cursor without selecting it', async () => {
      const el = await renderEditor({ content: 'go [here](https://example.com) now' });
      placeCursor(el.view, 'here', 2);
      removeLinkCommand(el.view.state, el.view.dispatch);
      expect(el.editorMarkdown).toBe('go here now');
    });

    it('opens the dialog with the link fields to edit it from the toolbar', async () => {
      const el = await renderEditor({ content: 'see [docs](https://example.com "Docs")' });
      placeCursor(el.view, 'docs', 2);
      await settle(el);
      const dialog = toolbarOf(el).getDialog('linkDialog');
      dialog.open(el.view);
      await dialog.updateComplete;
      expect(dialog.urlInput.value).toBe('https://example.com');
      expect(dialog.titleInput.value).toBe('Docs');
      expect(dialog.textInput.value).toBe('docs');
      expect(dialog.textInput.hidden).toBe(false);
      expect(dialog.menu.getAttribute('panelLabel')).toBe('Edit link');

      dialog.urlInput.value = 'https://example.org';
      dialog.accept();
      expect(el.editorMarkdown).toBe('see [docs](https://example.org "Docs")');
    });

    it('hides the text field when the link is applied to selected text', async () => {
      const el = await renderEditor({ content: 'go here' });
      selectText(el.view, 'here');
      await settle(el);
      const dialog = toolbarOf(el).getDialog('linkDialog');
      dialog.open(el.view);
      expect(dialog.textInput.hidden).toBe(true);
      dialog.close();
    });

    it('keeps the selected text highlighted while the link dialog has the focus', async () => {
      const el = await renderEditor({ content: 'hola mundo bonito' });
      el.focus();
      selectText(el.view, 'mundo');
      await clickToolbarItem(el, 'link');
      const dialog = toolbarOf(el).getDialog('linkDialog');
      await vi.waitFor(() => expect(dialog.shadowRoot.activeElement).toBe(dialog.urlInput));

      const highlighted = el.view.dom.querySelectorAll('.selection-highlight');
      expect([...highlighted].map(node => node.textContent).join('')).toBe('mundo');
      expect(el.view.state.selection.from).toBe(findTextPos(el.view, 'mundo'));

      dialog.urlInput.value = 'https://example.com';
      dialog.accept();
      await vi.waitFor(() => expect(el.view.dom.querySelector('.selection-highlight')).toBeNull());
      expect(el.editorMarkdown).toBe('hola [mundo](https://example.com) bonito');
    });

    it('removes the highlight when the link dialog is cancelled', async () => {
      const el = await renderEditor({ content: 'hola mundo' });
      selectText(el.view, 'mundo');
      await settle(el);
      const dialog = toolbarOf(el).getDialog('linkDialog');
      dialog.open(el.view);
      expect(el.view.dom.querySelector('.selection-highlight')).not.toBeNull();

      dialog.close();
      await vi.waitFor(() => expect(el.view.dom.querySelector('.selection-highlight')).toBeNull());
      expect(el.editorMarkdown).toBe('hola mundo');
    });

    it('opens the link dialog with Mod-k', async () => {
      const el = await renderEditor({ content: 'hola mundo' });
      el.focus();
      selectText(el.view, 'mundo');
      await settle(el);
      const mod = /Mac|iP(hone|[oa]d)/.test(navigator.platform) ? 'Meta' : 'Control';
      await userEvent.keyboard(`{${mod}>}k{/${mod}}`);

      const dialog = toolbarOf(el).getDialog('linkDialog');
      await vi.waitFor(() => expect(dialog.shadowRoot.activeElement).toBe(dialog.urlInput));
      expect(dialog.textInput.hidden).toBe(true);
      expect(toolbarItem(el, 'link').button.getAttribute('title')).toMatch(/\+K\)$/);

      dialog.urlInput.value = 'https://example.com';
      dialog.accept();
      expect(el.editorMarkdown).toBe('hola [mundo](https://example.com)');
    });

    it('does not open the link dialog with Mod-k when links are disabled or the editor is readonly', async () => {
      const el = await renderEditor({ content: 'hola', menuConfig: { link: false } });
      expect(el.openLinkDialog()).toBe(false);

      const readonly = await renderEditor({ content: 'hola', readonly: true });
      expect(readonly.openLinkDialog()).toBe(false);
    });

    it('inserts a link with the text of the dialog when nothing is selected', async () => {
      const el = await renderEditor({ content: 'go' });
      placeCursor(el.view, 'go', 2);
      await settle(el);
      const dialog = toolbarOf(el).getDialog('linkDialog');
      dialog.open(el.view);
      expect(dialog.textInput.hidden).toBe(false);
      dialog.urlInput.value = 'https://example.com';
      dialog.textInput.value = 'Example';
      dialog.accept();
      expect(el.editorMarkdown).toBe('go[Example](https://example.com)');
    });
  });

  describe('paste and drop', () => {
    it('pastes plain text as it is by default', async () => {
      const el = await renderEditor();
      el.focus();
      el.view.pasteText('**bold** and\n\n- item');
      expect(el.view.state.doc.firstChild.textContent).toBe('**bold** and');
    });

    it('parses pasted plain text as Markdown with pasteMarkdown', async () => {
      const el = await renderEditor({ pasteMarkdown: true, content: 'start' });
      placeCursor(el.view, 'start', 5);
      el.view.pasteText('**bold** text');
      expect(el.editorMarkdown).toBe('start**bold** text');

      el.updateEditorContent('');
      el.view.pasteText('# Title\n\n- one\n- two');
      expect(el.editorMarkdown).toBe('# Title\n\n* one\n* two');
    });

    it('pastes plain text inside code blocks without parsing it', async () => {
      const el = await renderEditor({ pasteMarkdown: true, content: '```\n\n```' });
      el.view.dispatch(el.view.state.tr.setSelection(TextSelection.create(el.view.state.doc, 1)));
      el.view.pasteText('**not bold**');
      expect(el.view.state.doc.firstChild.type.name).toBe('code_block');
      expect(el.view.state.doc.textContent).toBe('**not bold**');
    });

    it('ignores pasted image files without an imageUploader', async () => {
      const el = await renderEditor({ content: 'text' });
      const event = pasteFiles(el, [imageFile()]);
      expect(event.defaultPrevented).toBe(false);
      expect(el.editorMarkdown).toBe('text');
    });

    it('uploads pasted image files and inserts them with the returned URL', async () => {
      let resolveUpload;
      const imageUploader = vi.fn(() => new Promise(resolve => { resolveUpload = resolve; }));
      const el = await renderEditor({ imageUploader, content: 'pic' });
      placeCursor(el.view, 'pic', 3);
      const uploadEvent = waitForEvent(el, 'dile-editor-image-upload');

      const event = pasteFiles(el, [imageFile('photo.png')]);
      expect(event.defaultPrevented).toBe(true);
      expect((await uploadEvent).detail.file.name).toBe('photo.png');
      await vi.waitFor(() => expect(imageUploader).toHaveBeenCalledTimes(1));
      expect(el.querySelector('.dile-editor-uploading')).toBeTruthy();

      resolveUpload({ src: 'https://cdn.example.com/photo.png', alt: 'Photo' });
      await vi.waitFor(() => expect(el.editorMarkdown).toBe('pic![Photo](https://cdn.example.com/photo.png)'));
      expect(el.querySelector('.dile-editor-uploading')).toBeFalsy();
    });

    it('keeps the place of the image while the user edits before it', async () => {
      let resolveUpload;
      const imageUploader = () => new Promise(resolve => { resolveUpload = resolve; });
      const el = await renderEditor({ imageUploader, content: 'ab' });
      placeCursor(el.view, 'ab', 2);
      pasteFiles(el, [imageFile()]);
      await vi.waitFor(() => expect(resolveUpload).toBeTypeOf('function'));
      el.view.dispatch(el.view.state.tr.insertText('XX', 2));
      resolveUpload('https://cdn.example.com/a.png');
      await vi.waitFor(() => expect(el.editorMarkdown).toBe('aXXb![](https://cdn.example.com/a.png)'));
    });

    it('does not upload when dile-editor-image-upload is cancelled', async () => {
      const imageUploader = vi.fn(async () => 'https://cdn.example.com/a.png');
      const el = await renderEditor({ imageUploader, content: 'text' });
      el.addEventListener('dile-editor-image-upload', e => e.preventDefault());
      placeCursor(el.view, 'text', 4);
      pasteFiles(el, [imageFile()]);
      await new Promise(resolve => setTimeout(resolve, 20));
      expect(imageUploader).not.toHaveBeenCalled();
      expect(el.editorMarkdown).toBe('text');
      expect(el.querySelector('.dile-editor-uploading')).toBeFalsy();
    });

    it('dispatches dile-editor-image-upload-error on failures and unsafe URLs', async () => {
      const el = await renderEditor({ imageUploader: async () => { throw new Error('Too big'); }, content: 'text' });
      placeCursor(el.view, 'text', 4);
      let errorEvent = waitForEvent(el, 'dile-editor-image-upload-error');
      pasteFiles(el, [imageFile()]);
      expect((await errorEvent).detail.error.message).toBe('Too big');

      el.imageUploader = async () => 'javascript:alert(1)';
      errorEvent = waitForEvent(el, 'dile-editor-image-upload-error');
      pasteFiles(el, [imageFile()]);
      await errorEvent;
      await vi.waitFor(() => expect(el.querySelector('.dile-editor-uploading')).toBeFalsy());
      expect(el.editorMarkdown).toBe('text');
    });

    it('does not upload while readonly', async () => {
      const imageUploader = vi.fn(async () => 'https://cdn.example.com/a.png');
      const el = await renderEditor({ imageUploader, readonly: true, content: 'text' });
      await el.updateComplete;
      pasteFiles(el, [imageFile()]);
      expect(imageUploader).not.toHaveBeenCalled();
    });

    it('uploads dropped image files at the drop position', async () => {
      const imageUploader = vi.fn(async () => 'https://cdn.example.com/drop.png');
      const el = await renderEditor({ imageUploader, content: 'dropped' });
      const coords = el.view.coordsAtPos(findTextPos(el.view, 'dropped') + 4);
      const data = new DataTransfer();
      data.items.add(imageFile());
      el.view.dom.dispatchEvent(new DragEvent('drop', {
        dataTransfer: data, clientX: coords.left + 1, clientY: (coords.top + coords.bottom) / 2, bubbles: true, cancelable: true,
      }));
      await vi.waitFor(() => expect(el.editorMarkdown).toBe('drop![](https://cdn.example.com/drop.png)ped'));
    });

    it('shows a drop cursor while dragging over the editor', async () => {
      const el = await renderEditor({ content: 'drag here' });
      const coords = el.view.coordsAtPos(findTextPos(el.view, 'here'));
      el.view.dom.dispatchEvent(new DragEvent('dragover', {
        dataTransfer: new DataTransfer(), clientX: coords.left, clientY: (coords.top + coords.bottom) / 2, bubbles: true, cancelable: true,
      }));
      expect(document.querySelector('.dile-editor-dropcursor')).toBeTruthy();
    });

    it('renders a gap cursor next to non text blocks', async () => {
      const el = await renderEditor({ content: '---' });
      el.focus();
      el.view.dispatch(el.view.state.tr.setSelection(new GapCursor(el.view.state.doc.resolve(0))));
      expect(el.querySelector('.ProseMirror-gapcursor')).toBeTruthy();
    });
  });

  describe('image dialog upload', () => {
    it('shows the file field only with an uploader, and fills the URL with the upload', async () => {
      const el = await renderEditor();
      await settle(el);
      const dialog = toolbarOf(el).getDialog('imageDialog');
      dialog.open(el.view);
      await dialog.updateComplete;
      expect(dialog.fileInput.hidden).toBe(true);
      dialog.close();

      el.imageUploader = async (file) => ({ src: `https://cdn.example.com/${file.name}`, alt: 'Uploaded' });
      dialog.open(el.view);
      await dialog.updateComplete;
      expect(dialog.fileInput.hidden).toBe(false);

      const data = new DataTransfer();
      data.items.add(imageFile('up.png'));
      dialog.fileInput.files = data.files;
      dialog.fileInput.dispatchEvent(new Event('change'));
      await vi.waitFor(() => expect(dialog.srcInput.value).toBe('https://cdn.example.com/up.png'));
      expect(dialog.altInput.value).toBe('Uploaded');
      dialog.accept();
      expect(el.view.state.doc.firstChild.firstChild.type).toBe(schema.nodes.image);
    });
  });
});

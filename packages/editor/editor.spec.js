import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { undo, closeHistory } from 'prosemirror-history';
import './editor.js';
import * as entry from './index.js';
import { ToolbarImage } from './index.js';

describe('dile-editor', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function waitFor(fn, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const start = Date.now();
      const check = () => {
        const result = fn();
        if (result) return resolve(result);
        if (Date.now() - start > timeout) return reject(new Error('waitFor timed out'));
        setTimeout(check, 20);
      };
      check();
    });
  }

  async function renderEditor(html = '<dile-editor></dile-editor>') {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    await waitFor(() => el.shadowRoot.querySelector('dile-editor-markdown .ProseMirror'));
    return el;
  }

  it('renders the view tabs and the markdown editor with its toolbar', async () => {
    const el = await renderEditor();

    expect(el.shadowRoot.querySelector('dile-tabs')).toBeTruthy();
    expect(el.shadowRoot.querySelector('dile-pages')).toBeTruthy();

    const markdownEditor = el.shadowRoot.querySelector('dile-editor-markdown');
    expect(markdownEditor.querySelector('dile-editor-toolbar')).toBeTruthy();

    const content = markdownEditor.querySelector('.ProseMirror');
    expect(content.getAttribute('contenteditable')).toBe('true');
  });

  it('renders a label when the label property is set', async () => {
    const el = await renderEditor('<dile-editor label="My editor"></dile-editor>');
    expect(el.shadowRoot.querySelector('label').textContent).toBe('My editor');
  });

  it('reflects typed content back through the value property', async () => {
    const el = await renderEditor();

    el.updateValue({ detail: { content: 'Hello world' } });
    await el.updateComplete;

    expect(el.value).toBe('Hello world');
  });

  it('loads an external value into the ProseMirror document and the textarea', async () => {
    const el = await renderEditor();

    el.value = '## Title\n\n* item';
    await el.updateComplete;

    const markdownEditor = el.shadowRoot.querySelector('dile-editor-markdown');
    expect(markdownEditor.editorMarkdown).toBe('## Title\n\n* item');
    expect(markdownEditor.querySelector('.ProseMirror h2').textContent).toBe('Title');
    expect(el.shadowRoot.getElementById('eltextarea').value).toBe('## Title\n\n* item');
  });

  it('updates value, textarea and form value when the document changes', async () => {
    document.body.innerHTML = '<form><dile-editor name="body"></dile-editor></form>';
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    await waitFor(() => el.shadowRoot.querySelector('dile-editor-markdown .ProseMirror'));
    const view = el.shadowRoot.querySelector('dile-editor-markdown').view;

    view.dispatch(view.state.tr.insertText('Typed text'));
    await el.updateComplete;

    expect(el.value).toBe('Typed text');
    expect(el.shadowRoot.getElementById('eltextarea').value).toBe('Typed text');
    expect(new FormData(document.querySelector('form')).get('body')).toBe('Typed text');
  });

  it('parses the textarea markdown when switching back to the design view', async () => {
    const el = await renderEditor();
    const tabs = el.shadowRoot.querySelectorAll('dile-tab');
    const textarea = el.shadowRoot.getElementById('eltextarea');

    await userEvent.click(tabs[1]);
    await el.updateComplete;
    expect(el.viewSelected).toBe('markdown');

    textarea.value = '**from textarea**';
    textarea.dispatchEvent(new Event('input'));
    await el.updateComplete;

    await userEvent.click(tabs[0]);
    await el.updateComplete;

    const markdownEditor = el.shadowRoot.querySelector('dile-editor-markdown');
    expect(el.viewSelected).toBe('design');
    expect(markdownEditor.querySelector('.ProseMirror strong').textContent).toBe('from textarea');
    expect(el.value).toBe('**from textarea**');
  });

  it('hides toolbar items listed in disableToolbarItems', async () => {
    const el = await renderEditor('<dile-editor disableToolbarItems="bold|italic"></dile-editor>');
    const toolbar = el.shadowRoot.querySelector('dile-editor-toolbar');
    await toolbar.updateComplete;
    const names = [...toolbar.shadowRoot.querySelectorAll('dile-editor-toolbar-item')].map(i => i.item.commandName);

    expect(names).not.toContain('bold');
    expect(names).not.toContain('italic');
    expect(names).toContain('code_mark');
  });

  it('applies only the latest external value when initialization finishes', async () => {
    const el = await renderEditor();
    const calls = [];

    el.editor = { updateEditorContent: (value) => calls.push(value) };
    el.textarea = { value: '' };
    el.initialized = false;

    el.updateEditorContent('first draft');
    el.updateEditorContent('final draft');
    el.setInitialized();

    expect(calls).toEqual(['final draft']);
    expect(el.textarea.value).toBe('final draft');
  });
});

describe('dile-editor block 1 fixes', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function waitFor(fn, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const start = Date.now();
      const check = () => {
        const result = fn();
        if (result) return resolve(result);
        if (Date.now() - start > timeout) return reject(new Error('waitFor timed out'));
        setTimeout(check, 20);
      };
      check();
    });
  }

  async function renderEditor(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    await waitFor(() => el.initialized);
    return el;
  }

  const markdownOf = (el) => el.shadowRoot.querySelector('dile-editor-markdown');
  const toolbarOf = (el) => markdownOf(el).querySelector('dile-editor-toolbar');

  describe('content written inside the tag', () => {
    it('keeps the characters that HTML escapes and removes the common indentation', async () => {
      const el = await renderEditor(`<dile-editor>
        > quote

        a < b & c
      </dile-editor>`);

      expect(el.value).toBe('> quote\n\na < b & c');
      expect(markdownOf(el).querySelector('.ProseMirror blockquote').textContent).toBe('quote');
      expect(el.shadowRoot.getElementById('eltextarea').value).toBe('> quote\n\na < b & c');
    });

    it('keeps inline HTML', async () => {
      const el = await renderEditor('<dile-editor>text <b>bold</b></dile-editor>');
      expect(el.value).toBe('text <b>bold</b>');
    });

    it('lets a value set before connecting win over the content', async () => {
      const el = document.createElement('dile-editor');
      el.textContent = 'from content';
      el.value = 'from property';
      document.body.appendChild(el);
      await el.updateComplete;
      await waitFor(() => el.initialized);
      expect(el.value).toBe('from property');
      expect(el.editorMarkdown).toBe('from property');
    });

    it('does not rewrite a value set from code with the normalized markdown', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      el.value = '- one\n- two';
      await el.updateComplete;
      expect(el.editorMarkdown).toBe('* one\n* two');
      expect(el.value).toBe('- one\n- two');
    });
  });

  describe('viewSelected', () => {
    it('selects the tab of the initial view and keeps it', async () => {
      const el = await renderEditor('<dile-editor viewSelected="markdown"></dile-editor>');
      const tabs = el.shadowRoot.querySelector('dile-tabs');
      expect(tabs.selected).toBe('markdown');
      expect(el.shadowRoot.querySelector('dile-tab[name="markdown"]').selected).toBe(true);

      // dile-tabs dispatches its initial selection 500ms after the first render
      await new Promise(resolve => setTimeout(resolve, 600));
      expect(el.viewSelected).toBe('markdown');
      expect(el.shadowRoot.querySelector('dile-pages').selected).toBe('markdown');
    });

    it('moves the tabs when the view is changed from code', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      el.viewSelected = 'markdown';
      await el.updateComplete;
      const tabs = el.shadowRoot.querySelector('dile-tabs');
      await tabs.updateComplete;
      expect(tabs.selected).toBe('markdown');
      expect(el.shadowRoot.querySelector('dile-tab[name="markdown"]').selected).toBe(true);
      expect(el.shadowRoot.querySelector('dile-tab[name="design"]').selected).toBe(false);
    });
  });

  describe('native form reset', () => {
    it('restores the initial content', async () => {
      const el = await renderEditor('<form><dile-editor name="body">Initial **text**</dile-editor></form>');
      const form = document.querySelector('form');
      const view = markdownOf(el).view;

      view.dispatch(view.state.tr.insertText('Changed '));
      await el.updateComplete;
      expect(el.value).not.toBe('Initial **text**');

      form.reset();
      await el.updateComplete;
      expect(el.value).toBe('Initial **text**');
      expect(el.editorMarkdown).toBe('Initial **text**');
      expect(el.shadowRoot.getElementById('eltextarea').value).toBe('Initial **text**');
      expect(new FormData(form).get('body')).toBe('Initial **text**');
    });

    it('empties an editor that started empty', async () => {
      const el = await renderEditor('<form><dile-editor name="body"></dile-editor></form>');
      el.value = 'Some text';
      await el.updateComplete;
      document.querySelector('form').reset();
      await el.updateComplete;
      expect(el.value).toBe('');
      expect(el.editorMarkdown).toBe('');
    });

    it('loads the value restored by the browser', async () => {
      const el = await renderEditor('<form><dile-editor name="body">Initial</dile-editor></form>');
      let changes = 0;
      el.addEventListener('element-changed', () => changes++);

      el.formStateRestoreCallback('## Restored', 'restore');
      await el.updateComplete;
      expect(el.value).toBe('## Restored');
      expect(el.editorMarkdown).toBe('## Restored');
      expect(el.shadowRoot.getElementById('eltextarea').value).toBe('## Restored');
      expect(new FormData(document.querySelector('form')).get('body')).toBe('## Restored');
      expect(changes).toBe(1);
    });

    it('ignores a restored state that is not text', async () => {
      const el = await renderEditor('<form><dile-editor name="body">Initial</dile-editor></form>');
      el.formStateRestoreCallback(null, 'restore');
      await el.updateComplete;
      expect(el.value).toBe('Initial');
    });
  });

  describe('label', () => {
    it('labels the textarea and the rich editor surface', async () => {
      const el = await renderEditor('<dile-editor label="Comments"></dile-editor>');
      await markdownOf(el).updateComplete;
      const label = el.shadowRoot.querySelector('label');
      expect(label.id).toBe('label');
      expect(label.hasAttribute('for')).toBe(false);
      expect(el.shadowRoot.getElementById('eltextarea').getAttribute('aria-labelledby')).toBe('label');
      expect(markdownOf(el).querySelector('.ProseMirror').getAttribute('aria-labelledby')).toBe('label');
    });

    it('sets no aria-labelledby without a label', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      await markdownOf(el).updateComplete;
      expect(el.shadowRoot.getElementById('eltextarea').hasAttribute('aria-labelledby')).toBe(false);
      expect(markdownOf(el).querySelector('.ProseMirror').hasAttribute('aria-labelledby')).toBe(false);
    });

    it('gives a translated default name without a label', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      await waitFor(() => el.translations.editor_label);
      await el.updateComplete;
      await markdownOf(el).updateComplete;
      expect(el.shadowRoot.getElementById('eltextarea').getAttribute('aria-label')).toBe('Markdown code');
      expect(markdownOf(el).querySelector('.ProseMirror').getAttribute('aria-label')).toBe('Rich text editor');
    });

    it('uses only aria-labelledby when there is a label', async () => {
      const el = await renderEditor('<dile-editor label="Comments"></dile-editor>');
      await waitFor(() => el.translations.editor_label);
      await el.updateComplete;
      await markdownOf(el).updateComplete;
      expect(el.shadowRoot.getElementById('eltextarea').hasAttribute('aria-label')).toBe(false);
      expect(markdownOf(el).querySelector('.ProseMirror').hasAttribute('aria-label')).toBe(false);
    });
  });

  describe('error state and message', () => {
    it('sets aria-invalid and aria-describedby on both views, and removes them', async () => {
      const el = await renderEditor('<dile-editor label="Comments"></dile-editor>');
      const textarea = el.shadowRoot.getElementById('eltextarea');
      const surface = markdownOf(el).querySelector('.ProseMirror');
      expect(textarea.hasAttribute('aria-invalid')).toBe(false);
      expect(surface.hasAttribute('aria-invalid')).toBe(false);
      expect(surface.hasAttribute('aria-describedby')).toBe(false);

      el.errored = true;
      el.message = 'Required field';
      await el.updateComplete;
      await markdownOf(el).updateComplete;
      const message = el.shadowRoot.getElementById('message');
      expect(message.textContent).toBe('Required field');
      expect(textarea.getAttribute('aria-invalid')).toBe('true');
      expect(surface.getAttribute('aria-invalid')).toBe('true');
      expect(textarea.getAttribute('aria-describedby')).toBe('message');
      expect(surface.getAttribute('aria-describedby')).toBe('message');

      el.errored = false;
      el.message = '';
      await el.updateComplete;
      await markdownOf(el).updateComplete;
      expect(textarea.hasAttribute('aria-invalid')).toBe(false);
      expect(surface.hasAttribute('aria-invalid')).toBe(false);
      expect(textarea.hasAttribute('aria-describedby')).toBe(false);
      expect(surface.hasAttribute('aria-describedby')).toBe(false);
    });

    it('clears the error and the message on user input with hideErrorOnInput', async () => {
      const el = await renderEditor('<dile-editor errored message="Required" hideErrorOnInput></dile-editor>');
      const view = markdownOf(el).view;
      view.dispatch(view.state.tr.insertText('Typed'));
      await el.updateComplete;
      expect(el.errored).toBe(false);
      expect(el.message).toBe('');

      el.errored = true;
      el.message = 'Required';
      await el.updateComplete;
      const textarea = el.shadowRoot.getElementById('eltextarea');
      textarea.value = 'From the textarea';
      textarea.dispatchEvent(new Event('input'));
      await el.updateComplete;
      expect(el.errored).toBe(false);
      expect(el.message).toBe('');
    });

    it('keeps the error on user input without hideErrorOnInput, and clearError() does nothing', async () => {
      const el = await renderEditor('<dile-editor errored message="Required"></dile-editor>');
      const view = markdownOf(el).view;
      view.dispatch(view.state.tr.insertText('Typed'));
      await el.updateComplete;
      el.clearError();
      expect(el.errored).toBe(true);
      expect(el.message).toBe('Required');

      el.hideErrorOnInput = true;
      el.clearError();
      expect(el.errored).toBe(false);
      expect(el.message).toBe('');
    });

    it('keeps aria-describedby for a message that is not an error', async () => {
      const el = await renderEditor('<dile-editor message="Markdown is allowed"></dile-editor>');
      await markdownOf(el).updateComplete;
      expect(markdownOf(el).querySelector('.ProseMirror').getAttribute('aria-describedby')).toBe('message');
      expect(markdownOf(el).querySelector('.ProseMirror').hasAttribute('aria-invalid')).toBe(false);
    });
  });

  describe('changes after initialization', () => {
    it('applies disableToolbarItems changes to the toolbar', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      const names = () => [...toolbarOf(el).shadowRoot.querySelectorAll('dile-editor-toolbar-item')].map(i => i.item.commandName);
      expect(names()).toContain('bold');

      el.disableToolbarItems = 'bold|h1';
      await el.updateComplete;
      await markdownOf(el).updateComplete;
      await toolbarOf(el).updateComplete;
      expect(names()).not.toContain('bold');
      expect(names()).toContain('italic');
      const options = [...toolbarOf(el).shadowRoot.querySelectorAll('option')].map(o => o.value);
      expect(options).not.toContain('h1');

      el.disableToolbarItems = '';
      await el.updateComplete;
      await markdownOf(el).updateComplete;
      await toolbarOf(el).updateComplete;
      expect(names()).toContain('bold');
    });

    it('translates the toolbar when the language changes', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      const option = (value) => toolbarOf(el).shadowRoot.querySelector(`option[value="${value}"]`);
      await waitFor(() => option('h1')?.textContent === 'Heading 1');

      el.language = 'es';
      await waitFor(() => option('h1')?.textContent === 'Título 1');
      expect(toolbarOf(el).language).toBe('es');
      await waitFor(() => el.shadowRoot.querySelector('dile-tab[name="design"]').textContent === 'Editor');
    });
  });

  describe('public contract', () => {
    it('dispatches element-changed with the name and the value, from user input and from code', async () => {
      const el = await renderEditor('<dile-editor name="body"></dile-editor>');
      const changes = [];
      el.addEventListener('element-changed', (e) => changes.push(e.detail));
      markdownOf(el).view.dispatch(markdownOf(el).view.state.tr.insertText('Typed'));
      await el.updateComplete;
      el.value = '**Code**';
      await el.updateComplete;
      expect(changes).toEqual([{ name: 'body', value: 'Typed' }, { name: 'body', value: '**Code**' }]);
    });

    it('reads the language attribute', async () => {
      const el = await renderEditor('<dile-editor language="es"></dile-editor>');
      expect(el.language).toBe('es');
      await waitFor(() => el.shadowRoot.querySelector('dile-tab[name="design"]').textContent === 'Editor');
      expect(toolbarOf(el).language).toBe('es');
    });

    it('accepts every documented toolbar option name in disableToolbarItems', async () => {
      const names = ['bold', 'italic', 'code_mark', 'link', 'removeLink', 'image', 'blockquote', 'horizontal_rule',
        'unordered_list', 'ordered_list', 'lift', 'sink', 'undo', 'redo', 'paragraph', 'h1', 'h2', 'h3', 'h4',
        'h5', 'h6', 'code'];
      const el = await renderEditor(`<dile-editor disableToolbarItems="${names.join('|')}"></dile-editor>`);
      await markdownOf(el).updateComplete;
      await toolbarOf(el).updateComplete;
      expect(Object.values(el._menuConfig).every(enabled => enabled === false)).toBe(true);
      expect(Object.keys(el._menuConfig).sort()).toEqual([...names].sort());
      expect(toolbarOf(el).shadowRoot.querySelectorAll('dile-editor-toolbar-item').length).toBe(0);
      expect(toolbarOf(el).shadowRoot.querySelectorAll('option').length).toBe(0);
    });
  });

  describe('undo history', () => {
    it('does not let the user undo values set from code', async () => {
      const el = await renderEditor('<dile-editor>Initial</dile-editor>');
      const view = markdownOf(el).view;
      expect(undo(view.state)).toBe(false);

      el.value = 'From code';
      await el.updateComplete;
      expect(undo(view.state)).toBe(false);
    });

    it('keeps the history when the textarea is edited', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      const view = markdownOf(el).view;
      view.dispatch(view.state.tr.insertText('one'));
      // Start a new undo group, as a pause in typing would
      view.dispatch(closeHistory(view.state.tr));
      await el.updateComplete;

      const textarea = el.shadowRoot.getElementById('eltextarea');
      textarea.value = 'one two';
      textarea.dispatchEvent(new Event('input'));
      await el.updateComplete;
      expect(el.editorMarkdown).toBe('one two');

      undo(view.state, view.dispatch);
      expect(markdownOf(el).editorMarkdown).toBe('one');
      undo(view.state, view.dispatch);
      expect(markdownOf(el).editorMarkdown).toBe('');
    });

    it('keeps the history when switching views without changes', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      const view = markdownOf(el).view;
      view.dispatch(view.state.tr.insertText('typed'));
      await el.updateComplete;

      el.viewSelected = 'markdown';
      await el.updateComplete;
      el.viewSelected = 'design';
      await el.updateComplete;

      expect(undo(view.state)).toBe(true);
    });
  });
});

describe('dile-editor required', () => {
  const indicator = (label) => getComputedStyle(label, '::after').content;

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows the indicator and sets aria-required on the Markdown textarea', async () => {
    document.body.innerHTML = '<dile-editor label="Content" required></dile-editor>';
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    expect(indicator(el.shadowRoot.querySelector('label'))).toBe('"*"');
    expect(el.shadowRoot.getElementById('eltextarea').getAttribute('aria-required')).toBe('true');
  });

  it('sets aria-required on the rich editor surface, and updates it', async () => {
    document.body.innerHTML = '<dile-editor label="Content" required></dile-editor>';
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    const markdown = el.shadowRoot.querySelector('dile-editor-markdown');
    await markdown.updateComplete;
    const surface = markdown.querySelector('.ProseMirror');
    expect(surface.getAttribute('role')).toBe('textbox');
    expect(surface.getAttribute('aria-multiline')).toBe('true');
    expect(surface.getAttribute('aria-required')).toBe('true');

    el.required = false;
    await el.updateComplete;
    await markdown.updateComplete;
    expect(surface.getAttribute('aria-required')).toBe('false');
  });

});

describe('dile-editor drafts', () => {
  const storageKey = (key) => `dile-editor-draft:${key}`;
  const storeDraft = (key, value, savedAt = Date.now()) =>
    localStorage.setItem(storageKey(key), JSON.stringify({ v: 1, value, savedAt }));
  const storedValue = (key) => {
    const raw = localStorage.getItem(storageKey(key));
    return raw === null ? null : JSON.parse(raw).value;
  };

  function waitFor(fn, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const start = Date.now();
      const check = () => {
        const result = fn();
        if (result) return resolve(result);
        if (Date.now() - start > timeout) return reject(new Error('waitFor timed out'));
        setTimeout(check, 20);
      };
      check();
    });
  }

  async function renderEditor(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    await waitFor(() => el.initialized);
    await el.updateComplete;
    return el;
  }

  const prompt = (el) => el.shadowRoot.querySelector('.draft-prompt');
  const promptButtons = (el) => [...el.shadowRoot.querySelectorAll('.draft-prompt button')];
  const waitForPrompt = (el) => waitFor(() => prompt(el)?.querySelector('[role="status"]').textContent.includes('Unsent draft'));
  const typeInEditor = (el, text) => {
    const view = el.shadowRoot.querySelector('dile-editor-markdown').view;
    view.dispatch(view.state.tr.insertText(text));
  };

  afterEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  it('does nothing when drafts are not enabled', async () => {
    const el = await renderEditor('<dile-editor name="body"></dile-editor>');
    typeInEditor(el, 'Hello');
    el.flushDraftSave();
    expect(localStorage.length).toBe(0);
    expect(prompt(el)).toBeNull();
  });

  it('saves what the user types after a short delay', async () => {
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    typeInEditor(el, 'Hello');
    expect(storedValue('post')).toBeNull();
    await waitFor(() => storedValue('post') === 'Hello', 2000);
  });

  it('saves what the user types in the Markdown textarea', async () => {
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    const textarea = el.shadowRoot.getElementById('eltextarea');
    textarea.value = '**bold**';
    textarea.dispatchEvent(new Event('input'));
    el.flushDraftSave();
    expect(storedValue('post')).toBe('**bold**');
  });

  it('flushes the pending save when the page is hidden', async () => {
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    typeInEditor(el, 'Leaving');
    window.dispatchEvent(new Event('pagehide'));
    expect(storedValue('post')).toBe('Leaving');
  });

  it('does not save values set from outside', async () => {
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    el.value = 'From the server';
    await el.updateComplete;
    el.flushDraftSave();
    expect(storedValue('post')).toBeNull();
  });

  it('removes the draft when the user empties the editor', async () => {
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    typeInEditor(el, 'Hello');
    el.flushDraftSave();
    const textarea = el.shadowRoot.getElementById('eltextarea');
    textarea.value = '  ';
    textarea.dispatchEvent(new Event('input'));
    el.flushDraftSave();
    expect(storedValue('post')).toBeNull();
  });

  it('offers a stored draft without restoring it', async () => {
    storeDraft('post', 'Lost text');
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    await waitForPrompt(el);

    expect(el.value).toBe('');
    expect(el.hasDraft()).toBe(true);
    expect(promptButtons(el).map(b => b.textContent)).toEqual(['Recover', 'Discard']);
  });

  it('recovers the draft when the user clicks Recover', async () => {
    storeDraft('post', 'Lost text');
    const el = await renderEditor('<dile-editor name="body" draft-key="post"></dile-editor>');
    await waitForPrompt(el);
    const restored = vi.fn();
    el.addEventListener('dile-editor-draft-restored', restored);

    await userEvent.click(promptButtons(el)[0]);
    await el.updateComplete;

    expect(el.value).toBe('Lost text');
    expect(el.shadowRoot.querySelector('dile-editor-markdown').editorMarkdown).toBe('Lost text');
    expect(el.hasDraft()).toBe(false);
    expect(promptButtons(el)).toHaveLength(0);
    expect(restored.mock.calls[0][0].detail).toMatchObject({ name: 'body', draftKey: 'post', value: 'Lost text' });
    expect(storedValue('post')).toBe('Lost text');
  });

  it('deletes the draft when the user clicks Discard', async () => {
    storeDraft('post', 'Lost text');
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    await waitForPrompt(el);
    const discarded = vi.fn();
    el.addEventListener('dile-editor-draft-discarded', discarded);

    await userEvent.click(promptButtons(el)[1]);
    await el.updateComplete;

    expect(el.value).toBe('');
    expect(el.hasDraft()).toBe(false);
    expect(storedValue('post')).toBeNull();
    expect(discarded).toHaveBeenCalledTimes(1);
  });

  it('keeps the offer when the form clears the field, so the draft can still be recovered', async () => {
    storeDraft('post-42', 'Lost text');
    const el = await renderEditor('<dile-editor draft-key="post-42"></dile-editor>');
    await waitForPrompt(el);

    // DileForm.setData() calls clear() on fields whose data is null
    el.clear();
    await el.updateComplete;
    expect(el.hasDraft()).toBe(true);
    expect(storedValue('post-42')).toBe('Lost text');

    expect(el.restoreDraft()).toBe(true);
    await el.updateComplete;
    expect(el.value).toBe('Lost text');
  });

  it('clear() deletes the draft when no offer is pending', async () => {
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    typeInEditor(el, 'Sent text');
    el.flushDraftSave();

    el.clear();
    await el.updateComplete;

    expect(el.value).toBe('');
    expect(storedValue('post')).toBeNull();
  });

  it('drops the offer when the value loaded from outside equals the draft', async () => {
    storeDraft('post', 'Same text');
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    await waitForPrompt(el);

    el.value = 'Same text\n';
    await el.updateComplete;

    expect(el.hasDraft()).toBe(false);
    expect(promptButtons(el)).toHaveLength(0);
  });

  it('keeps the offer while the user types, and Discard keeps the new content', async () => {
    storeDraft('post', 'Old draft');
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    await waitForPrompt(el);

    typeInEditor(el, 'New text');
    el.flushDraftSave();
    expect(storedValue('post')).toBe('New text');
    expect(el.hasDraft()).toBe(true);

    el.discardDraft();
    expect(storedValue('post')).toBe('New text');
  });

  it('clearDraft() deletes the stored draft and the offer', async () => {
    storeDraft('post', 'Lost text');
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    await waitForPrompt(el);

    el.clearDraft();
    await el.updateComplete;

    expect(el.hasDraft()).toBe(false);
    expect(storedValue('post')).toBeNull();
  });

  it('ignores drafts older than draft-max-age', async () => {
    storeDraft('post', 'Old text', Date.now() - 2 * 60 * 1000);
    const el = await renderEditor('<dile-editor draft-key="post" draft-max-age="1"></dile-editor>');
    expect(el.hasDraft()).toBe(false);
    expect(storedValue('post')).toBeNull();
  });

  it('generates the key from the page path and the name with the draft attribute', async () => {
    const el = await renderEditor('<dile-editor draft name="body"></dile-editor>');
    typeInEditor(el, 'Hello');
    el.flushDraftSave();
    expect(storedValue(`${location.pathname}#body`)).toBe('Hello');
  });

  it('draft-key wins over the generated key', async () => {
    const el = await renderEditor('<dile-editor draft draft-key="custom" name="body"></dile-editor>');
    expect(el.resolvedDraftKey).toBe('custom');
  });

  it('warns and stays disabled with the draft attribute and no name or id', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await renderEditor('<dile-editor draft></dile-editor>');
    expect(el.resolvedDraftKey).toBeNull();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('hides the prompt with hide-draft-prompt and dispatches dile-editor-draft-found', async () => {
    storeDraft('post', 'Lost text');
    const found = vi.fn();
    document.addEventListener('dile-editor-draft-found', found);
    const el = await renderEditor('<dile-editor draft-key="post" hide-draft-prompt></dile-editor>');
    document.removeEventListener('dile-editor-draft-found', found);

    expect(prompt(el)).toBeNull();
    expect(el.hasDraft()).toBe(true);
    expect(found.mock.calls[0][0].detail).toMatchObject({ draftKey: 'post', value: 'Lost text' });
  });

  it('looks for the draft of the new key when draft-key changes after initialization', async () => {
    storeDraft('other', 'Other text');
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    expect(el.hasDraft()).toBe(false);
    const found = vi.fn();
    el.addEventListener('dile-editor-draft-found', found);

    el.draftKey = 'other';
    await el.updateComplete;

    expect(el.resolvedDraftKey).toBe('other');
    expect(el.hasDraft()).toBe(true);
    expect(found.mock.calls[0][0].detail).toMatchObject({ draftKey: 'other', value: 'Other text' });
  });

  it('findDraft() offers a draft stored after initialization', async () => {
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    expect(el.hasDraft()).toBe(false);
    storeDraft('post', 'Stored later');
    el.findDraft();
    await el.updateComplete;
    expect(el.hasDraft()).toBe(true);
    await waitForPrompt(el);
  });

  it('keeps drafts of any age with draft-max-age="0"', async () => {
    storeDraft('post', 'Very old text', Date.now() - 365 * 24 * 60 * 60 * 1000);
    const el = await renderEditor('<dile-editor draft-key="post" draft-max-age="0"></dile-editor>');
    expect(el.draftMaxAge).toBe(0);
    expect(el.hasDraft()).toBe(true);
  });

  it('keeps working when localStorage throws', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    const el = await renderEditor('<dile-editor draft-key="post"></dile-editor>');
    typeInEditor(el, 'Hello');
    expect(() => el.flushDraftSave()).not.toThrow();
    expect(el.value).toBe('Hello');
    setItem.mockRestore();
  });
});

describe('dile-editor focus and code styles', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function waitFor(fn, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const start = Date.now();
      const check = () => {
        const result = fn();
        if (result) return resolve(result);
        if (Date.now() - start > timeout) return reject(new Error('waitFor timed out'));
        setTimeout(check, 20);
      };
      check();
    });
  }

  async function renderEditor(html = '<dile-editor></dile-editor>') {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    await waitFor(() => el.shadowRoot.querySelector('dile-editor-markdown .ProseMirror'));
    return el;
  }

  it('focus() focuses only the editor of the selected view', async () => {
    const el = await renderEditor();
    const editorFocus = vi.spyOn(el.editor, 'focus');
    const textareaFocus = vi.spyOn(el.textarea, 'focus');

    el.focus();
    expect(editorFocus).toHaveBeenCalledTimes(1);
    expect(textareaFocus).not.toHaveBeenCalled();

    el.viewSelected = 'markdown';
    await el.updateComplete;
    el.focus();
    expect(editorFocus).toHaveBeenCalledTimes(1);
    expect(textareaFocus).toHaveBeenCalledTimes(1);
  });

  it('reads --dile-editor-code-background-color, not the misspelled name of 3.x', async () => {
    const el = await renderEditor();
    el.value = 'Some `code` here';
    const code = await waitFor(() => el.shadowRoot.querySelector('.ProseMirror p code'));

    el.style.setProperty('--dile-editor-code-bakground-color', 'rgb(1, 2, 3)');
    expect(getComputedStyle(code).backgroundColor).not.toBe('rgb(1, 2, 3)');

    el.style.setProperty('--dile-editor-code-background-color', 'rgb(4, 5, 6)');
    expect(getComputedStyle(code).backgroundColor).toBe('rgb(4, 5, 6)');
  });
});

describe('dile-editor form field parity', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function waitFor(fn, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const start = Date.now();
      const check = () => {
        const result = fn();
        if (result) return resolve(result);
        if (Date.now() - start > timeout) return reject(new Error('waitFor timed out'));
        setTimeout(check, 20);
      };
      check();
    });
  }

  async function renderEditor(html = '<dile-editor></dile-editor>') {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    await waitFor(() => el.initialized);
    await el.updateComplete;
    return el;
  }

  const markdownOf = (el) => el.shadowRoot.querySelector('dile-editor-markdown');
  const surfaceOf = (el) => markdownOf(el).querySelector('.ProseMirror');
  const toolbarOf = (el) => markdownOf(el).querySelector('dile-editor-toolbar');
  const isHidden = (element) => getComputedStyle(element).display == 'none';

  describe('disabled', () => {
    it('blocks both views, hides the toolbar and makes the tabs inert', async () => {
      const el = await renderEditor('<dile-editor disabled>Some text</dile-editor>');
      const surface = surfaceOf(el);

      expect(el.isDisabled).toBe(true);
      expect(surface.getAttribute('contenteditable')).toBe('false');
      expect(surface.getAttribute('aria-disabled')).toBe('true');
      expect(surface.hasAttribute('tabindex')).toBe(false);
      expect(el.textarea.disabled).toBe(true);
      expect(isHidden(toolbarOf(el))).toBe(true);
      expect(el.shadowRoot.querySelector('dile-tabs').inert).toBe(true);
      expect(el.shadowRoot.querySelector('section.for-input').classList.contains('disabled')).toBe(true);
    });

    it('can be enabled again from code', async () => {
      const el = await renderEditor('<dile-editor disabled></dile-editor>');
      el.disabled = false;
      await el.updateComplete;
      expect(el.hasAttribute('disabled')).toBe(false);
      // Removing the attribute calls formDisabledCallback(false), which renders again
      await waitFor(() => surfaceOf(el).getAttribute('contenteditable') == 'true');
      await el.updateComplete;
      const surface = surfaceOf(el);

      expect(surface.getAttribute('contenteditable')).toBe('true');
      expect(surface.hasAttribute('aria-disabled')).toBe(false);
      expect(el.textarea.disabled).toBe(false);
      expect(isHidden(toolbarOf(el))).toBe(false);
      expect(el.shadowRoot.querySelector('dile-tabs').inert).toBe(false);
    });

    it('can be disabled from code', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      el.disabled = true;
      await waitFor(() => surfaceOf(el).getAttribute('contenteditable') == 'false');
      expect(el.hasAttribute('disabled')).toBe(true);
      expect(surfaceOf(el).getAttribute('aria-disabled')).toBe('true');
      expect(el.textarea.disabled).toBe(true);
    });

    it('is not validated', async () => {
      const el = await renderEditor('<dile-editor required disabled></dile-editor>');
      expect(el.checkValidity()).toBe(true);

      el.disabled = false;
      await el.updateComplete;
      expect(el.checkValidity()).toBe(false);
    });

    it('is disabled by a disabled ancestor fieldset', async () => {
      const el = await renderEditor('<form><fieldset disabled><dile-editor name="notes" required></dile-editor></fieldset></form>');
      await waitFor(() => el.isDisabled);
      await el.updateComplete;

      expect(el.textarea.disabled).toBe(true);
      expect(surfaceOf(el).getAttribute('contenteditable')).toBe('false');
      expect(el.checkValidity()).toBe(true);

      el.closest('fieldset').disabled = false;
      await waitFor(() => !el.isDisabled);
      await el.updateComplete;
      await markdownOf(el).updateComplete;
      expect(el.textarea.disabled).toBe(false);
      expect(surfaceOf(el).getAttribute('contenteditable')).toBe('true');
    });
  });

  describe('readonly', () => {
    it('cannot be edited but keeps the tabs and a focusable surface', async () => {
      const el = await renderEditor('<dile-editor readonly>Some text</dile-editor>');
      const surface = surfaceOf(el);

      expect(surface.getAttribute('contenteditable')).toBe('false');
      expect(surface.getAttribute('aria-readonly')).toBe('true');
      expect(surface.getAttribute('tabindex')).toBe('0');
      expect(el.textarea.readOnly).toBe(true);
      expect(el.textarea.disabled).toBe(false);
      expect(isHidden(toolbarOf(el))).toBe(true);
      expect(el.shadowRoot.querySelector('dile-tabs').inert).toBe(false);

      el.viewSelected = 'markdown';
      await el.updateComplete;
      expect(el.shadowRoot.querySelector('section[name="markdown"]').style.display).not.toBe('none');
    });

    it('does not change with the keyboard, and still accepts values from code', async () => {
      const el = await renderEditor('<dile-editor readonly>Some text</dile-editor>');
      surfaceOf(el).focus();
      await userEvent.keyboard('abc');
      expect(el.value).toBe('Some text');

      el.value = 'New value';
      await el.updateComplete;
      expect(surfaceOf(el).textContent).toBe('New value');
    });

    it('is not validated', async () => {
      const el = await renderEditor('<dile-editor required readonly></dile-editor>');
      expect(el.checkValidity()).toBe(true);
    });

    it('removes aria-readonly and the tabindex when it is editable again', async () => {
      const el = await renderEditor('<dile-editor readonly></dile-editor>');
      el.readonly = false;
      await el.updateComplete;
      await markdownOf(el).updateComplete;
      const surface = surfaceOf(el);
      expect(surface.getAttribute('contenteditable')).toBe('true');
      expect(surface.hasAttribute('aria-readonly')).toBe(false);
      expect(surface.hasAttribute('tabindex')).toBe(false);
      expect(el.textarea.readOnly).toBe(false);
    });
  });

  describe('placeholder', () => {
    it('shows the placeholder in both views while the editor is empty', async () => {
      const el = await renderEditor('<dile-editor placeholder="Write here"></dile-editor>');
      const surface = surfaceOf(el);
      const paragraph = surface.querySelector('p');

      expect(paragraph.classList.contains('placeholder')).toBe(true);
      expect(paragraph.getAttribute('data-placeholder')).toBe('Write here');
      expect(getComputedStyle(paragraph, '::before').content).toBe('"Write here"');
      expect(surface.getAttribute('aria-placeholder')).toBe('Write here');
      expect(el.textarea.placeholder).toBe('Write here');
    });

    it('hides it when there is content, and shows it again when the editor is emptied', async () => {
      const el = await renderEditor('<dile-editor placeholder="Write here"></dile-editor>');
      el.value = 'Hello';
      await el.updateComplete;
      expect(surfaceOf(el).querySelector('.placeholder')).toBe(null);

      el.value = '';
      await el.updateComplete;
      expect(surfaceOf(el).querySelector('p.placeholder')).toBeTruthy();
    });

    it('follows changes of the property', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      expect(surfaceOf(el).querySelector('.placeholder')).toBe(null);
      expect(surfaceOf(el).hasAttribute('aria-placeholder')).toBe(false);

      el.placeholder = 'Changed';
      await el.updateComplete;
      await markdownOf(el).updateComplete;
      expect(surfaceOf(el).querySelector('p.placeholder').getAttribute('data-placeholder')).toBe('Changed');
      expect(surfaceOf(el).getAttribute('aria-placeholder')).toBe('Changed');
      expect(el.textarea.placeholder).toBe('Changed');
    });

    it('does not change the value', async () => {
      const el = await renderEditor('<dile-editor placeholder="Write here"></dile-editor>');
      expect(el.value).toBe('');
      expect(el.editorMarkdown).toBe('');
    });
  });

  describe('sizing', () => {
    it('gives both views the same minimum height', async () => {
      const el = await renderEditor('<dile-editor style="--dile-editor-min-height: 200px"></dile-editor>');
      const design = el.shadowRoot.querySelector('section[name="design"]');
      expect(design.getBoundingClientRect().height).toBe(200);

      el.viewSelected = 'markdown';
      await el.updateComplete;
      const markdown = el.shadowRoot.querySelector('section[name="markdown"]');
      expect(markdown.getBoundingClientRect().height).toBe(200);
      expect(el.textarea.getBoundingClientRect().height).toBe(200);
    });

    it('scrolls the content inside the max height, keeping the toolbar', async () => {
      const el = await renderEditor('<dile-editor style="--dile-editor-min-height: 100px; --dile-editor-max-height: 150px"></dile-editor>');
      el.value = Array.from({ length: 40 }, (_, i) => `Paragraph ${i}`).join('\n\n');
      await el.updateComplete;
      const design = el.shadowRoot.querySelector('section[name="design"]');
      const surface = surfaceOf(el);

      expect(design.getBoundingClientRect().height).toBe(150);
      expect(surface.scrollHeight).toBeGreaterThan(surface.clientHeight);
      expect(isHidden(toolbarOf(el))).toBe(false);
    });
  });

  describe('resizable', () => {
    const pagesOf = (el) => el.shadowRoot.querySelector('dile-pages');

    it('is not resizable by default', async () => {
      const el = await renderEditor('<dile-editor></dile-editor>');
      expect(getComputedStyle(pagesOf(el)).resize).toBe('none');
    });

    it('lets the user resize the editing area, shared by both views', async () => {
      const el = await renderEditor('<dile-editor resizable style="--dile-editor-min-height: 200px"></dile-editor>');
      const pages = pagesOf(el);
      expect(el.hasAttribute('resizable')).toBe(true);
      expect(getComputedStyle(pages).resize).toBe('vertical');
      const design = el.shadowRoot.querySelector('section[name="design"]');
      expect(design.getBoundingClientRect().height).toBe(200);

      // Dragging the resize handle sets an inline height on the resized element
      pages.style.height = '350px';
      expect(design.getBoundingClientRect().height).toBe(350);

      el.viewSelected = 'markdown';
      await el.updateComplete;
      expect(el.shadowRoot.querySelector('section[name="markdown"]').getBoundingClientRect().height).toBe(350);
      expect(el.textarea.getBoundingClientRect().height).toBe(350);
    });

    it('keeps the height between the resize minimum and the max height', async () => {
      const el = await renderEditor('<dile-editor resizable style="--dile-editor-resize-min-height: 150px; --dile-editor-max-height: 400px"></dile-editor>');
      const pages = pagesOf(el);
      pages.style.height = '50px';
      expect(pages.getBoundingClientRect().height).toBe(150);
      pages.style.height = '900px';
      expect(pages.getBoundingClientRect().height).toBe(400);
    });
  });

  describe('styles', () => {
    it('exposes the main parts', async () => {
      const el = await renderEditor('<dile-editor label="Label"></dile-editor>');
      const root = el.shadowRoot;
      expect(root.querySelector('[part="label"]').tagName).toBe('LABEL');
      expect(root.querySelector('[part="field"]')).toBeTruthy();
      expect(root.querySelector('[part="views-nav"]').tagName).toBe('NAV');
      expect(root.querySelector('[part="toolbar"]').tagName).toBe('DILE-EDITOR-TOOLBAR');
      expect(root.querySelector('[part="content"]').classList.contains('ProseMirror')).toBe(true);
      expect(root.querySelector('[part="textarea"]').tagName).toBe('TEXTAREA');
    });

    it('uses the theme tokens and inherits the font', async () => {
      document.body.innerHTML = '<div style="font-family: serif; --dile-on-background-color: rgb(250, 250, 250); --dile-background-color: rgb(10, 20, 30); --dile-link-color: rgb(1, 2, 3)"><dile-editor></dile-editor></div>';
      const el = document.body.querySelector('dile-editor');
      await el.updateComplete;
      await waitFor(() => el.initialized);
      const field = el.shadowRoot.querySelector('section.for-input');

      expect(getComputedStyle(el).fontFamily).toBe('serif');
      expect(getComputedStyle(field).color).toBe('rgb(250, 250, 250)');
      expect(getComputedStyle(field).backgroundColor).toBe('rgb(10, 20, 30)');

      el.style.setProperty('--dile-editor-text-color', 'rgb(4, 5, 6)');
      expect(getComputedStyle(field).color).toBe('rgb(4, 5, 6)');
    });

    it('reads the custom properties of the toolbar border and separator', async () => {
      const el = await renderEditor('<dile-editor style="--dile-editor-toolbar-border: 3px solid rgb(1, 2, 3); --dile-editor-toolbar-separator-color: rgb(4, 5, 6)"></dile-editor>');
      const toolbar = toolbarOf(el);
      expect(getComputedStyle(toolbar).borderBottom).toBe('3px solid rgb(1, 2, 3)');
      expect(getComputedStyle(toolbar.shadowRoot.querySelector('.blocks')).borderLeftColor).toBe('rgb(4, 5, 6)');
    });
  });
});

describe('dile-editor editing features', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderEditor(html = '<dile-editor></dile-editor>') {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    await vi.waitFor(() => expect(el.initialized).toBe(true));
    await el.updateComplete;
    return el;
  }

  const markdownOf = (el) => el.shadowRoot.querySelector('dile-editor-markdown');
  const toolbarOf = (el) => markdownOf(el).querySelector('dile-editor-toolbar');
  const itemNames = (el) => [...toolbarOf(el).shadowRoot.querySelectorAll('dile-editor-toolbar-item')].map(i => i.item.commandName);

  it('converts Markdown typed in the rich view and updates value', async () => {
    const el = await renderEditor();
    el.focus();
    await userEvent.keyboard('## Title');
    expect(el.value).toBe('## Title');
  });

  it('disables the new toolbar options and their input rules with disableToolbarItems', async () => {
    const el = await renderEditor('<dile-editor disableToolbarItems="blockquote|horizontal_rule|sink|h1"></dile-editor>');
    await toolbarOf(el).updateComplete;
    expect(itemNames(el)).not.toContain('blockquote');
    expect(itemNames(el)).not.toContain('horizontal_rule');
    expect(itemNames(el)).not.toContain('sink');
    el.focus();
    await userEvent.keyboard('# a');
    expect(el.value).toBe('\\# a');
  });

  it('forwards pasteMarkdown and imageUploader to the rich editor', async () => {
    const uploader = async () => 'https://cdn.example.com/a.png';
    const el = await renderEditor('<dile-editor pasteMarkdown></dile-editor>');
    el.imageUploader = uploader;
    await el.updateComplete;
    expect(markdownOf(el).pasteMarkdown).toBe(true);
    expect(markdownOf(el).imageUploader).toBe(uploader);

    markdownOf(el).view.pasteText('**bold**');
    expect(el.value).toBe('**bold**');
  });

  it('dispatches the image upload events from the host element', async () => {
    const el = await renderEditor('<dile-editor>text</dile-editor>');
    el.imageUploader = async () => { throw new Error('Failed'); };
    await el.updateComplete;
    const events = [];
    el.addEventListener('dile-editor-image-upload', (e) => events.push(e.type));
    el.addEventListener('dile-editor-image-upload-error', (e) => events.push(e.type));
    const data = new DataTransfer();
    data.items.add(new File(['x'], 'a.png', { type: 'image/png' }));
    markdownOf(el).view.dom.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(events).toEqual(['dile-editor-image-upload', 'dile-editor-image-upload-error']));
    expect(el.value).toBe('text');
  });
});

describe('dile-editor inner events do not leave the editor', () => {
  const leakingNames = [
    'dile-selected-changed',
    'dile-overlay-opened', 'dile-overlay-ready', 'dile-overlay-closed',
    'overlay-opened', 'overlay-ready', 'overlay-closed',
    'dile-editor-link-dialog-accept', 'dile-editor-image-dialog-accept',
    'accept-link-dialog', 'accept-image-dialog',
  ];
  let received;
  const record = (e) => received.push(e.type);

  afterEach(() => {
    leakingNames.forEach(name => document.removeEventListener(name, record));
    document.body.innerHTML = '';
  });

  async function renderEditor(html = '<dile-editor></dile-editor>') {
    received = [];
    leakingNames.forEach(name => document.addEventListener(name, record));
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    await vi.waitFor(() => expect(el.initialized).toBe(true));
    await el.updateComplete;
    return el;
  }

  const markdownOf = (el) => el.shadowRoot.querySelector('dile-editor-markdown');
  const toolbarOf = (el) => markdownOf(el).querySelector('dile-editor-toolbar');
  const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  it('stops dile-selected-changed of the view tabs and pages, also the initial one', async () => {
    const el = await renderEditor();
    // dile-tabs and dile-pages dispatch an initial event 500ms after their first render
    await wait(700);
    el.shadowRoot.querySelector('dile-tab[name="markdown"]').select();
    await el.updateComplete;
    expect(el.viewSelected).toBe('markdown');
    expect(received).toEqual([]);
  });

  it('stops the link dialog accept event and its overlay events, and still inserts the link', async () => {
    const el = await renderEditor('<dile-editor value="go"></dile-editor>');
    const toolbar = toolbarOf(el);
    await toolbar.updateComplete;
    toolbar.openDialog('linkDialog');
    const dialog = toolbar.getDialog('linkDialog');
    await wait(150);
    dialog.urlInput.value = 'https://example.com';
    dialog.textInput.value = 'example';
    dialog.onUrlInput();
    dialog.accept();
    await wait(100);
    expect(el.value).toContain('[example](https://example.com)');
    expect(received).toEqual([]);
  });

  it('stops the image dialog accept event and its overlay events, and still inserts the image', async () => {
    const el = await renderEditor('<dile-editor value="pic"></dile-editor>');
    const toolbar = toolbarOf(el);
    await toolbar.updateComplete;
    toolbar.openDialog('imageDialog');
    const dialog = toolbar.getDialog('imageDialog');
    await wait(150);
    dialog.srcInput.value = 'https://example.com/a.png';
    dialog.altInput.value = 'An image';
    dialog.onUrlInput();
    dialog.accept();
    await wait(100);
    expect(el.value).toContain('![An image](https://example.com/a.png)');
    expect(received).toEqual([]);
  });
});

describe('dile-editor 4.x parity', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderEditor(html = '<dile-editor></dile-editor>') {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-editor');
    await el.updateComplete;
    await vi.waitFor(() => expect(el.shadowRoot.querySelector('dile-editor-markdown .ProseMirror')).toBeTruthy());
    return el;
  }

  it('reflects errored as an attribute', async () => {
    const el = await renderEditor();
    expect(el.hasAttribute('errored')).toBe(false);
    el.errored = true;
    await el.updateComplete;
    expect(el.hasAttribute('errored')).toBe(true);
  });

  it('does not throw when focus() is called before the first render', () => {
    const el = document.createElement('dile-editor');
    expect(() => el.focus()).not.toThrow();
    el.viewSelected = 'markdown';
    expect(() => el.focus()).not.toThrow();
  });

  it('focuses the textarea of the markdown view', async () => {
    const el = await renderEditor('<dile-editor viewSelected="markdown"></dile-editor>');
    el.focus({ preventScroll: true });
    expect(el.shadowRoot.activeElement).toBe(el.shadowRoot.getElementById('eltextarea'));
  });

  it('passes the resolved language to the dialogTemplate of a custom item, and its later changes', async () => {
    const languages = [];
    const item = new ToolbarImage({
      commandName: 'image',
      icon: '<svg></svg>',
      dialogTemplate: (language) => { languages.push(language); return ''; },
    });
    document.body.innerHTML = '<div lang="de"><dile-editor></dile-editor></div>';
    const el = document.body.querySelector('dile-editor');
    el.additionalCommands = { toolbarItems: [item] };
    await el.updateComplete;
    await vi.waitFor(() => expect(languages.length).toBeGreaterThan(0));
    expect(languages.every((language) => language === 'de')).toBe(true);

    el.language = 'es';
    await vi.waitFor(() => expect(languages.at(-1)).toBe('es'));
  });

  it('exports the toolbar extension API from the package entry point', () => {
    expect(entry.ToolbarItem).toBeTypeOf('function');
    expect(entry.ToolbarLink).toBeTypeOf('function');
    expect(entry.ToolbarImage).toBeTypeOf('function');
    expect(entry.boldCommand).toBeTypeOf('function');
    expect(entry.headingCommandCreator(2)).toBeTypeOf('function');
    expect(entry.DileEditorImageDialog).toBe(customElements.get('dile-editor-image-dialog'));
    expect(entry.DileEditorLinkDialog).toBe(customElements.get('dile-editor-link-dialog'));
  });
});

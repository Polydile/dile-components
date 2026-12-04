import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import './editor.js';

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

  it('reads --dile-editor-code-background-color, with the misspelled name as a fallback', async () => {
    const el = await renderEditor();
    el.value = 'Some `code` here';
    const code = await waitFor(() => el.shadowRoot.querySelector('.ProseMirror p code'));

    el.style.setProperty('--dile-editor-code-bakground-color', 'rgb(1, 2, 3)');
    expect(getComputedStyle(code).backgroundColor).toBe('rgb(1, 2, 3)');

    el.style.setProperty('--dile-editor-code-background-color', 'rgb(4, 5, 6)');
    expect(getComputedStyle(code).backgroundColor).toBe('rgb(4, 5, 6)');
  });
});

import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import './dile-editor-link-dialog.js';

describe('dile-editor-link-dialog', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderDialog() {
    document.body.innerHTML = '<dile-editor-link-dialog></dile-editor-link-dialog>';
    const el = document.body.querySelector('dile-editor-link-dialog');
    await el.updateComplete;
    return el;
  }

  it('renders the url and title inputs', async () => {
    const el = await renderDialog();
    expect(el.urlInput).toBeTruthy();
    expect(el.titleInput).toBeTruthy();
  });

  it('opens and closes the menu overlay', async () => {
    const el = await renderDialog();
    let opened = false;
    let closed = false;
    el.menu.addEventListener('dile-overlay-opened', () => { opened = true; });
    el.menu.addEventListener('dile-overlay-closed', () => { closed = true; });

    el.open();
    expect(opened).toBe(true);

    // The overlay only becomes closable once its opening delay has finished.
    await new Promise((resolve) => setTimeout(resolve, 100));
    el.close();
    expect(closed).toBe(true);
  });

  it('closes with Escape while typing in its inputs', async () => {
    const el = await renderDialog();
    let closed = 0;
    el.menu.addEventListener('dile-overlay-closed', () => { closed++; });

    el.open();
    await new Promise((resolve) => setTimeout(resolve, 100));
    el.urlInput.focus();
    await userEvent.keyboard('{Escape}');

    expect(closed).toBe(1);
  });

  it('dispatches dile-editor-link-dialog-accept with the entered url and title', async () => {
    const el = await renderDialog();
    el.urlInput.value = 'https://example.com';
    el.titleInput.value = 'Example';

    let detail = null;
    el.addEventListener('dile-editor-link-dialog-accept', (e) => { detail = e.detail; });
    el.accept();

    expect(detail).toEqual({ url: 'https://example.com', title: 'Example', text: '' });
  });

  describe('accessibility', () => {
    function waitForReady(el) {
      return new Promise((resolve) => el.menu.addEventListener('dile-overlay-ready', resolve, { once: true }));
    }

    function fakeView() {
      const editable = document.createElement('div');
      editable.tabIndex = 0;
      document.body.appendChild(editable);
      return { editable, focus: () => editable.focus(), state: { selection: {} } };
    }

    it('labels its fields', async () => {
      const el = await renderDialog();
      expect(el.shadowRoot.querySelector('label[for="url"]')).toBeTruthy();
      expect(el.shadowRoot.querySelector('label[for="title"]')).toBeTruthy();
      expect(el.urlInput.labels.length).toBe(1);
      expect(el.titleInput.labels.length).toBe(1);
    });

    it('is a labelled dialog', async () => {
      const el = await renderDialog();
      await vi.waitFor(() => expect(el.translations.link_dialog).toBeTruthy());
      await el.updateComplete;
      await el.menu.updateComplete;
      const panel = el.menu.shadowRoot.getElementById('overlay');
      expect(panel.getAttribute('role')).toBe('dialog');
      expect(panel.getAttribute('aria-label')).toBe('Insert link');
    });

    it('focuses the URL field when it opens', async () => {
      const el = await renderDialog();
      const ready = waitForReady(el);
      el.open(fakeView());
      await ready;
      expect(el.shadowRoot.activeElement).toBe(el.urlInput);
    });

    it('disables Accept while the URL is empty', async () => {
      const el = await renderDialog();
      const acceptButton = el.shadowRoot.querySelector('dile-button');
      expect(acceptButton.disabled).toBe(true);

      const ready = waitForReady(el);
      el.open(fakeView());
      await ready;
      await userEvent.keyboard('https://example.com');
      await el.updateComplete;
      expect(acceptButton.disabled).toBe(false);
    });

    it('does not accept an empty URL', async () => {
      const el = await renderDialog();
      el.urlInput.value = '  ';
      let fired = false;
      el.addEventListener('dile-editor-link-dialog-accept', () => { fired = true; });
      el.accept();
      expect(fired).toBe(false);
    });

    it('accepts with Enter and gives the focus back to the editor', async () => {
      const el = await renderDialog();
      const view = fakeView();
      const ready = waitForReady(el);
      el.open(view);
      await ready;
      let detail = null;
      el.addEventListener('dile-editor-link-dialog-accept', (e) => { detail = e.detail; });

      await userEvent.keyboard('https://example.com{Enter}');

      expect(detail).toEqual({ url: 'https://example.com', title: '', text: '' });
      expect(el.menu.opened).toBe(false);
      expect(document.activeElement).toBe(view.editable);
    });

    it('cancels with Escape and gives the focus back to the editor', async () => {
      const el = await renderDialog();
      const view = fakeView();
      const ready = waitForReady(el);
      el.open(view);
      await ready;
      let fired = false;
      el.addEventListener('dile-editor-link-dialog-accept', () => { fired = true; });

      await userEvent.keyboard('https://example.com{Escape}');

      expect(fired).toBe(false);
      expect(el.menu.opened).toBe(false);
      expect(document.activeElement).toBe(view.editable);
    });
  });

  describe('URL validation and text field', () => {
    it('rejects javascript: URLs with an error message and Accept disabled', async () => {
      const el = await renderDialog();
      el.urlInput.value = 'javascript:alert(1)';
      el.onUrlInput();
      await el.updateComplete;
      const acceptButton = el.shadowRoot.querySelector('dile-button');
      expect(acceptButton.disabled).toBe(true);
      const error = el.shadowRoot.getElementById('urlError');
      expect(error.textContent).toBe('This URL is not allowed');
      expect(error.getAttribute('role')).toBe('alert');
      expect(el.urlInput.getAttribute('aria-invalid')).toBe('true');
      expect(el.urlInput.getAttribute('aria-describedby')).toBe('urlError');

      let fired = false;
      el.addEventListener('dile-editor-link-dialog-accept', () => { fired = true; });
      el.accept();
      expect(fired).toBe(false);

      el.urlInput.value = 'https://example.com';
      el.onUrlInput();
      await el.updateComplete;
      expect(el.shadowRoot.getElementById('urlError')).toBeNull();
      expect(el.urlInput.hasAttribute('aria-invalid')).toBe(false);
    });

    it('sends the text of the link', async () => {
      const el = await renderDialog();
      expect(el.shadowRoot.querySelector('label[for="text"]')).toBeTruthy();
      el.urlInput.value = 'https://example.com';
      el.textInput.value = 'Example';
      let detail = null;
      el.addEventListener('dile-editor-link-dialog-accept', (e) => { detail = e.detail; });
      el.accept();
      expect(detail).toEqual({ url: 'https://example.com', title: '', text: 'Example' });
      expect(el.textInput.value).toBe('');
    });
  });
});

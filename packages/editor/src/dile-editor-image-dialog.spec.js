import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './dile-editor-image-dialog.js';

describe('dile-editor-image-dialog', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderDialog() {
    document.body.innerHTML = '<dile-editor-image-dialog></dile-editor-image-dialog>';
    const el = document.body.querySelector('dile-editor-image-dialog');
    await el.updateComplete;
    return el;
  }

  it('renders the src and alt inputs', async () => {
    const el = await renderDialog();
    expect(el.srcInput).toBeTruthy();
    expect(el.altInput).toBeTruthy();
  });

  it('opens the menu overlay', async () => {
    const el = await renderDialog();
    let opened = false;
    el.menu.addEventListener('dile-overlay-opened', () => { opened = true; });

    el.open({ state: { selection: {} } });

    expect(opened).toBe(true);
  });

  it('dispatches dile-editor-image-dialog-accept with the entered src and alt', async () => {
    const el = await renderDialog();
    el.srcInput.value = 'https://example.com/img.png';
    el.altInput.value = 'An image';

    let detail = null;
    el.addEventListener('dile-editor-image-dialog-accept', (e) => { detail = e.detail; });
    el.accept();

    expect(detail).toEqual({ src: 'https://example.com/img.png', alt: 'An image' });
  });

  it('empties the fields of a cancelled use when it opens again without a selected image', async () => {
    const el = await renderDialog();
    el.open({ state: { selection: {} } });
    el.srcInput.value = 'https://example.com/old.png';
    el.altInput.value = 'Old image';
    el.close();

    el.open({ state: { selection: {} } });

    expect(el.srcInput.value).toBe('');
    expect(el.altInput.value).toBe('');
    expect(el.srcInput.hasAttribute('aria-invalid')).toBe(false);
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
      expect(el.srcInput.labels.length).toBe(1);
      expect(el.altInput.labels.length).toBe(1);
    });

    it('focuses the URL field when it opens', async () => {
      const el = await renderDialog();
      const ready = waitForReady(el);
      el.open(fakeView());
      await ready;
      expect(el.shadowRoot.activeElement).toBe(el.srcInput);
    });

    it('disables Accept while the URL is empty and does not accept it', async () => {
      const el = await renderDialog();
      expect(el.shadowRoot.querySelector('dile-button').disabled).toBe(true);
      let fired = false;
      el.addEventListener('dile-editor-image-dialog-accept', () => { fired = true; });
      el.accept();
      expect(fired).toBe(false);
    });

    it('accepts with Enter from any field and gives the focus back to the editor', async () => {
      const el = await renderDialog();
      const view = fakeView();
      const ready = waitForReady(el);
      el.open(view);
      await ready;
      let detail = null;
      el.addEventListener('dile-editor-image-dialog-accept', (e) => { detail = e.detail; });

      await userEvent.keyboard('https://example.com/a.png{Tab}An image{Enter}');

      expect(detail).toEqual({ src: 'https://example.com/a.png', alt: 'An image' });
      expect(document.activeElement).toBe(view.editable);
    });
  });

  it('rejects unsafe image URLs and allows raster data URLs', async () => {
    const el = await renderDialog();
    let fired = 0;
    el.addEventListener('dile-editor-image-dialog-accept', () => { fired++; });
    el.srcInput.value = 'javascript:alert(1)';
    el.onUrlInput();
    await el.updateComplete;
    expect(el.shadowRoot.getElementById('urlError')).toBeTruthy();
    el.accept();
    expect(fired).toBe(0);

    el.srcInput.value = 'data:image/png;base64,AAAA';
    el.onUrlInput();
    el.accept();
    expect(fired).toBe(1);
  });

  it('hides the file field without an editor that can upload images', async () => {
    const el = await renderDialog();
    el.open({ state: { selection: {} } });
    await el.updateComplete;
    expect(el.fileInput.hidden).toBe(true);
    el.close();
  });
});

import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import './file-preview.js';
import { DileFilePreview } from './index.js';
import { draftIcon } from '../../lib/icons/icons.js';

describe('dile-file-preview', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderFilePreview(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-file-preview');
    await el.updateComplete;
    return el;
  }

  it('renders nothing when there is no fileName', async () => {
    const el = await renderFilePreview('<dile-file-preview></dile-file-preview>');
    expect(el.shadowRoot.querySelector('div')).toBeNull();
  });

  it('renders the file name and a clear button when fileName is set', async () => {
    const el = await renderFilePreview('<dile-file-preview fileName="report.pdf" selectedFileLabel="Selected"></dile-file-preview>');
    expect(el.shadowRoot.querySelector('div span').textContent).toContain('report.pdf');
  });

  it('dispatches dile-file-preview-clear when the clear button is clicked', async () => {
    const el = await renderFilePreview('<dile-file-preview fileName="report.pdf"></dile-file-preview>');
    let detail = null;
    el.addEventListener('dile-file-preview-clear', (e) => { detail = e.detail; });

    el.shadowRoot.querySelector('button').click();

    expect(detail).toEqual({ fileName: 'report.pdf' });
  });

  it('chooses the icon from the extension of fileName', async () => {
    const el = await renderFilePreview('<dile-file-preview fileName="Report.PDF"></dile-file-preview>');
    await el.updateComplete;
    expect(el.fileExtension).toBe('pdf');
    expect(el.fileIcon).toBe('material.picture-as-pdf');
    el.fileName = 'notes.txt';
    await el.updateComplete;
    expect(el.fileIcon).toBe(draftIcon);
  });

  it('is exported from the drop-file index', () => {
    expect(customElements.get('dile-file-preview')).toBe(DileFilePreview);
  });
});

describe('dile-file-preview clear event names', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('dispatches dile-file-preview-clear and the deprecated dile-file-clear', async () => {
    document.body.innerHTML = '<dile-file-preview fileName="report.pdf"></dile-file-preview>';
    const el = document.body.querySelector('dile-file-preview');
    await el.updateComplete;
    const events = [];
    document.body.addEventListener('dile-file-preview-clear', () => events.push('dile-file-preview-clear'));
    document.body.addEventListener('dile-file-clear', () => events.push('dile-file-clear'));

    el.shadowRoot.querySelector('button').click();

    expect(events).toEqual(['dile-file-preview-clear', 'dile-file-clear']);
  });
});

describe('dile-file-preview clear button', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('names the file it removes, in the language of the page, and works with the keyboard', async () => {
    document.body.innerHTML = '<dile-file-preview fileName="report.pdf"></dile-file-preview><dile-file-preview lang="es" fileName="report.pdf"></dile-file-preview>';
    const [el, spanish] = document.body.querySelectorAll('dile-file-preview');
    await spanish.updateComplete;
    const button = el.shadowRoot.querySelector('button');
    expect(button.getAttribute('aria-label')).toBe('Remove report.pdf');
    expect(spanish.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Quitar report.pdf');

    let cleared = 0;
    el.addEventListener('dile-file-preview-clear', () => { cleared++; });
    button.focus();
    await userEvent.keyboard('{Enter}');
    expect(cleared).toBe(1);
  });
});

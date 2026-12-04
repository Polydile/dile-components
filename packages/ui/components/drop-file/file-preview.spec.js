import { describe, it, expect, afterEach } from 'vitest';
import './file-preview.js';
import { DileFilePreview } from './index.js';
import { pdfIcon, draftIcon } from '@dile/icons';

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

  it('renders the file name and a clear link when fileName is set', async () => {
    const el = await renderFilePreview('<dile-file-preview fileName="report.pdf" selectedFileLabel="Selected"></dile-file-preview>');
    expect(el.shadowRoot.querySelector('div span').textContent).toContain('report.pdf');
  });

  it('dispatches dile-file-clear when the clear link is clicked', async () => {
    const el = await renderFilePreview('<dile-file-preview fileName="report.pdf"></dile-file-preview>');
    let detail = null;
    el.addEventListener('dile-file-clear', (e) => { detail = e.detail; });

    el.shadowRoot.querySelector('a').click();

    expect(detail).toEqual({ fileName: 'report.pdf' });
  });

  it('chooses the icon from the extension of fileName', async () => {
    const el = await renderFilePreview('<dile-file-preview fileName="Report.PDF"></dile-file-preview>');
    await el.updateComplete;
    expect(el.fileExtension).toBe('pdf');
    expect(el.fileIcon).toBe(pdfIcon);
    el.fileName = 'notes.txt';
    await el.updateComplete;
    expect(el.fileIcon).toBe(draftIcon);
  });

  it('is exported from the drop-file index', () => {
    expect(customElements.get('dile-file-preview')).toBe(DileFilePreview);
  });
});

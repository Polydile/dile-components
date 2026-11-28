import { describe, it, expect, afterEach } from 'vitest';
import { LitElement, html } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import '@dile/ui/components/drop-file/drop-file.js';
import { DileFormValidation } from '../index.js';
import { Validator } from '../src/Validator.js';
import { readImageDimensions } from './files.js';

async function imageFile(width, height, name = 'image.png') {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  return new File([blob], name, { type: 'image/png' });
}

class FileRulesForm extends DileFormValidation(DileForm(LitElement)) {
  render() {
    return html`
      <dile-drop-file name="photo" label="Photo" validations="image|maxFileSize:1MB|minImageWidth:20|maxImageHeight:40"></dile-drop-file>
    `;
  }
}
if (!customElements.get('file-rules-test-form')) {
  customElements.define('file-rules-test-form', FileRulesForm);
}

describe('image rules (browser)', () => {
  const validator = new Validator({ language: 'en' });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('reads the dimensions of an image once', async () => {
    const file = await imageFile(30, 20);
    const first = readImageDimensions(file);
    expect(readImageDimensions(file)).toBe(first);
    expect(await first).toEqual({ width: 30, height: 20 });
  });

  it('image accepts readable images and rejects broken ones', async () => {
    expect(await validator.validateValue(await imageFile(10, 10), 'image')).toBe('');
    const broken = new File(['not an image'], 'broken.png', { type: 'image/png' });
    expect(await validator.validateValue(broken, 'image')).toBe('Select a valid image.');
  });

  it('checks the width and height limits', async () => {
    const file = await imageFile(30, 20);
    expect(await validator.validateValue(file, 'minImageWidth:30|maxImageWidth:30|minImageHeight:20|maxImageHeight:20')).toBe('');
    expect(await validator.validateValue(file, 'minImageWidth:31')).toBe('The image must be at least 31 pixels wide.');
    expect(await validator.validateValue(file, 'maxImageWidth:29')).toBe('The image must be no more than 29 pixels wide.');
    expect(await validator.validateValue(file, 'minImageHeight:21')).toBe('The image must be at least 21 pixels high.');
    expect(await validator.validateValue(file, 'maxImageHeight:19')).toBe('The image must be no more than 19 pixels high.');
  });

  it('validates the file of a dile-drop-file in a form', async () => {
    const form = document.createElement('file-rules-test-form');
    document.body.appendChild(form);
    await form.updateComplete;
    const dropFile = form.shadowRoot.querySelector('dile-drop-file');
    await dropFile.updateComplete;

    const select = async (file) => {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      dropFile.fileInput.files = transfer.files;
      dropFile.fileInput.dispatchEvent(new Event('change'));
      await dropFile.updateComplete;
    };

    expect((await form.validate({ focus: false })).valid).toBe(true);

    await select(await imageFile(10, 10));
    let result = await form.validate({ focus: false });
    expect(result.errors).toEqual({ photo: 'The image must be at least 20 pixels wide.' });
    expect(dropFile.message).toBe('The image must be at least 20 pixels wide.');

    await select(await imageFile(30, 50));
    result = await form.validate({ focus: false });
    expect(result.errors).toEqual({ photo: 'The image must be no more than 40 pixels high.' });

    await select(await imageFile(30, 30));
    result = await form.validate({ focus: false });
    expect(result.valid).toBe(true);
  });
});

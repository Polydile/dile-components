import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import './crud-image-library-dialog.js';

const ENDPOINT = 'https://example.test/api/images';

const items = [
  { id: 1, small: 'https://example.test/1-small.jpg', big: 'https://example.test/1-big.jpg', description: 'A diagram' },
  { id: 2, small: 'https://example.test/2-small.jpg', big: 'https://example.test/2-big.jpg', description: '' },
];
const mapImage = (item) => ({ id: item.id, thumbnail: item.small, url: item.big, alt: item.description });

const waitFor = async (condition, timeout = 2000) => {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > timeout) {
      throw new Error('Timeout waiting for condition');
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
};

describe('dile-crud-image-library-dialog', () => {
  beforeEach(() => {
    window.axiosInstance = {
      get: vi.fn(() => Promise.resolve({ status: 200, data: { data: items } })),
      put: vi.fn((url, data) => Promise.resolve({
        status: 200,
        data: { message: 'Saved', data: { ...items[1], description: data.description } },
      })),
    };
  });

  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  async function mountAndOpen(props = {}) {
    const el = document.createElement('dile-crud-image-library-dialog');
    el.endpoint = ENDPOINT;
    el.language = 'en';
    el.mapImage = mapImage;
    el.altFieldName = 'description';
    Object.assign(el, props);
    document.body.appendChild(el);
    await el.updateComplete;
    el.open();
    await waitFor(() => el.library.images.length > 0);
    await el.library.updateComplete;
    return el;
  }

  const thumbnails = (el) => [...el.library.shadowRoot.querySelectorAll('.thumbnail')];
  const footer = (el) => el.shadowRoot.querySelector('.footer');
  const altInput = (el) => el.altForm.shadowRoot.querySelector('dile-input');

  async function select(el, index) {
    thumbnails(el)[index].click();
    await el.updateComplete;
    await waitFor(() => el.altForm?.getData);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  it('loads the library when it opens, with the footer hidden', async () => {
    const el = await mountAndOpen();
    expect(window.axiosInstance.get).toHaveBeenCalledTimes(1);
    expect(el.shadowRoot.querySelector('dile-modal').opened).toBe(true);
    expect(getComputedStyle(footer(el)).visibility).toBe('hidden');
  });

  it('shows the footer with the alt text of the selected image', async () => {
    const el = await mountAndOpen();
    await select(el, 0);
    expect(getComputedStyle(footer(el)).visibility).toBe('visible');
    expect(footer(el).querySelector('img').getAttribute('src')).toBe('https://example.test/1-small.jpg');
    expect(altInput(el).value).toBe('A diagram');
  });

  it('saves the alt text and accepts the image from the response with Insert', async () => {
    const el = await mountAndOpen();
    const accepted = vi.fn();
    el.addEventListener('dile-editor-image-dialog-accept', accepted);
    await select(el, 1);
    altInput(el).value = 'Class diagram';

    el.shadowRoot.querySelector('dile-ajax-form').doAction();
    await waitFor(() => accepted.mock.calls.length > 0);

    expect(window.axiosInstance.put.mock.calls[0][0]).toBe(`${ENDPOINT}/2`);
    expect(window.axiosInstance.put.mock.calls[0][1]).toMatchObject({ description: 'Class diagram' });
    const detail = accepted.mock.calls[0][0].detail;
    expect(detail.src).toBe('https://example.test/2-big.jpg');
    expect(detail.alt).toBe('Class diagram');
    expect(detail.image.id).toBe(2);
    expect(el.shadowRoot.querySelector('dile-modal').opened).toBe(false);
  });

  it('accepts an image with a double click, without saving', async () => {
    const el = await mountAndOpen();
    const accepted = vi.fn();
    el.addEventListener('dile-editor-image-dialog-accept', accepted);

    thumbnails(el)[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));

    expect(accepted.mock.calls[0][0].detail).toMatchObject({ src: 'https://example.test/1-big.jpg', alt: 'A diagram' });
    expect(window.axiosInstance.put).not.toHaveBeenCalled();
  });

  it('accepts the typed alt text without a request with disableAltSave', async () => {
    const el = await mountAndOpen({ disableAltSave: true });
    const accepted = vi.fn();
    el.addEventListener('dile-editor-image-dialog-accept', accepted);
    await select(el, 0);
    altInput(el).value = 'Edited';

    footer(el).querySelector('dile-button').click();

    expect(window.axiosInstance.put).not.toHaveBeenCalled();
    expect(accepted.mock.calls[0][0].detail).toMatchObject({ src: 'https://example.test/1-big.jpg', alt: 'Edited' });
  });

  it('clears the selection when it opens again', async () => {
    const el = await mountAndOpen();
    await select(el, 0);
    el.close();
    el.open();
    await el.updateComplete;
    expect(el.selectedImage).toBeNull();
    expect(getComputedStyle(footer(el)).visibility).toBe('hidden');
  });
});

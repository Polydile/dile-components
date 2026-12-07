import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import './crud-image-library.js';

const ENDPOINT = 'https://example.test/api/images';

const items = [
  { id: 1, url: 'https://example.test/1-big.jpg', thumbnail: 'https://example.test/1-small.jpg', alt: 'A diagram' },
  { id: 2, url: 'https://example.test/2-big.jpg', thumbnail: 'https://example.test/2-small.jpg', alt: '' },
];

const waitFor = async (condition, timeout = 2000) => {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > timeout) {
      throw new Error('Timeout waiting for condition');
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
};

describe('dile-crud-image-library', () => {
  beforeEach(() => {
    window.axiosInstance = {
      get: vi.fn(() => Promise.resolve({ status: 200, data: { data: items } })),
      post: vi.fn(() => Promise.resolve({
        status: 201,
        data: { data: { id: 3, url: 'https://example.test/3-big.jpg', thumbnail: 'https://example.test/3-small.jpg', alt: '' } },
      })),
      delete: vi.fn(() => Promise.resolve({ status: 200, data: { message: 'Deleted' } })),
    };
  });

  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  async function mount(props = {}) {
    const el = document.createElement('dile-crud-image-library');
    el.endpoint = ENDPOINT;
    el.language = 'en';
    Object.assign(el, props);
    document.body.appendChild(el);
    await el.updateComplete;
    await waitFor(() => window.axiosInstance.get.mock.calls.length > 0 && !el._loading && el.translations.image_library_empty);
    await el.updateComplete;
    return el;
  }

  const thumbnails = (el) => [...el.shadowRoot.querySelectorAll('.thumbnail')];

  function uploadFile(el, file) {
    const input = el.shadowRoot.querySelector('dile-drop-file').shadowRoot.querySelector('input[type="file"]');
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    input.files = dataTransfer.files;
    input.dispatchEvent(new Event('change'));
  }

  const pngFile = () => new File(['png'], 'photo.png', { type: 'image/png' });

  it('loads the images of the endpoint when it connects', async () => {
    const el = await mount();
    expect(window.axiosInstance.get).toHaveBeenCalledWith(ENDPOINT, expect.anything());
    expect(thumbnails(el).map(button => button.querySelector('img').getAttribute('src')))
      .toEqual(['https://example.test/1-small.jpg', 'https://example.test/2-small.jpg']);
    expect(thumbnails(el)[0].getAttribute('aria-label')).toBe('A diagram');
    expect(thumbnails(el)[1].getAttribute('aria-label')).toBe('Image without description');
  });

  it('adapts the API items with mapImage', async () => {
    window.axiosInstance.get = vi.fn(() => Promise.resolve({
      status: 200,
      data: { data: [{ id: 7, small: 'https://example.test/7-small.jpg', big: 'https://example.test/7-big.jpg', description: 'Mapped' }] },
    }));
    const mapImage = (item) => ({ id: item.id, thumbnail: item.small, url: item.big, alt: item.description });
    const el = await mount({ mapImage });
    const listener = vi.fn();
    el.addEventListener('dile-image-library-selected', listener);

    thumbnails(el)[0].click();

    expect(listener.mock.calls[0][0].detail.image).toEqual({
      id: 7,
      thumbnail: 'https://example.test/7-small.jpg',
      url: 'https://example.test/7-big.jpg',
      alt: 'Mapped',
      item: { id: 7, small: 'https://example.test/7-small.jpg', big: 'https://example.test/7-big.jpg', description: 'Mapped' },
    });
  });

  it('does not load on connect with disableLoadOnStart', async () => {
    const el = document.createElement('dile-crud-image-library');
    el.endpoint = ENDPOINT;
    el.disableLoadOnStart = true;
    document.body.appendChild(el);
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(window.axiosInstance.get).not.toHaveBeenCalled();
  });

  it('selects an image with a click and chooses it with a double click', async () => {
    const el = await mount();
    const selected = vi.fn();
    const chosen = vi.fn();
    el.addEventListener('dile-image-library-selected', selected);
    el.addEventListener('dile-image-library-chosen', chosen);

    thumbnails(el)[1].click();
    await el.updateComplete;
    expect(selected.mock.calls[0][0].detail.image.id).toBe(2);
    expect(thumbnails(el)[1].getAttribute('aria-pressed')).toBe('true');
    expect(chosen).not.toHaveBeenCalled();

    thumbnails(el)[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(chosen.mock.calls[0][0].detail.image.id).toBe(1);
  });

  it('uploads a dropped image, adds it first and selects it', async () => {
    const el = await mount();
    const uploaded = vi.fn();
    const selected = vi.fn();
    el.addEventListener('dile-image-library-uploaded', uploaded);
    el.addEventListener('dile-image-library-selected', selected);

    uploadFile(el, pngFile());
    await waitFor(() => uploaded.mock.calls.length > 0);
    await el.updateComplete;

    const [url, formData] = window.axiosInstance.post.mock.calls[0];
    expect(url).toBe(ENDPOINT);
    expect(formData.get('image').name).toBe('photo.png');
    expect(el.images.map(image => image.id)).toEqual([3, 1, 2]);
    expect(selected.mock.calls[0][0].detail.image.id).toBe(3);
    expect(el.selectedId).toBe(3);
  });

  it('sends the file in uploadFieldName', async () => {
    const el = await mount({ uploadFieldName: 'file' });
    uploadFile(el, pngFile());
    await waitFor(() => window.axiosInstance.post.mock.calls.length > 0);
    expect(window.axiosInstance.post.mock.calls[0][1].get('file').name).toBe('photo.png');
  });

  it('shows the validation error of the file field when the upload fails', async () => {
    window.axiosInstance.post = vi.fn(() => Promise.reject({
      response: { status: 422, data: { message: 'Invalid data', errors: { image: ['The image is too small.'] } } },
    }));
    const el = await mount();
    const errors = vi.fn();
    el.addEventListener('dile-image-library-error', errors);

    uploadFile(el, pngFile());
    await waitFor(() => errors.mock.calls.length > 0);
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('.error').textContent).toBe('The image is too small.');
    expect(errors.mock.calls[0][0].detail).toEqual({ operation: 'upload', message: 'The image is too small.' });
    expect(el.images).toHaveLength(2);
  });

  it('does not upload a file with an extension that is not allowed', async () => {
    const el = await mount();
    uploadFile(el, new File(['text'], 'notes.txt', { type: 'text/plain' }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(window.axiosInstance.post).not.toHaveBeenCalled();
  });

  it('deletes an image after the confirmation inside its thumbnail', async () => {
    const el = await mount();
    const deleted = vi.fn();
    const selected = vi.fn();
    thumbnails(el)[0].click();
    el.addEventListener('dile-image-library-deleted', deleted);
    el.addEventListener('dile-image-library-selected', selected);

    el.shadowRoot.querySelector('.delete').click();
    await el.updateComplete;
    expect(window.axiosInstance.delete).not.toHaveBeenCalled();
    el.shadowRoot.querySelector('.confirm .yes').click();
    await waitFor(() => deleted.mock.calls.length > 0);
    await el.updateComplete;

    expect(window.axiosInstance.delete.mock.calls[0][0]).toBe(`${ENDPOINT}/1`);
    expect(deleted.mock.calls[0][0].detail.image.id).toBe(1);
    expect(el.images.map(image => image.id)).toEqual([2]);
    expect(selected.mock.calls[0][0].detail.image).toBeNull();
  });

  it('cancels a deletion with No', async () => {
    const el = await mount();
    el.shadowRoot.querySelector('.delete').click();
    await el.updateComplete;
    el.shadowRoot.querySelector('.confirm .no').click();
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.confirm')).toBeNull();
    expect(window.axiosInstance.delete).not.toHaveBeenCalled();
  });

  it('hides the drop zone and the delete buttons when they are disabled', async () => {
    const el = await mount({ disableUpload: true, disableDelete: true });
    expect(el.shadowRoot.querySelector('dile-drop-file')).toBeNull();
    expect(el.shadowRoot.querySelector('.delete')).toBeNull();
  });

  it('shows a message when there are no images', async () => {
    window.axiosInstance.get = vi.fn(() => Promise.resolve({ status: 200, data: { data: [] } }));
    const el = await mount();
    expect(el.shadowRoot.querySelector('.empty').textContent).toBe('There are no images yet.');
  });
});

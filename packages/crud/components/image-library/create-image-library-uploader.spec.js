import { describe, it, expect, afterEach, vi } from 'vitest';
import { createImageLibraryUploader } from './index.js';

const ENDPOINT = 'https://example.test/api/images';
const file = () => new File(['png'], 'photo.png', { type: 'image/png' });

describe('createImageLibraryUploader', () => {
  afterEach(() => {
    delete window.axiosInstance;
  });

  it('uploads the file to the endpoint and resolves with the url and alt of the image', async () => {
    window.axiosInstance = {
      post: vi.fn(() => Promise.resolve({ status: 201, data: { data: { id: 3, url: 'https://example.test/3.jpg', alt: '' } } })),
    };
    const upload = createImageLibraryUploader({ endpoint: ENDPOINT });

    const result = await upload(file());

    const [url, formData] = window.axiosInstance.post.mock.calls[0];
    expect(url).toBe(ENDPOINT);
    expect(formData.get('image').name).toBe('photo.png');
    expect(result.src).toBe('https://example.test/3.jpg');
    expect(result.alt).toBe('');
    expect(result.image.id).toBe(3);
  });

  it('uses uploadFieldName and mapImage', async () => {
    window.axiosInstance = {
      post: vi.fn(() => Promise.resolve({ status: 201, data: { data: { id: 3, big: 'https://example.test/3-big.jpg', description: 'Photo' } } })),
    };
    const upload = createImageLibraryUploader({
      endpoint: ENDPOINT,
      uploadFieldName: 'file',
      mapImage: (item) => ({ id: item.id, thumbnail: item.big, url: item.big, alt: item.description }),
    });

    const result = await upload(file());

    expect(window.axiosInstance.post.mock.calls[0][1].get('file').name).toBe('photo.png');
    expect(result).toMatchObject({ src: 'https://example.test/3-big.jpg', alt: 'Photo' });
  });

  it('rejects with the validation error of the file field', async () => {
    window.axiosInstance = {
      post: vi.fn(() => Promise.reject({
        response: { status: 422, data: { message: 'Invalid data', errors: { image: ['The image is too small.'] } } },
      })),
    };
    const upload = createImageLibraryUploader({ endpoint: ENDPOINT });

    await expect(upload(file())).rejects.toMatchObject({ message: 'The image is too small.', status: 422 });
  });

  it('rejects with the message of the response on other errors', async () => {
    window.axiosInstance = {
      post: vi.fn(() => Promise.reject({ response: { status: 403, data: { message: 'Forbidden' } } })),
    };
    const upload = createImageLibraryUploader({ endpoint: ENDPOINT });

    await expect(upload(file())).rejects.toMatchObject({ message: 'Forbidden', status: 403 });
  });

  it('needs an endpoint', () => {
    expect(() => createImageLibraryUploader({})).toThrow('needs an endpoint');
  });
});

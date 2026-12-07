import { describe, it, expect, afterEach } from 'vitest';
import './ajax.js';

describe('dile-ajax', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('appends arrays of files as multiple "key[]" entries when sending data as FormData', async () => {
    const el = document.createElement('dile-ajax');
    document.body.appendChild(el);
    await el.updateComplete;

    const files = [new File(['a'], 'a.txt'), new File(['b'], 'b.txt')];
    el.data = { title: 'Docs', files, empty: null };
    el._prepareFormData();

    expect(el.formData.get('title')).toBe('Docs');
    expect(el.formData.getAll('files[]').map(file => file.name)).toEqual(['a.txt', 'b.txt']);
    expect(el.formData.has('files')).toBe(false);
    expect(el.formData.has('empty')).toBe(false);
  });

  it('keeps sending other arrays as a single entry', async () => {
    const el = document.createElement('dile-ajax');
    document.body.appendChild(el);
    await el.updateComplete;

    el.data = { tags: [1, 2, 3] };
    el._prepareFormData();

    expect(el.formData.get('tags')).toBe('1,2,3');
    expect(el.formData.has('tags[]')).toBe(false);
  });

  const laravelError = (status = 422) => ({
    response: {
      status,
      headers: {},
      data: {
        message: 'The image field must be an image. (and 2 more errors)',
        errors: {
          image: ['The image field must be an image.', 'The image must be a file.'],
          title: 'The title is required.',
        },
      },
    },
  });

  const errorDetail = async (el, err) => {
    let detail;
    el.addEventListener('ajax-error', (e) => { detail = e.detail; }, { once: true });
    await el.describeError(err);
    return detail;
  };

  it('delivers 422 validation errors as { field: message } with the default adapter', async () => {
    const el = document.createElement('dile-ajax');
    document.body.appendChild(el);
    await el.updateComplete;

    const detail = await errorDetail(el, laravelError(422));

    expect(detail.status).toBe(422);
    expect(detail.message).toBe('The image field must be an image. (and 2 more errors)');
    expect(detail.errors).toEqual({
      image: 'The image field must be an image.',
      title: 'The title is required.',
    });
    expect(detail.data.errors.image).toHaveLength(2);
  });

  it('also normalizes 400 validation errors and returns [] for other errors', async () => {
    const el = document.createElement('dile-ajax');
    document.body.appendChild(el);
    await el.updateComplete;

    expect((await errorDetail(el, laravelError(400))).errors.image).toBe('The image field must be an image.');
    expect((await errorDetail(el, laravelError(500))).errors).toEqual([]);
  });

  it('returns {} when a validation response has no errors', async () => {
    const el = document.createElement('dile-ajax');
    document.body.appendChild(el);
    await el.updateComplete;

    const detail = await errorDetail(el, { response: { status: 422, headers: {}, data: { message: 'Invalid' } } });
    expect(detail.errors).toEqual({});
  });

  it('reads the errors with a custom responseAdapter', async () => {
    const el = document.createElement('dile-ajax');
    document.body.appendChild(el);
    el.responseAdapter = {
      setResponse(response) { this.response = response; },
      getValidationErrors() { return { custom: this.response.message }; },
    };
    await el.updateComplete;

    const detail = await errorDetail(el, laravelError(422));
    expect(detail.errors).toEqual({ custom: 'The image field must be an image. (and 2 more errors)' });
  });

  it('gives the adapter the same object as the ajax-error detail, with the server errors untouched', async () => {
    const el = document.createElement('dile-ajax');
    document.body.appendChild(el);
    let received;
    el.responseAdapter = {
      setResponse(response) { this.response = response; received = response; },
      // Written for the ajax-error detail: `data` is the server response
      getValidationErrors() { return { image: this.response.data.errors.image.join(' ') }; },
    };
    await el.updateComplete;

    const detail = await errorDetail(el, laravelError(422));
    expect(received.status).toBe(422);
    expect(received.message).toBe('The image field must be an image. (and 2 more errors)');
    expect(received.errors.image).toHaveLength(2);
    expect(detail.errors).toEqual({ image: 'The image field must be an image. The image must be a file.' });
  });

  it('uses the deprecated getValidationErrors function when it is set', async () => {
    const el = document.createElement('dile-ajax');
    document.body.appendChild(el);
    el.getValidationErrors = (data) => data.errors;
    await el.updateComplete;

    const detail = await errorDetail(el, laravelError(422));
    expect(detail.errors.image).toHaveLength(2);
  });
});

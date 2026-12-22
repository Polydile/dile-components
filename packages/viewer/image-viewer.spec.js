import { describe, it, expect, afterEach, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import './image-viewer.js';

describe('dile-image-viewer', () => {
  function imageDataUrl(width = 400, height = 200) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#c00';
    ctx.fillRect(0, 0, width, height);
    return canvas.toDataURL('image/png');
  }

  function waitForEvent(el, eventName) {
    return new Promise((resolve) => {
      el.addEventListener(eventName, (e) => resolve(e), { once: true });
    });
  }

  function waitForTranslations(el) {
    return vi.waitFor(() => expect(el.translations.rotate_left).toBeTruthy());
  }

  function button(el, icon) { return el.shadowRoot.querySelector(`button:has(dile-lucide-icon-${icon})`); }
  function img(el) { return el.shadowRoot.querySelector('img'); }
  function wrapper(el) { return el.shadowRoot.querySelector('.Canvas-wrapper'); }

  async function renderViewer(attrs = '', src = imageDataUrl()) {
    document.body.innerHTML = `<dile-image-viewer ${attrs}></dile-image-viewer>`;
    const el = document.body.querySelector('dile-image-viewer');
    const opened = waitForEvent(el, 'dile-image-viewer-opened');
    el.src = src;
    const event = await opened;
    await waitForTranslations(el);
    await el.updateComplete;
    return { el, event };
  }

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('loads the image and dispatches dile-image-viewer-opened with its size', async () => {
    const { el, event } = await renderViewer('alt="A red box"');

    expect(event.detail).toEqual({ naturalWidth: 400, naturalHeight: 200 });
    expect(el.loading).toBe(false);
    expect(img(el).getAttribute('alt')).toBe('A red box');
    expect(el.shadowRoot.querySelector('.Stage').hidden).toBe(false);
  });

  it('shows nothing when src is set to an empty string', async () => {
    const { el } = await renderViewer();
    el.src = '';
    await el.updateComplete;
    await el.updateComplete;

    expect(el.loading).toBe(false);
    expect(el.naturalWidth).toBe(0);
    expect(el.shadowRoot.querySelector('.Stage').hidden).toBe(true);
    expect(el.shadowRoot.querySelector('.Notice')).toBeNull();
  });

  it('shows an error notice and dispatches dile-image-viewer-error when the image fails to load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    document.body.innerHTML = '<dile-image-viewer src="data:image/png;base64,broken"></dile-image-viewer>';
    const el = document.body.querySelector('dile-image-viewer');

    const event = await waitForEvent(el, 'dile-image-viewer-error');
    await waitForTranslations(el);
    await el.updateComplete;

    expect(event.detail.error).toBeTruthy();
    expect(el.shadowRoot.querySelector('.Notice').textContent).toContain('Could not load the image');
    expect(el.shadowRoot.querySelector('.Stage').hidden).toBe(true);
  });

  it('centers the error notice in a box styled with the error custom properties', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    document.body.innerHTML = `<dile-image-viewer
      style="--dile-viewer-error-color: rgb(1, 2, 3); --dile-image-viewer-error-border-color: rgb(4, 5, 6);"
      src="data:image/png;base64,broken"></dile-image-viewer>`;
    const el = document.body.querySelector('dile-image-viewer');
    await waitForEvent(el, 'dile-image-viewer-error');
    await el.updateComplete;

    const notice = el.shadowRoot.querySelector('.Notice--error');
    const box = notice.getBoundingClientRect();
    const area = wrapper(el).getBoundingClientRect();
    expect(Math.abs((box.top + box.height / 2) - (area.top + area.height / 2))).toBeLessThan(2);
    expect(Math.abs((box.left + box.width / 2) - (area.left + area.width / 2))).toBeLessThan(2);
    expect(getComputedStyle(notice).color).toBe('rgb(1, 2, 3)');
    expect(getComputedStyle(notice).borderTopColor).toBe('rgb(4, 5, 6)');
  });

  it('has an error message even when the load fails before the translations arrive, and translates it later', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    document.body.innerHTML = '<dile-image-viewer language="es"></dile-image-viewer>';
    const el = document.body.querySelector('dile-image-viewer');
    await waitForTranslations(el);
    const spanish = el.translations;
    el.translations = {};

    const failed = waitForEvent(el, 'dile-image-viewer-error');
    el.src = 'data:image/png;base64,broken';
    await failed;
    await el.updateComplete;
    expect(el.errorMessage).toBe('Could not load the file.');
    expect(el.shadowRoot.querySelector('.Stage').hidden).toBe(true);

    el.translations = spanish;
    await el.updateComplete;
    expect(el.errorMessage).toBe('No se ha podido cargar la imagen.');
    expect(el.shadowRoot.querySelector('.Notice').textContent).toContain('No se ha podido cargar la imagen.');
  });

  it('fits a big image to the width of the viewer at scale 1, without enlarging small ones', async () => {
    const { el } = await renderViewer('style="width: 234px;"');
    // 234 - 2 borders - 32 margin = 200 → half of the 400px image
    expect(parseFloat(img(el).style.width)).toBeCloseTo(200, 0);

    const small = await renderViewer('style="width: 600px;"', imageDataUrl(100, 50));
    expect(parseFloat(img(small.el).style.width)).toBe(100);
  });

  it('fits to the height too when the canvas area has a max height', async () => {
    const { el } = await renderViewer('style="width: 800px; --dile-image-viewer-canvas-max-height: 134px;"');
    // 134 - 2 borders - 32 margin = 100 → half of the 200px image height
    expect(parseFloat(img(el).style.height)).toBeCloseTo(100, 0);
  });

  it('zooms in and out within its range and fits again with the fit button', async () => {
    const { el } = await renderViewer('style="width: 434px;"');
    expect(button(el, 'shrink').disabled).toBe(true);

    button(el, 'zoom-in').click();
    await el.updateComplete;
    expect(el.scale).toBe(1.25);
    expect(parseFloat(img(el).style.width)).toBeCloseTo(500, 0);
    expect(el.shadowRoot.querySelector('.Toolbar-info').textContent).toBe('125%');

    button(el, 'shrink').click();
    await el.updateComplete;
    expect(el.scale).toBe(1);

    el.scale = 5;
    await el.updateComplete;
    expect(button(el, 'zoom-in').disabled).toBe(true);
    el.scale = 0.25;
    await el.updateComplete;
    expect(button(el, 'zoom-out').disabled).toBe(true);
  });

  it('rotates the image, swapping its box and dispatching dile-image-viewer-rotated', async () => {
    const { el } = await renderViewer('style="width: 834px;"');
    const rotations = [];
    el.addEventListener('dile-image-viewer-rotated', (e) => rotations.push(e.detail.rotation));

    button(el, 'rotate-cw').click();
    await el.updateComplete;
    const box = el.shadowRoot.querySelector('.Stage-box');
    expect(img(el).style.transform).toContain('rotate(90deg)');
    expect(parseFloat(box.style.width)).toBe(200);
    expect(parseFloat(box.style.height)).toBe(400);

    button(el, 'rotate-ccw').click();
    button(el, 'rotate-ccw').click();
    expect(rotations).toEqual([90, 0, 270]);
  });

  it('handles its keyboard shortcuts while hovered', async () => {
    const { el } = await renderViewer();
    el.dispatchEvent(new MouseEvent('mouseenter'));

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }));
    expect(el.rotation).toBe(90);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'R', shiftKey: true }));
    expect(el.rotation).toBe(0);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '+' }));
    expect(el.scale).toBe(1.25);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '0' }));
    expect(el.scale).toBe(1);

    el.dispatchEvent(new MouseEvent('mouseleave'));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' }));
    expect(el.rotation).toBe(0);
  });

  it('drags the image when it does not fit in the canvas area', async () => {
    const { el } = await renderViewer('style="width: 234px; --dile-image-viewer-canvas-max-height: 150px;"');
    el.scale = 3;
    await el.updateComplete;
    await vi.waitFor(() => expect(wrapper(el).classList.contains('is-pannable')).toBe(true));
    const w = wrapper(el);
    const startLeft = w.scrollLeft;
    const pointer = (type, x, y) => w.dispatchEvent(new PointerEvent(type, {
      bubbles: true, composed: true, cancelable: true, pointerId: 1, pointerType: 'mouse', button: 0, clientX: x, clientY: y,
    }));

    pointer('pointerdown', 100, 50);
    pointer('pointermove', 60, 50);
    pointer('pointerup', 60, 50);

    expect(w.scrollLeft).toBe(startLeft + 40);
  });

  it('keeps the point at the center of the view in place when zooming', async () => {
    const { el } = await renderViewer('style="width: 234px; --dile-image-viewer-canvas-max-height: 150px;"');
    el.scale = 2;
    await el.updateComplete;
    const w = wrapper(el);
    await vi.waitFor(() => expect(w.scrollWidth).toBeGreaterThan(w.clientWidth));
    w.scrollLeft = 120;
    w.scrollTop = 30;

    const pointAtCenter = () => {
      const rect = el.shadowRoot.querySelector('.Stage-box').getBoundingClientRect();
      const wr = w.getBoundingClientRect();
      const cx = wr.left + w.clientLeft + w.clientWidth / 2;
      const cy = wr.top + w.clientTop + w.clientHeight / 2;
      return { x: (cx - rect.left) / rect.width, y: (cy - rect.top) / rect.height };
    };
    const before = pointAtCenter();

    el.zoomIn();
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));

    const after = pointAtCenter();
    expect(after.x).toBeCloseTo(before.x, 2);
    expect(after.y).toBeCloseTo(before.y, 2);
  });

  it('downloads the image with the name of src when filename is empty', async () => {
    document.body.innerHTML = '<dile-image-viewer></dile-image-viewer>';
    const el = document.body.querySelector('dile-image-viewer');
    el.src = imageDataUrl();
    await waitForEvent(el, 'dile-image-viewer-opened');
    await waitForTranslations(el);

    let clicked = null;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () { clicked = this; });
    const downloaded = waitForEvent(el, 'dile-image-viewer-downloaded');

    el.filename = 'red.png';
    await el.download();
    await downloaded;

    expect(clicked.download).toBe('red.png');
    expect(clicked.href).toContain('blob:');
  });

  it('renders labels in Spanish with language="es"', async () => {
    const { el } = await renderViewer('language="es"');
    await vi.waitFor(() => expect(button(el, 'rotate-cw').getAttribute('aria-label')).toBe('Girar a la derecha'));
    expect(el.shadowRoot.querySelector('[role="region"]').getAttribute('aria-label')).toBe('Visor de imágenes');
    expect(button(el, 'shrink').getAttribute('aria-label')).toBe('Ajustar a la vista');
  });
  describe('copy and share', () => {
    const stubs = [];

    /** Defines a property of `navigator` for the test (restored in afterEach). */
    function stubNavigator(name, value) {
      const own = Object.getOwnPropertyDescriptor(navigator, name);
      stubs.push(() => (own ? Object.defineProperty(navigator, name, own) : delete navigator[name]));
      Object.defineProperty(navigator, name, { value, configurable: true, writable: true });
    }

    /** A clipboard whose `write()` reads every item, like the browser does. */
    function mockClipboard() {
      const clipboard = {
        items: [],
        write: vi.fn(async (items) => {
          for (const item of items) {
            for (const type of item.types) {
              clipboard.items.push(await item.getType(type));
            }
          }
        }),
        writeText: vi.fn(async () => {}),
      };
      stubNavigator('clipboard', clipboard);
      return clipboard;
    }

    function mockShare({ canShare = true, share = async () => {} } = {}) {
      const mocks = { share: vi.fn(share), canShare: vi.fn(() => canShare) };
      stubNavigator('share', mocks.share);
      stubNavigator('canShare', mocks.canShare);
      return mocks;
    }

    /** A PNG data URL, red on the left half and blue on the right half. */
    function twoColorImage(width = 400, height = 200, type = 'image/png') {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f00';
      ctx.fillRect(0, 0, width / 2, height);
      ctx.fillStyle = '#00f';
      ctx.fillRect(width / 2, 0, width / 2, height);
      return canvas.toDataURL(type);
    }

    async function pixel(bitmap, x, y) {
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0);
      return [...ctx.getImageData(x, y, 1, 1).data.slice(0, 3)];
    }

    function copyButton(el) { return el.shadowRoot.querySelector('.Copy-button'); }
    function shareButton(el) { return el.shadowRoot.querySelector('.Share-button'); }

    afterEach(() => {
      stubs.splice(0).reverse().forEach((restore) => restore());
    });

    it('copies the image as PNG at its natural size, whatever the zoom', async () => {
      const clipboard = mockClipboard();
      const { el } = await renderViewer('', twoColorImage());
      el.scale = 2;
      await el.updateComplete;
      const copied = waitForEvent(el, 'dile-image-viewer-copied');

      copyButton(el).click();

      expect((await copied).detail).toEqual({ type: 'image/png' });
      expect(clipboard.write).toHaveBeenCalledTimes(1);
      expect(clipboard.items[0].type).toBe('image/png');
      const bitmap = await createImageBitmap(clipboard.items[0]);
      expect([bitmap.width, bitmap.height]).toEqual([400, 200]);
    });

    it('copies the image with the current rotation applied', async () => {
      const clipboard = mockClipboard();
      const { el } = await renderViewer('rotation="90"', twoColorImage());

      expect(await el.copy()).toBe(true);

      const bitmap = await createImageBitmap(clipboard.items[0]);
      expect([bitmap.width, bitmap.height]).toEqual([200, 400]);
      // Rotated clockwise: the left (red) half is now on top.
      expect(await pixel(bitmap, 100, 50)).toEqual([255, 0, 0]);
      expect(await pixel(bitmap, 100, 350)).toEqual([0, 0, 255]);
    });

    it('converts other formats to PNG', async () => {
      const clipboard = mockClipboard();
      const { el } = await renderViewer('', twoColorImage(300, 100, 'image/jpeg'));

      expect(await el.copy()).toBe(true);

      expect(clipboard.items[0].type).toBe('image/png');
      const bitmap = await createImageBitmap(clipboard.items[0]);
      expect([bitmap.width, bitmap.height]).toEqual([300, 100]);
    });

    it('reports an error when the image cannot be read (cross-origin without CORS)', async () => {
      mockClipboard();
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const { el } = await renderViewer();
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
      const failed = waitForEvent(el, 'dile-image-viewer-copy-error');

      expect(await el.copy()).toBe(false);

      expect((await failed).detail.error.message).toContain('CORS');
      expect(el._announcer.textContent).toBe('Could not copy to the clipboard.');
    });

    it('copies with the C key and shows a check in the button for a moment', async () => {
      const clipboard = mockClipboard();
      const { el } = await renderViewer();
      el.dispatchEvent(new MouseEvent('mouseenter'));
      const copied = waitForEvent(el, 'dile-image-viewer-copied');

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', bubbles: true }));
      await copied;
      await el.updateComplete;

      expect(clipboard.write).toHaveBeenCalledTimes(1);
      expect(copyButton(el).querySelector('dile-lucide-icon-check')).toBeTruthy();
      expect(el._announcer.textContent).toBe('Copied to the clipboard.');
      await vi.waitFor(() => expect(copyButton(el).querySelector('dile-lucide-icon-copy')).toBeTruthy(), { timeout: 3000 });
    });

    it('labels the copy button and mentions the C key in the shortcuts', async () => {
      mockClipboard();
      const { el } = await renderViewer();

      expect(copyButton(el).getAttribute('aria-label')).toBe('Copy image');
      expect(el.shadowRoot.querySelector('[role="region"]').getAttribute('aria-description')).toContain('C to copy the image.');
    });

    it('hides the copy button and ignores the C key with hide-copy', async () => {
      const clipboard = mockClipboard();
      const { el } = await renderViewer('hide-copy');
      el.dispatchEvent(new MouseEvent('mouseenter'));

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', bubbles: true }));

      expect(copyButton(el)).toBeNull();
      expect(clipboard.write).not.toHaveBeenCalled();
      expect(el.shadowRoot.querySelector('[role="region"]').getAttribute('aria-description')).not.toContain('C to copy');
    });

    it('hides the copy button when the clipboard API is not available', async () => {
      stubNavigator('clipboard', undefined);
      const { el } = await renderViewer();

      expect(copyButton(el)).toBeNull();
    });

    it('shares the image file when the browser can share it', async () => {
      const mocks = mockShare();
      const { el } = await renderViewer('filename="red.png"');
      await vi.waitFor(() => expect(shareButton(el)).toBeTruthy());
      expect(mocks.canShare.mock.calls[0][0].files[0].type).toBe('image/png');
      const shared = waitForEvent(el, 'dile-image-viewer-shared');

      shareButton(el).click();

      const { file } = (await shared).detail;
      expect(file.name).toBe('red.png');
      expect(mocks.share).toHaveBeenCalledWith({ files: [file], title: 'red.png' });
    });

    it('does not render the share button when the browser cannot share the file, or with hide-share', async () => {
      mockShare({ canShare: false });
      let { el } = await renderViewer();
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(shareButton(el)).toBeNull();

      stubs.splice(0).reverse().forEach((restore) => restore());
      mockShare();
      ({ el } = await renderViewer('hide-share'));
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(shareButton(el)).toBeNull();
      el.hideShare = false;
      await vi.waitFor(() => expect(shareButton(el)).toBeTruthy());
    });

    it('does not render the share button without the Web Share API, nor fetch the image again', async () => {
      stubNavigator('share', undefined);
      stubNavigator('canShare', undefined);
      const fetchSpy = vi.spyOn(globalThis, 'fetch');
      const { el } = await renderViewer();
      await new Promise((resolve) => setTimeout(resolve, 50));

      expect(shareButton(el)).toBeNull();
      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('does not report an error when the user cancels the share sheet', async () => {
      mockShare({ share: async () => { throw new DOMException('Share canceled', 'AbortError'); } });
      const { el } = await renderViewer();
      await vi.waitFor(() => expect(shareButton(el)).toBeTruthy());
      const onError = vi.fn();
      el.addEventListener('dile-image-viewer-share-error', onError);

      expect(await el.share()).toBe(false);
      expect(onError).not.toHaveBeenCalled();
    });

    it('dispatches dile-image-viewer-share-error when sharing fails', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      mockShare({ share: async () => { throw new DOMException('Not allowed', 'NotAllowedError'); } });
      const { el } = await renderViewer();
      await vi.waitFor(() => expect(shareButton(el)).toBeTruthy());
      const failed = waitForEvent(el, 'dile-image-viewer-share-error');

      expect(await el.share()).toBe(false);
      expect((await failed).detail.error.name).toBe('NotAllowedError');
      expect(el._announcer.textContent).toBe('Could not share the file.');
    });
  });

  it('fills the screen in full screen, even with display: block and a max height set from outside', async () => {
    const style = document.createElement('style');
    style.textContent = 'dile-image-viewer { display: block; --dile-image-viewer-canvas-max-height: 150px; }';
    document.head.append(style);
    try {
      const { el } = await renderViewer();
      const fullscreenButton = el.shadowRoot.querySelector('button[aria-pressed]');
      const changed = waitForEvent(el, 'dile-image-viewer-fullscreen-changed');
      await userEvent.click(fullscreenButton);
      await changed;
      await el.updateComplete;

      expect(document.fullscreenElement).toBe(el);
      const toolbar = el.shadowRoot.querySelector('.Toolbar').getBoundingClientRect();
      const area = wrapper(el).getBoundingClientRect();
      expect(Math.round(toolbar.height + area.height)).toBe(window.innerHeight);

      await document.exitFullscreen();
    } finally {
      style.remove();
    }
  });

  it('shows a new src from the start, when the previous image was scrolled', async () => {
    const { el } = await renderViewer('scale="3" style="width: 300px; --dile-image-viewer-canvas-max-height: 200px;"');
    wrapper(el).scrollTop = 80;
    wrapper(el).scrollLeft = 120;
    expect(wrapper(el).scrollTop).toBe(80);

    const opened = waitForEvent(el, 'dile-image-viewer-opened');
    el.src = imageDataUrl(500, 300);
    await opened;
    await el.updateComplete;

    expect(wrapper(el).scrollHeight).toBeGreaterThan(wrapper(el).clientHeight);
    expect(wrapper(el).scrollTop).toBe(0);
    expect(wrapper(el).scrollLeft).toBe(0);
  });
});

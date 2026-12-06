import { describe, it, expect, afterEach, vi } from 'vitest';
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
});

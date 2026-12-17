import { describe, expect, it, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import { html, render } from 'lit';
import './sortable.js';
import { moveItem } from './index.js';

async function mount(template) {
  const container = document.createElement('div');
  document.body.append(container);
  render(template, container);
  const element = container.firstElementChild;
  await element.updateComplete;
  return element;
}

const template = html`
  <dile-sortable>
    <div style="height: 40px"><span data-sortable-handle tabindex="0">≡</span> A</div>
    <div style="height: 40px"><span data-sortable-handle tabindex="0">≡</span> B</div>
    <div style="height: 40px"><span data-sortable-handle tabindex="0">≡</span> C</div>
    <div style="height: 40px">D without handle</div>
  </dile-sortable>
`;

const listen = (el) => {
  const events = [];
  el.addEventListener('dile-sortable-change', (e) => events.push(e.detail));
  return events;
};

const pointer = (target, type, clientY) => {
  target.dispatchEvent(new PointerEvent(type, {
    bubbles: true,
    composed: true,
    pointerId: 1,
    isPrimary: true,
    button: 0,
    clientY,
  }));
};

const handleOf = (el, index) => el.children[index].querySelector('[data-sortable-handle]');
const centerOf = (el, index) => {
  const rect = el.children[index].getBoundingClientRect();
  return rect.top + rect.height / 2;
};

describe('dile-sortable', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('emits from/to when dragging an item by its handle', async () => {
    const el = await mount(template);
    const events = listen(el);
    const start = centerOf(el, 0);

    pointer(handleOf(el, 0), 'pointerdown', start);
    pointer(el, 'pointermove', start + 90);
    pointer(el, 'pointerup', start + 90);

    expect(events).toEqual([{ from: 0, to: 2 }]);
  });

  it('emits the upward movement', async () => {
    const el = await mount(template);
    const events = listen(el);
    const start = centerOf(el, 2);

    pointer(handleOf(el, 2), 'pointerdown', start);
    pointer(el, 'pointermove', start - 50);
    pointer(el, 'pointerup', start - 50);

    expect(events).toEqual([{ from: 2, to: 1 }]);
  });

  it('emits nothing when dropped at the same position', async () => {
    const el = await mount(template);
    const events = listen(el);
    const start = centerOf(el, 1);

    pointer(handleOf(el, 1), 'pointerdown', start);
    pointer(el, 'pointermove', start + 5);
    pointer(el, 'pointerup', start + 5);

    expect(events).toEqual([]);
    expect(el.children[1].style.transform).toBe('');
  });

  it('ignores drags that do not start on a handle', async () => {
    const el = await mount(template);
    const events = listen(el);
    const start = centerOf(el, 3);

    pointer(el.children[3], 'pointerdown', start);
    pointer(el, 'pointermove', start - 90);
    pointer(el, 'pointerup', start - 90);

    expect(events).toEqual([]);
  });

  it('emits nothing when the drag is cancelled', async () => {
    const el = await mount(template);
    const events = listen(el);
    const start = centerOf(el, 0);

    pointer(handleOf(el, 0), 'pointerdown', start);
    pointer(el, 'pointermove', start + 90);
    pointer(el, 'pointercancel', start + 90);

    expect(events).toEqual([]);
  });

  it('moves with Alt+arrows from the handle', async () => {
    const el = await mount(template);
    const events = listen(el);
    const key = (index, k) => handleOf(el, index).dispatchEvent(
      new KeyboardEvent('keydown', { key: k, altKey: true, bubbles: true, composed: true }),
    );

    key(1, 'ArrowDown');
    key(1, 'ArrowUp');
    key(0, 'ArrowUp');

    expect(events).toEqual([{ from: 1, to: 2 }, { from: 1, to: 0 }]);
  });

  it('does nothing when disabled', async () => {
    const el = await mount(template);
    el.disabled = true;
    const events = listen(el);
    handleOf(el, 0).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, composed: true }),
    );
    expect(events).toEqual([]);
  });

  describe('threshold', () => {
    const isDragging = (el) => el.dragging || !!el.querySelector('[data-sortable-dragging]');

    it('does not apply the drag state until the pointer moves beyond it', async () => {
      const el = await mount(template);
      const events = listen(el);
      const start = centerOf(el, 0);

      expect(el.threshold).toBe(4);
      pointer(handleOf(el, 0), 'pointerdown', start);
      expect(isDragging(el)).toBe(false);
      pointer(el, 'pointermove', start + 3);
      expect(isDragging(el)).toBe(false);
      expect(el.children[0].getAttribute('style')).toBe('height: 40px');
      pointer(el, 'pointermove', start + 50);
      expect(isDragging(el)).toBe(true);
      pointer(el, 'pointerup', start + 50);

      expect(isDragging(el)).toBe(false);
      expect(events).toEqual([{ from: 0, to: 1 }]);
    });

    it('can drag again after a release without movement', async () => {
      const el = await mount(template);
      const events = listen(el);
      const start = centerOf(el, 0);

      pointer(handleOf(el, 0), 'pointerdown', start);
      pointer(el, 'pointerup', start);
      expect(isDragging(el)).toBe(false);
      expect(events).toEqual([]);

      pointer(handleOf(el, 0), 'pointerdown', start);
      pointer(el, 'pointermove', start + 90);
      pointer(el, 'pointerup', start + 90);
      expect(events).toEqual([{ from: 0, to: 2 }]);
    });

    it('keeps the click and the focus of a control inside the handle', async () => {
      const el = await mount(html`
        <dile-sortable>
          <div data-sortable-handle><button>Open</button></div>
          <div data-sortable-handle>Other</div>
        </dile-sortable>
      `);
      const button = el.querySelector('button');
      const clicks = [];
      let dragged = false;
      el.addEventListener('click', (e) => clicks.push(e.target));
      el.addEventListener('pointerup', () => (dragged = isDragging(el)));

      await userEvent.click(button);

      expect(clicks).toEqual([button]);
      expect(document.activeElement).toBe(button);
      expect(dragged).toBe(false);
    });

    it('starts the drag at once with threshold 0', async () => {
      const el = await mount(template);
      el.threshold = 0;
      const start = centerOf(el, 0);

      pointer(handleOf(el, 0), 'pointerdown', start);
      expect(isDragging(el)).toBe(true);
      pointer(el, 'pointerup', start);
      expect(isDragging(el)).toBe(false);
    });

    it('prevents the native drag of the content of a pressed handle', async () => {
      const el = await mount(template);
      const dragStart = () => {
        const event = new DragEvent('dragstart', { bubbles: true, composed: true, cancelable: true });
        handleOf(el, 0).dispatchEvent(event);
        return event.defaultPrevented;
      };
      expect(dragStart()).toBe(false);
      pointer(handleOf(el, 0), 'pointerdown', centerOf(el, 0));
      expect(dragStart()).toBe(true);
      pointer(el, 'pointerup', centerOf(el, 0));
    });
  });

  describe('handles inside the shadow DOM and nested sortables', () => {
    const nestedTemplate = html`
      <dile-sortable>
        <div>
          <span data-sortable-handle tabindex="0">≡</span>
          <dile-sortable>
            <div style="height: 40px"><span data-sortable-handle tabindex="0">≡</span> A1</div>
            <div style="height: 40px"><span data-sortable-handle tabindex="0">≡</span> A2</div>
          </dile-sortable>
        </div>
        <div style="height: 40px"><span data-sortable-handle tabindex="0">≡</span> B</div>
      </dile-sortable>
    `;

    // The event of the inner sortable bubbles, so the emitters are told apart by the target.
    const mountNested = async () => {
      const outer = await mount(nestedTemplate);
      const inner = outer.querySelector('dile-sortable');
      await inner.updateComplete;
      const events = [];
      outer.addEventListener('dile-sortable-change', (e) => {
        events.push([e.target === inner ? 'inner' : 'outer', e.detail]);
      });
      return { outer, inner, events };
    };

    it('only the inner sortable handles a drag of its items', async () => {
      const { outer, inner, events } = await mountNested();
      const start = centerOf(inner, 0);

      pointer(handleOf(inner, 0), 'pointerdown', start);
      pointer(inner, 'pointermove', start + 50);
      expect(inner.dragging).toBe(true);
      expect(outer.dragging).toBe(false);
      expect(outer.children[0].hasAttribute('data-sortable-dragging')).toBe(false);
      pointer(inner, 'pointerup', start + 50);

      expect(events).toEqual([['inner', { from: 0, to: 1 }]]);
    });

    it('only the inner sortable handles Alt+arrows on its handles', async () => {
      const { inner, events } = await mountNested();
      const key = (k) => handleOf(inner, 0).dispatchEvent(
        new KeyboardEvent('keydown', { key: k, altKey: true, bubbles: true, composed: true }),
      );

      key('ArrowDown');
      key('ArrowUp');

      expect(events).toEqual([['inner', { from: 0, to: 1 }]]);
    });

    it('the outer sortable still sorts by its own handles', async () => {
      const { outer, inner, events } = await mountNested();
      const start = centerOf(outer, 0);

      pointer(handleOf(outer, 0), 'pointerdown', start);
      pointer(outer, 'pointermove', start + 150);
      expect(inner.dragging).toBe(false);
      pointer(outer, 'pointerup', start + 150);
      handleOf(outer, 1).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true, composed: true }),
      );

      expect(events).toEqual([
        ['outer', { from: 0, to: 1 }],
        ['outer', { from: 1, to: 0 }],
      ]);
    });

    it('finds handles and inner sortables inside the shadow DOM of the items', async () => {
      const outer = await mount(html`<dile-sortable><div></div><div style="height: 40px"></div></dile-sortable>`);
      const root = outer.children[0].attachShadow({ mode: 'open' });
      render(html`
        <span data-sortable-handle>≡</span>
        <dile-sortable>
          <div style="height: 40px"><span data-sortable-handle>≡</span></div>
          <div style="height: 40px"><span data-sortable-handle>≡</span></div>
        </dile-sortable>
      `, root);
      const inner = root.querySelector('dile-sortable');
      const events = listen(outer);
      const innerEvents = listen(inner);
      const altDown = (target) => target.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, composed: true }),
      );

      altDown(root.querySelector('[data-sortable-handle]'));
      expect(events).toEqual([{ from: 0, to: 1 }]);
      expect(innerEvents).toEqual([]);

      altDown(handleOf(inner, 0));
      expect(innerEvents).toEqual([{ from: 0, to: 1 }]);
      // Only the event of the inner one, that bubbles.
      expect(events).toHaveLength(2);
    });
  });
});

describe('moveItem', () => {
  it('returns a copy with the item moved', () => {
    const original = ['a', 'b', 'c', 'd'];
    expect(moveItem(original, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(original, 3, 1)).toEqual(['a', 'd', 'b', 'c']);
    expect(original).toEqual(['a', 'b', 'c', 'd']);
  });
});

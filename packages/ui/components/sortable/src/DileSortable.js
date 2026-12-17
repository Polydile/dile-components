import { LitElement, html, css } from 'lit';
import { startPointerDrag, transitionDuration } from '../../../lib/drag/pointerDrag.js';

/**
 * Container that lets the user reorder its children dragging them by a handle, with the mouse,
 * a finger or the keyboard (Alt+Up / Alt+Down on a focused handle).
 *
 * The component does NOT move the DOM. It only previews the movement with transforms and, on
 * drop, emits `dile-sortable-change` with the `from` and `to` indexes. The consumer reorders
 * its data and renders again (in Lit, with `repeat()` and a stable key). The `moveItem(array, from, to)`
 * helper returns the reordered copy.
 *
 * Each child must contain a handle marked with `data-sortable-handle` (it can live inside the
 * child's shadow DOM). Give it `touch-action: none` and `tabindex="0"`. While dragging, the child
 * gets the `data-sortable-dragging` attribute.
 *
 * Sortables can be nested: a handle only moves the items of its nearest `dile-sortable`. The event
 * of the inner one bubbles through the outer one: check `e.target === e.currentTarget` in its listener.
 *
 * @fires dile-sortable-change - When an item is dropped in a new position, or moved with the keyboard. Bubbles and is composed. `detail`: `{ from, to }`: the old and the new index of the item.
 * @slot - The sortable items. Each one needs a `data-sortable-handle` element.
 * @cssprop [--dile-sortable-transition-duration=150ms] - Duration of the movement of the other items. `0ms` with `prefers-reduced-motion: reduce`.
 * @cssprop [--dile-sortable-dragging-shadow=0 6px 16px rgba(0, 0, 0, 0.18)] - Shadow of the dragged item.
 * @cssprop --dile-sortable-dragging-background-color - Background of the dragged item. Unset by default: the background does not change.
 */
export class DileSortable extends LitElement {
  static styles = css`
    :host {
      display: block;
      position: relative;
    }
    :host([dragging]) {
      cursor: grabbing;
      user-select: none;
      -webkit-user-select: none;
    }
  `;

  static properties = {
    /** Disables reordering. */
    disabled: { type: Boolean },
    /** Reflected (`dragging` attribute) while an item is being dragged. Read-only in practice. */
    dragging: { type: Boolean, reflect: true },
    /**
     * Pixels the pointer has to move up or down from where it was pressed to start dragging. A
     * release before that is a normal click on the handle. With `0`, the drag starts as soon as
     * the handle is pressed.
     */
    threshold: { type: Number },
  };

  constructor() {
    super();
    this.disabled = false;
    this.dragging = false;
    this.threshold = 4;
    this._drag = null;
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onDragStart = this._onDragStart.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener('pointerdown', this._onPointerDown);
    this.addEventListener('keydown', this._onKeyDown);
    this.addEventListener('dragstart', this._onDragStart);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener('pointerdown', this._onPointerDown);
    this.removeEventListener('keydown', this._onKeyDown);
    this.removeEventListener('dragstart', this._onDragStart);
    this._drag?.session.cancel();
  }

  render() {
    return html`<slot></slot>`;
  }

  /** The children that can be reordered (the direct children of the element). */
  get items() {
    return Array.from(this.children);
  }

  /** Returns the handle and the direct child involved in an event, if any. */
  _resolveTarget(e) {
    const path = e.composedPath();
    const handle = path.find((node) => node instanceof Element && node.hasAttribute('data-sortable-handle'));
    if (!handle) return null;
    // With nested sortables, the handle belongs to the nearest one only.
    const owner = path.slice(path.indexOf(handle) + 1).find((node) => node instanceof DileSortable);
    if (owner !== this) return null;
    const item = path.find((node) => node instanceof Element && node.parentElement === this);
    if (!item) return null;
    return { handle, item };
  }

  /** The native drag of a link or an image inside the handle would cancel the pointer events. */
  _onDragStart(e) {
    if (this._drag) e.preventDefault();
  }

  _onPointerDown(e) {
    // A press whose release was lost, because the pressed element was removed before dragging.
    if (e.isPrimary && this._drag && !this._drag.session.started) this._drag.session.cancel();
    if (this.disabled || this._drag || !e.isPrimary || e.button !== 0) return;
    const target = this._resolveTarget(e);
    if (!target) return;
    const waits = this.threshold > 0;
    if (!waits) e.preventDefault();

    const items = this.items;
    const from = items.indexOf(target.item);
    const rects = items.map((item) => item.getBoundingClientRect());
    const draggedRect = rects[from];
    const gap =
      items.length > 1
        ? Math.max(
            0,
            from > 0 ? draggedRect.top - rects[from - 1].bottom : rects[from + 1].top - draggedRect.bottom,
          )
        : 0;

    this._drag = {
      handle: target.handle,
      item: target.item,
      items,
      rects,
      from,
      to: from,
      shift: draggedRect.height + gap,
    };
    this._drag.session = startPointerDrag(this, e, {
      threshold: this.threshold,
      onStart: () => {
        if (waits) this._capturePointer(this, e.pointerId);
        this._startDrag();
      },
      onMove: (dy) => this._updatePositions(dy),
      onEnd: (commit) => this._finishDrag(commit),
      onRelease: () => {
        this._drag = null;
      },
    });
    // The click goes to the element that captures the pointer. Until the drag starts, that is
    // the pressed one, so a release is a normal click on it. Its events bubble to this element.
    if (waits) this._capturePointer(e.composedPath()[0], e.pointerId);
  }

  _capturePointer(element, pointerId) {
    try {
      element.setPointerCapture(pointerId);
    } catch {
      // Synthetic events (tests) have no active pointer to capture.
    }
  }

  _startDrag() {
    const { item, items } = this._drag;
    this.dragging = true;
    const style = getComputedStyle(this);
    const duration = transitionDuration(this, '--dile-sortable-transition-duration', '150ms', style);
    item.setAttribute('data-sortable-dragging', '');
    Object.assign(item.style, {
      position: 'relative',
      zIndex: '2',
      transition: 'none',
      boxShadow:
        style.getPropertyValue('--dile-sortable-dragging-shadow').trim() || '0 6px 16px rgba(0, 0, 0, 0.18)',
    });
    const background = style.getPropertyValue('--dile-sortable-dragging-background-color').trim();
    if (background) {
      item.style.backgroundColor = background;
    }
    items.forEach((other) => {
      if (other !== item) {
        other.style.transition = `transform ${duration}`;
      }
    });
  }

  _updatePositions(dy) {
    const drag = this._drag;
    drag.item.style.transform = `translateY(${dy}px)`;

    const draggedRect = drag.rects[drag.from];
    const center = draggedRect.top + draggedRect.height / 2 + dy;
    // The target position is the number of siblings whose center is above the dragged one.
    const to = drag.rects.filter(
      (rect, index) => index !== drag.from && rect.top + rect.height / 2 < center,
    ).length;
    drag.to = to;

    drag.items.forEach((item, index) => {
      if (index === drag.from) return;
      let offset = 0;
      if (drag.from < to && index > drag.from && index <= to) offset = -drag.shift;
      if (drag.from > to && index < drag.from && index >= to) offset = drag.shift;
      item.style.transform = offset ? `translateY(${offset}px)` : '';
    });
  }

  _finishDrag(commit) {
    const drag = this._drag;
    if (!drag) return;
    this._drag = null;
    this.dragging = false;

    drag.item.removeAttribute('data-sortable-dragging');
    drag.items.forEach((item) => {
      item.style.transform = '';
      item.style.transition = '';
      item.style.position = '';
      item.style.zIndex = '';
      item.style.boxShadow = '';
      item.style.backgroundColor = '';
    });

    if (commit && drag.to !== drag.from) {
      this._emitChange(drag.from, drag.to);
    }
  }

  _onKeyDown(e) {
    if (this.disabled || this._drag || !e.altKey) return;
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    const target = this._resolveTarget(e);
    if (!target) return;
    const items = this.items;
    const from = items.indexOf(target.item);
    const to = e.key === 'ArrowUp' ? from - 1 : from + 1;
    e.preventDefault();
    if (to < 0 || to >= items.length) return;
    this._emitChange(from, to);
    // The parent renders again and moves the child: give the focus back to the handle.
    requestAnimationFrame(() => target.handle.focus());
  }

  _emitChange(from, to) {
    this.dispatchEvent(
      new CustomEvent('dile-sortable-change', {
        bubbles: true,
        composed: true,
        detail: { from, to },
      }),
    );
  }
}

/** Returns a copy of the array with the `from` element moved to the `to` position. */
export function moveItem(array, from, to) {
  const result = [...array];
  const [moved] = result.splice(from, 1);
  result.splice(to, 0, moved);
  return result;
}

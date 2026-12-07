/**
 * Helpers to show floating elements (toasts, messages...) in the browser top layer with the
 * Popover API, so they are painted over modal dialogs (`dile-modal`, `dile-spinner-modal`)
 * whatever their `z-index`.
 *
 * The top layer is ordered by opening time: a popover opened before a modal dialog stays below
 * it. Modal components call `raiseTopLayerPopovers()` after they open, which shows again the
 * opened popovers so they go back to the top.
 *
 * Elements outside an opened modal dialog are inert: a popover painted over a modal dialog is
 * visible, but it cannot be clicked or focused until the dialog closes.
 *
 * The registry of opened popovers is global (`Symbol.for('dile.topLayerPopovers')`), so it is
 * shared even if several copies of @dile/ui are loaded.
 */
const REGISTRY_KEY = Symbol.for('dile.topLayerPopovers');

function registry() {
  if (!globalThis[REGISTRY_KEY]) {
    globalThis[REGISTRY_KEY] = new Set();
  }
  return globalThis[REGISTRY_KEY];
}

/** Whether the browser supports the Popover API. */
export function supportsPopover() {
  return typeof HTMLElement !== 'undefined' && Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');
}

function isPopoverOpen(el) {
  try {
    return el.matches(':popover-open');
  } catch {
    return false;
  }
}

/**
 * Shows the element in the top layer as a manual popover (adding `popover="manual"` if needed).
 * Does nothing in browsers without the Popover API or when the element is not connected:
 * the element is then shown with its regular `position: fixed` and `z-index`.
 * @param {HTMLElement} el
 */
export function showInTopLayer(el) {
  if (!supportsPopover() || !el?.isConnected) {
    return;
  }
  if (!el.hasAttribute('popover')) {
    el.setAttribute('popover', 'manual');
  }
  registry().add(el);
  if (!isPopoverOpen(el)) {
    el.showPopover();
  }
}

/**
 * Removes the element from the top layer.
 * @param {HTMLElement} el
 */
export function hideFromTopLayer(el) {
  if (!el) {
    return;
  }
  registry().delete(el);
  if (supportsPopover() && isPopoverOpen(el)) {
    el.hidePopover();
  }
}

/**
 * Moves the opened popovers of the registry to the top of the top layer, over the modal
 * dialogs opened after them. Called by the modal components after they open.
 */
export function raiseTopLayerPopovers() {
  for (const el of [...registry()]) {
    if (!el.isConnected || !isPopoverOpen(el)) {
      registry().delete(el);
      continue;
    }
    el.hidePopover();
    el.showPopover();
  }
}

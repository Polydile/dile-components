/**
 * Helpers to work with the focus across shadow roots and slots. They only see open shadow roots.
 */
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'details > summary:first-of-type',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',');

/**
 * The focused element, also when it is inside shadow roots.
 * @returns {Element|null}
 */
export function getDeepActiveElement() {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/**
 * The element and its descendants in the order they are rendered (and tabbed): it goes into
 * the elements assigned to the slots, even if they are forwarded, and into the shadow roots.
 * The inert ones are left out.
 * @param {Element} element
 * @returns {Element[]}
 */
export function getRenderedElements(element) {
  if (element.inert) {
    return [];
  }
  const children = element.localName === 'slot'
    ? element.assignedElements({ flatten: true })
    : (element.shadowRoot ?? element).children;
  return [element, ...Array.from(children).flatMap((child) => getRenderedElements(child))];
}

/**
 * Whether the element can have the focus, with the keyboard or with `focus()`. It does not check if it is visible.
 * @param {Element} element
 * @returns {boolean}
 */
export function isFocusable(element) {
  return element.matches(FOCUSABLE_SELECTOR)
    && !element.matches(':disabled')
    // With delegatesFocus the focus goes to an element of the shadow root, not to the host.
    && !element.shadowRoot?.delegatesFocus;
}

/**
 * Whether the element is visible and the Tab key can move the focus to it.
 * @param {Element} element
 * @returns {boolean}
 */
export function isTabbable(element) {
  return isFocusable(element)
    && !(element.hasAttribute('tabindex') && element.tabIndex < 0)
    && element.checkVisibility({ visibilityProperty: true });
}

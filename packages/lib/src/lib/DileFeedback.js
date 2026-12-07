import { 
  positiveFeedback, 
  negativeFeedback, 
  neutralFeedback, 
  startLoading, 
  stopLoading,
  modalMessage,
  modalClose,
} from '../redux/feedback-slice.js';

/**
 * Mixin factory that adds feedback methods dispatching actions of the `feedback` slice to a Redux store:
 * `DileFeedback(store)(LitElement)`. Methods: `positiveFeedback(msg)`, `negativeFeedback(msg)`,
 * `neutralFeedback(msg)` (toasts), `startLoading()`, `stopLoading()` (global spinner),
 * `modalFeedback(msg, label, icon = null, items = [])` (modal; without `label`, the close button
 * shows "Close" in the language of the page; `icon`: `info`, `warning`, `success`, `error` or a
 * `"family.name"` string of `@dile/iconlib`) and `closeModalFeedback()`. The messages are shown by the components of
 * `DileAppFeedback`, `DileAppLoading` and `DileAppModalFeedback`.
 *
 * @param {object} store - The Redux store of the application, with the `feedback` slice of `@dile/lib`.
 * @returns {function} The mixin, to apply to a class.
 */
export const DileFeedback = (store) => (Superclass) => class extends Superclass {
  /**
   * Shows a success toast.
   * @param {string} msg - Message text.
   */
  positiveFeedback(msg) { 
    store.dispatch(positiveFeedback(msg));
  }
  /**
   * Shows an error toast.
   * @param {string} msg - Message text.
   */
  negativeFeedback(msg) {
    store.dispatch(negativeFeedback(msg));
  }
  /**
   * Shows an informational toast.
   * @param {string} msg - Message text.
   */
  neutralFeedback(msg) {
    store.dispatch(neutralFeedback(msg));
  }
  /** Shows the global loading spinner. */
  startLoading() {
    store.dispatch(startLoading());
  }
  /** Hides the global loading spinner. */
  stopLoading() {
    store.dispatch(stopLoading());
  }
  /**
   * Opens the feedback modal.
   * @param {string} msg - Message text.
   * @param {string} [label] - Text of the close button. Without it, "Close" in the language of the page.
   * @param {string|null} [icon] - Icon name: `info`, `warning`, `success`, `error` or a `"family.name"` string of `@dile/iconlib` (import its module). The store keeps the name, not the icon.
   * @param {Array<string>} [items] - List of items shown below the message.
   */
  modalFeedback(msg, label, icon = null, items = []) {
    store.dispatch(modalMessage({
      message: msg,
      label,
      icon,
      items,
    }));
  }

  /** Closes the feedback modal. */
  closeModalFeedback() {
    store.dispatch(modalClose())
  }
}
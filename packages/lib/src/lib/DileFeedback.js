import { infoIcon, warningIcon,  doneIcon, errorIcon} from '@dile/icons';

import { 
  positiveFeedback, 
  negativeFeedback, 
  neutralFeedback, 
  startLoading, 
  stopLoading,
  modalMessage,
  modalClose,
} from '../redux/feedback-slice.js';

const AVAILABLE_ICONS = [
  {
    name: 'info',
    icon: infoIcon,
    iconClass: 'neutral',
  },
  {
    name: 'warning',
    icon: warningIcon,
    iconClass: 'warning',
  },
  {
    name: 'success',
    icon: doneIcon,
    iconClass: 'success',
  },
  {
    name: 'error',
    icon: errorIcon,
    iconClass: 'error',
  },
];

/**
 * Mixin factory that adds feedback methods dispatching actions of the `feedback` slice to a Redux store:
 * `DileFeedback(store)(LitElement)`. Methods: `positiveFeedback(msg)`, `negativeFeedback(msg)`,
 * `neutralFeedback(msg)` (toasts), `startLoading()`, `stopLoading()` (global spinner),
 * `modalFeedback(msg, label = "Close", icon = null, items = [])` (modal; `icon`: `info`, `warning`,
 * `success` or `error`) and `closeModalFeedback()`. The messages are shown by the components of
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
   * @param {string} [label] - Text of the close button.
   * @param {string|null} [icon] - Icon name: `info`, `warning`, `success` or `error`.
   * @param {Array<string>} [items] - List of items shown below the message.
   */
  modalFeedback(msg, label = "Close", icon = null, items = []) {
    let selectedIcon = AVAILABLE_ICONS.find(item => item.name == icon);
    store.dispatch(modalMessage({
      message: msg,
      label,
      icon: selectedIcon?.icon,
      iconClass: selectedIcon?.iconClass,
      items,
    }));
  }

  /** Closes the feedback modal. */
  closeModalFeedback() {
    store.dispatch(modalClose())
  }
}
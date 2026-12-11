import '@dile/iconlib/material-icons/info.js';
import '@dile/iconlib/material-icons/warning.js';
import '@dile/iconlib/material-icons/done.js';
import '@dile/iconlib/material-icons/error-outline.js';

/**
 * Icons of the feedback modal, by the name stored in `state.feedback.modalMessage.icon`.
 * The store keeps only the name (serializable data): the component turns it into the icon.
 */
export const FEEDBACK_ICONS = {
  info: { icon: 'material.info', iconClass: 'neutral' },
  warning: { icon: 'material.warning', iconClass: 'warning' },
  success: { icon: 'material.done', iconClass: 'success' },
  error: { icon: 'material.error-outline', iconClass: 'error' },
};

/**
 * Icon and CSS class of a feedback modal message, or `null` when it has no valid icon.
 * `icon` is a name of `FEEDBACK_ICONS` or a `"family.name"` string of `@dile/iconlib`.
 * @param {string|null} icon - The icon of the message.
 * @param {string|null} [iconClass] - A class that wins over the default class of the icon.
 * @returns {{icon: (import('lit').TemplateResult|string), iconClass: string}|null}
 */
export function resolveFeedbackIcon(icon, iconClass) {
  if (typeof icon !== 'string' || !icon) {
    return null;
  }
  const known = FEEDBACK_ICONS[icon];
  if (!known && !icon.includes('.')) {
    return null;
  }
  return {
    icon: known ? known.icon : icon,
    iconClass: iconClass ?? known?.iconClass ?? '',
  };
}

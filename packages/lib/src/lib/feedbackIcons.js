import { infoIcon, warningIcon, doneIcon, errorIcon } from '@dile/icons';

/**
 * Icons of the feedback modal, by the name stored in `state.feedback.modalMessage.icon`.
 * The store keeps only the name (serializable data): the component turns it into the icon.
 */
export const FEEDBACK_ICONS = {
  info: { icon: infoIcon, iconClass: 'neutral' },
  warning: { icon: warningIcon, iconClass: 'warning' },
  success: { icon: doneIcon, iconClass: 'success' },
  error: { icon: errorIcon, iconClass: 'error' },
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

import { DileNotificationBadge } from './src/DileNotificationBadge.js';

if (!customElements.get('dile-notification-badge')) {
  window.customElements.define('dile-notification-badge', DileNotificationBadge);
}

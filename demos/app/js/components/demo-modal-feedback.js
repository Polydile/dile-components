import {store} from '../redux/store.js';
import { DileAppModalFeedback } from '@dile/lib/app-modal-feedback.js';
const ModalFeedbackClass = DileAppModalFeedback(store);
if (!customElements.get('demo-modal-feedback')) {
  customElements.define('demo-modal-feedback', ModalFeedbackClass);
}
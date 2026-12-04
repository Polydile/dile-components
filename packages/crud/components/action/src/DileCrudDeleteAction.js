import { LitElement, html, css } from 'lit';
import { DileForm } from '@dile/ui/mixins/form/index.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Action form for the `DeleteAction` batch action: it only shows the confirmation message to delete
 * the selected items. Use it in the `formActions` template of the resource config with
 * `action="DeleteAction"`.
 */
export class DileCrudDeleteAction extends DileI18nMixin(DileForm(LitElement)) {
    static styles = [
        css`
            :host {
                display: block;
            }
        `
    ];

    render() {
        return html`
            <p>${this.translations.delete_confirm_message_plural}</p>
        `;
    }
}

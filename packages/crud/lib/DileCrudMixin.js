import { html } from "lit";

/**
 * Shared templates and helpers of the CRUD components that render actions and an update modal
 * (`dile-crud`, `dile-crud-single`). It reads the component's resource `config`.
 */
export const DileCrudMixin = (superclass) => class extends superclass {

    /** @private The `dile-crud-update` element inside the update modal. */
    get updateElement() {
        return this.shadowRoot.getElementById('updateElement');
    }
    /** @private The `dile-modal` that contains the update form. */
    get modalUpdate() {
        return this.shadowRoot.getElementById('modalUpdate');
    }

    /** @private Template of the actions controller: a single action dispatcher or the standard actions. */
    get actionsTemplate() {
        return this.singleActionDispatcher
            ? this.singleActionDispatcherTemplate
            : this.standardActionsTemplate;
    }

    /** @private Template of the `dile-crud-actions` element. */
    get standardActionsTemplate() {
        return html`
            <dile-crud-actions
                @crud-action-success=${this.actionSuccess}
                class="action-controller"
                id="elactions"
                .fullWidth=${!!this.fullWidthActions}
                .actionIds=${this.actionIds}
                .maxItems=${this.batchLimit}
                .icon=${this.config.icons?.actions}
                .menuAlign=${this.menuAlign}
                endpoint=${this.config.endpoint}
                .actions=${this.config.actions.list}
                .formActionsTemplate=${this.config.templates.formActions}
                language="${this.language}"
                .responseAdapter=${this.config.responseAdapter}
                .validationSchemas=${this.config.validation?.actions}
                .validationMessages=${this.config.validation?.messages}
            ></dile-crud-actions>
        `
    }

    /** @private Template of the `dile-crud-single-action-dispatcher` element. */
    get singleActionDispatcherTemplate() {
        return html`
            <dile-crud-single-action-dispatcher
                @crud-action-success=${this.actionSuccess}
                class="action-controller"
                id="elactions"
                .fullWidth=${!!this.fullWidthActions}
                .actionIds=${this.actionIds}
                endpoint=${this.config.endpoint}
                .actions=${this.config.actions.list}
                actionName="${this.singleActionDispatcher}"
                .formActionsTemplate=${this.config.templates.formActions}
                language="${this.language}"
                .responseAdapter=${this.config.responseAdapter}
                .validationSchemas=${this.config.validation?.actions}
                .validationMessages=${this.config.validation?.messages}
            ></dile-crud-single-action-dispatcher>
        `
    }

    /** @private Template of the modal with the `dile-crud-update` form. */
    get updateTemplate() {
        return html`
            <dile-modal 
                id="modalUpdate"
                showCloseIcon
                blocking
                placement=${this.config.updateOperation?.placement ?? 'center'}
            >
                <dile-crud-update
                    id="updateElement"
                    heading="${this.updateLabelComputed(this.config.labels.updateWindowTitle, this.translations)}"
                    endpoint="${this.config.endpoint}"
                    .responseAdapter=${this.config.responseAdapter}
                    .formTemplate=${this.config.templates.updateForm}
                    actionLabel="${this.updateLabelComputed(this.config.labels.updateAction, this.translations)}"
                    formIdentifier="${this.config.formIds.updateForm}"
                    .validationSchema=${this.config.validation?.update}
                    .validationMessages=${this.config.validation?.messages}
                    language="${this.language}"
                    @crud-update-success="${this.modalUpdateSuccess}"
                ></dile-crud-update>
            </dile-modal>
        `
    }

    /** @private Closes the update modal and refreshes the component after a successful update. */
    modalUpdateSuccess() {
        setTimeout(() => this.updateElement.clearFeedback(), 1000);
        this.modalUpdate.close();
        this.refresh();
    }

    /** @private Returns `label`, or the translated insert label, or `"Insert"`. */
    insertLabelComputed(label, translations) {
        return label ? label : translations?.insert_label ? translations.insert_label : 'Insert';
    }
    /** @private Returns `label`, or the translated update label, or `"Save"`. */
    updateLabelComputed(label, translations) {
        return label ? label : translations?.update_label ? translations.update_label : 'Save';
    }
    /** @private Returns `label`, or the translated edit label, or `"Edit"`. */
    startUpdateLabelComputed(label, translations) {
        return label ? label : translations?.start_update_label ? translations.start_update_label : 'Edit';
    }
    /** @private Returns `label`, or the translated help label, or `"Help"`. */
    helpLabelComputed(label, translations) {
        return label ? label : translations?.help_label ? translations.help_label : 'Help';
    }
    
}
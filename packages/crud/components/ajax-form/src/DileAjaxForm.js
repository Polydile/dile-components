import { LitElement, html, css } from 'lit';
import '../../ajax/ajax.js';
import '@dile/ui/components/button/button.js';
import '@dile/ui/components/inline-feedback/inline-feedback.js';
import {capitalizeFirstLetter} from '../../../lib/capitalizeString.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Wraps a form (with the `DileForm` mixin of `@dile/ui`) and connects it to a REST endpoint: loads the
 * data of an item, validates the form on the client and sends it to insert or update the resource,
 * showing feedback messages and the server validation errors in the fields.
 *
 * Add the `hidefeedback` attribute to hide the feedback messages.
 *
 * @fires dile-ajax-form-loaded - When the data of the item (`relatedId`) is loaded and set in the form. `detail`: `{ data, previousDetail }`: the data read with the `responseAdapter` and the full `ajax-success` detail. Bubbles and is composed.
 * @fires dile-ajax-form-get-error - When loading the data of the item fails. `detail`: `{ msg, previousDetail }`: the error message and the full `ajax-error` detail of `dile-ajax`. Bubbles and is composed.
 * @fires dile-ajax-form-invalid - When the form is not sent because its `validate()` method found errors. `detail`: `{ errors }`: `{ field: message }`. Bubbles and is composed.
 * @fires save-success - When the form is saved. `detail`: `{ data, msg, previousDetail }`: the data of the response, the success message and the full `ajax-success` detail. Bubbles and is composed.
 * @fires save-error - When the save request fails. `detail`: `{ msg, validationErrors, previousDetail }`: the error message, the server validation errors as `{ field: message }` (`{}` when there are none) and the full `ajax-error` detail. Bubbles and is composed.
 * @fires form-canceled - When the cancel button is pressed. `detail`: `{ data, isDirty }`: the current data of the form and whether it has changes. Bubbles and is composed.
 * @slot - The form element. Its `id` must match `formIdentifier` (`form` by default).
 * @cssprop [--dile-ajax-form-actions-margin-top=1rem] - Top margin of the action buttons.
 * @cssprop [--dile-form-actions-gap=1.2rem] - Gap between the action buttons.
 * @cssprop [--dile-form-actions-justify-content=flex-start] - `justify-content` of the action buttons.
 * @cssprop [--dile-ajax-form-cancel-button-background-color=transparent] - Background color of the cancel button.
 * @cssprop --dile-ajax-form-cancel-button-text-color - Text color of the cancel button. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-ajax-form-cancel-button-border-color=transparent] - Border color of the cancel button.
 * @cssprop [--dile-ajax-form-cancel-button-hover-background-color=transparent] - Background color of the cancel button on hover.
 * @cssprop --dile-ajax-form-cancel-button-hover-text-color - Text color of the cancel button on hover. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-ajax-form-cancel-button-hover-border-color - Border color of the cancel button on hover. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--inline-gap=1rem] - Gap between the form and the action buttons in `inline` mode.
 * @cssprop --action-icon-color - Color of the submit icon when `actionIcon` is set. Defaults to `--dile-primary-color`, then `#674cdc`.
 * @cssprop [--cancel-icon-color=#d74c3c] - Color of the cancel icon when `cancelIcon` is set.
 */
export class DileAjaxForm extends DileI18nMixin(LitElement) {
    static styles = [
        css`
            :host {
                display: block;
            }
            :host([buttonSmall]) {
                --dile-button-padding-y: 0.25rem;
                --dile-button-padding-x: 0.5rem;
                --dile-button-font-size: 0.875rem;
            }
            .actions {
                margin-top: var(--dile-ajax-form-actions-margin-top, 1rem);
                padding-left: 3px;
                display: flex; 
                gap: var(--dile-form-actions-gap, 1.2rem);
                justify-content: var(--dile-form-actions-justify-content, flex-start);
            }
            .cancel_button {
                --dile-button-background-color: var(--dile-ajax-form-cancel-button-background-color, transparent);
                --dile-button-text-color: var(--dile-ajax-form-cancel-button-text-color, var(--dile-on-background-color, #303030));
                --dile-button-border-color: var(--dile-ajax-form-cancel-button-border-color, transparent);
                --dile-button-hover-background-color: var(--dile-ajax-form-cancel-button-hover-background-color, transparent);
                --dile-button-hover-text-color: var(--dile-ajax-form-cancel-button-hover-text-color, var(--dile-on-background-color, #303030));
                --dile-button-hover-border-color: var(--dile-ajax-form-cancel-button-hover-border-color, var(--dile-on-background-color, #303030));
            }
            :host([inline]) section {
                display: flex;
                align-items: center;
                gap: var(--inline-gap, 1rem);
            }
            :host([inline]) dile-inline-feedback {
                display: none;
            }
            :host([hidefeedback]) dile-inline-feedback {
                display: none;
            }
            .iconbutton {
                padding: 0;
                border: none;
                background: none;
                font: inherit;
                color: inherit;
                cursor: pointer;
            }
            .iconbutton:disabled {
                cursor: not-allowed;
            }
            .actionIcon {
                --dile-icon-color: var(--action-icon-color, var(--dile-primary-color, #674cdc));
            }
            .cancelIcon {
                --dile-icon-color: var(--cancel-icon-color, #d74c3c);
            }
        `
    ];

    static get properties() {
      return {
        /** `insert` (`POST` to `endpoint`) or `update` (`PUT` to `{endpoint}/{relatedId}`). When empty, `method` is used. */
        operation: { type: String },
        /** HTTP method (`get`, `post`, `put`, `patch`, `delete`) used only when `operation` is empty. `put`, `patch` and `delete` go to `{endpoint}/{relatedId}`. */
        method: { type: String },
        /** URL of the resource. */
        endpoint: { type: String },
        /** Text of the submit button. Defaults to a translated "Insert", "Update" or "Send" depending on `operation`. */
        actionLabel: { type: String },
        /** Text of the cancel button. Defaults to a translated "Cancel". */
        cancelLabel: { type: String },
        /** Data set in the form on init when `setDataOnInit` is `true`. */
        data: { type: Object },
        /** Id of the item to load and update. */
        relatedId: { type: String },
        /** When `true`, loads the item `relatedId` from `{endpoint}/{relatedId}` and sets it in the form, also when `relatedId` or `endpoint` change. */
        loadOnInit: { type: Boolean },
        /** Reflected. Makes the action buttons smaller. */
        buttonSmall: { type: Boolean, reflect: true },
        /** `id` of the slotted form element. */
        formIdentifier: { type: String, },
        /** When `true`, sets `data` in the form on init (e.g. to prefill an insert form). */
        setDataOnInit: { type: Boolean },
        /** Adapter (`ResponseApiAdapter`) that reads the data, message and validation errors from the server responses. */
        responseAdapter: { type: Object },
        /** When `true`, the data is sent as `FormData` instead of JSON. */
        sendDataAsFormData: { type: Boolean },
        /** When `true`, renders a cancel button that dispatches `form-canceled`. */
        showCancelButton: { type: Boolean },
        /** Reflected. Shows the form and the action buttons in a row, without the feedback messages. */
        inline: { type: Boolean, reflect: true },
        /**
         * Icon shown instead of the text of the submit button (its accessible name), as the `icon` of `dile-icon`: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template.
         * @type {string|import('lit').TemplateResult}
         */
        actionIcon: { type: String },
        /**
         * Icon shown instead of the text of the cancel button (its accessible name), as the `icon` of `dile-icon`: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template.
         * @type {string|import('lit').TemplateResult}
         */
        cancelIcon: { type: String },
        /** When `true`, the form keeps its values after a successful insert (by default it is cleared with `clearData()`). */
        disableClearAfterInsert: { type: Boolean },
        /** When `true`, the action buttons are not rendered; call `doAction()` from your own buttons. */
        hideActions: { type: Boolean },
        /** Sends the form without calling its `validate()` method. */
        skipValidation: { type: Boolean },
        /** Validation rules `{ field: rules }` handed to the form with `setValidationSchema()` (needs the `DileFormValidation` mixin of `@dile/validation`). */
        validationSchema: { type: Object },
        /** Validation messages handed to the form together with `validationSchema`. */
        validationMessages: { type: Object },
        _loading: { state: true },
      };
    }

    constructor() {
        super();
        this.responseAdapter = new ResponseApiAdapter();
        this.formIdentifier = 'form';
        this.operation = '';
        this._loading = false;
    }

    updated(changedProperties) {
        if (changedProperties.has('validationSchema') || changedProperties.has('validationMessages') || changedProperties.has('operation') || changedProperties.has('language')) {
            this.applyValidationSchema();
        }
        if (changedProperties.has('relatedId') || changedProperties.has('endpoint')) {
            if(this.loadOnInit) {
                this.loadData();
            }
        }
    }

    firstUpdated() {
        this.feedback = this.shadowRoot.getElementById('feedback');
        this.ajaxsave = this.shadowRoot.getElementById('ajaxsave');
        this.ajaxget = this.shadowRoot.getElementById('ajaxget');
        
        // Listen to ajax request start/end events for loading feedback
        this.ajaxsave.addEventListener('dile-ajax-request-start', () => {
            this._loading = true;
        });
        this.ajaxsave.addEventListener('dile-ajax-request-end', () => {
            this._loading = false;
        });
        
        if(this.setDataOnInit) {
            this.initData();
        }
    }

    /** The slotted form element, found by `formIdentifier`. */
    get form() {
        return this.querySelector('#' + this.formIdentifier);
    }

    /**
     * Computes the text of the submit button.
     * @param {string} label - Custom label (`actionLabel`).
     * @param {Object} translations - Translations of the component.
     * @param {string} operation - The `operation`.
     * @returns {string}
     */
    actionLabelComputed(label, translations, operation) {
        if(label) {
            return label;
        }
        if(! translations) {
            return operation == 'insert' ? 'Insert' : 'Update';
        }
        if(operation == 'insert') {
            return translations.insert_label;
        }
        if(operation == 'update') {
            return translations.update_label;
        }
        return translations.send_label;
    }

    /**
     * Computes the text of the cancel button.
     * @param {string} label - Custom label (`cancelLabel`).
     * @param {Object} translations - Translations of the component.
     * @returns {string}
     */
    cancelLabelComputed(label, translations) {
        if(label) {
            return label;
        }
        return translations ? translations.cancel_label : 'Cancel';
    }

    render() {
        return html`
            ${this.ajaxComponents}
            <section>
                <slot></slot>
                ${this.inline ? this.actionsTemplate : ''}
            </section>
            <dile-inline-feedback id="feedback"></dile-inline-feedback>
            ${this.inline ? '' : this.actionsTemplate}
        `;
    }

    /**
     * Template of the action buttons.
     * @protected
     */
    get actionsTemplate() {
        if(! this.hideActions) {
            return html`
                <div class="actions">
                    ${this.actionIcon 
                        ? html`<button type="button" class="iconbutton" aria-label=${this.actionLabelComputed(this.actionLabel, this.translations, this.operation)} ?disabled=${this._loading} @click=${this.doActionHandler}><dile-icon .icon=${this.actionIcon} class="actionIcon" style="opacity: ${this._loading ? 0.6 : 1}"></dile-icon></button>`
                        : html`<dile-button .loading=${this._loading} @click=${this.doActionHandler}>${this.actionLabelComputed(this.actionLabel, this.translations, this.operation)}</dile-button>`
                    }
                    ${this.showCancelButton ? 
                        this.cancelIcon 
                            ? html`<button type="button" class="iconbutton" aria-label=${this.cancelLabelComputed(this.cancelLabel, this.translations)} ?disabled=${this._loading} @click=${this.doCancel}><dile-icon .icon=${this.cancelIcon} class="cancelIcon" style="opacity: ${this._loading ? 0.6 : 1}"></dile-icon></button>`
                            : html`<dile-button .loading=${this._loading} class="cancel_button" @click=${this.doCancel}>${this.cancelLabelComputed(this.cancelLabel, this.translations)}</dile-button>`
                        : ''
                    }
                </div> 
            `
        } else {
            return '';
        }
    }

    /** @private Template of the internal `dile-ajax` elements. */
    get ajaxComponents() {
        return html`
            <dile-ajax
                id="ajaxget"
                method="get"
                url="${this.endpoint}/${this.relatedId}"
                @ajax-success="${this.doSuccessGet}"
                @ajax-error="${this.doErrorGet}"
                language="${this.language}"
                .responseAdapter=${this.responseAdapter}
            ></dile-ajax>
            <dile-ajax
                id="ajaxsave"
                method="${this.saveMethod(this.operation, this.method)}"
                url="${this.generateEndpoint(this.operation, this.method, this.relatedId)}"
                @ajax-success="${this.doSuccessSave}"
                @ajax-error="${this.doErrorSave}"
                language="${this.language}"
                .responseAdapter=${this.responseAdapter}
                ?sendDataAsFormData=${this.sendDataAsFormData}
            ></dile-ajax>
        `
    }

    /** Loads the item `relatedId` from `{endpoint}/{relatedId}` and sets its data in the form. */
    loadData() {
        this.updateComplete.then(()=> {
            if(this.ajaxget) {
                this.ajaxget.generateRequest();
            } else {
                setTimeout(() => this.loadData(), 100);
            }
        })
    }

    /** @private Handles the click of the submit button. */
    doActionHandler(e) {
        e.preventDefault();
        this.doAction();
    }

    /**
     * Sends the form, as when the submit button is clicked: validates it and sends its data.
     * @returns {Promise<void>}
     */
    doAction() {
        this.feedback.clear();
        return this.sendData();
    }

    /** Validates the form, calls its optional async `prepareData()` and sends `form.getData()` to the server. */
    async sendData() {
        if (!(await this.validateForm())) {
            return;
        }
        // Forms can implement an optional async prepareData() to compute data before getData() is called
        if (typeof this.form.prepareData === 'function') {
            await this.form.prepareData();
        }
        this.ajaxsave.data = this.form.getData();
        this.ajaxsave.generateRequest();
    }

    /**
     * Validates the form with its `validate()` method, if it has one (`DileForm`).
     * When the form is not valid, shows a feedback message and dispatches `dile-ajax-form-invalid`.
     * @returns {Promise<boolean>} true when the form can be sent
     */
    async validateForm() {
        const form = this.form;
        if (this.skipValidation || !form || typeof form.validate !== 'function') {
            return true;
        }
        await this.applyValidationSchema();
        const { valid, errors } = await form.validate();
        if (!valid) {
            this.feedback.negativeFeedbackWithDelay(this.translations?.validation_error_feedback || 'Please review the errors in the form', 5000);
            this.dispatchEvent(new CustomEvent('dile-ajax-form-invalid', {
                bubbles: true,
                composed: true,
                detail: { errors }
            }));
        }
        return valid;
    }

    /** Hands `validationSchema` to the form with `setValidationSchema(schema, { operation, messages })`. */
    async applyValidationSchema() {
        const form = this.form;
        if (!form) {
            return;
        }
        if (form.localName.includes('-')) {
            await customElements.whenDefined(form.localName);
        }
        this.shareLanguageWithForm(form);
        if (typeof form.setValidationSchema === 'function') {
            form.setValidationSchema(this.validationSchema || null, { operation: this.operation, messages: this.validationMessages });
        } else if (this.validationSchema && !this._validationSchemaWarned) {
            this._validationSchemaWarned = true;
            console.warn(`[dile-ajax-form] validationSchema is set but the form <${form.localName}> has no setValidationSchema() method. Apply the DileFormValidation mixin of @dile/validation to the form so the rules are used.`);
        }
    }

    /**
     * Hands the language of this component to the form, so its validation messages (also the
     * live ones, before sending) use it. A language set on the form itself is kept.
     * Without a `language`, nothing is handed: the form keeps resolving its own language
     * (lang attributes, setDefaultLanguage(), the document).
     * @param {HTMLElement} [form] - The form. Defaults to `form`.
     */
    shareLanguageWithForm(form = this.form) {
        if (!form) {
            return;
        }
        const language = this.language || undefined;
        if (form.language === undefined || form.language === this._sharedLanguage) {
            form.language = language;
            this._sharedLanguage = language;
        }
    }

    /** @private Handles the error loading the item. */
    doErrorGet(e) {
        this.responseAdapter.setResponse(e.detail);
        let msg = this._customErrorMessage();
        this.feedback.negativeFeedback(msg);
        this.dispatchEvent(new CustomEvent('dile-ajax-form-get-error', { 
            bubbles: true,
            composed: true,
            detail: {
                msg: msg,
                previousDetail: e.detail
            }
        }));
    }

    /** @private Handles the loaded item and sets it in the form. */
    doSuccessGet(e) {
        this.responseAdapter.setResponse(e.detail);
        let data = this.responseAdapter.getData()
        this.form.setData(data);
        this.form.clearErrors();
        this.feedback.clear();
        this.dispatchEvent(new CustomEvent('dile-ajax-form-loaded', {
            bubbles: true,
            composed: true,
            detail: {
                data,
                previousDetail: e.detail
            }
        }));
    }
    
    /** @private Handles the error of the save request and shows the errors in the form. */
    doErrorSave(e) {
        this.responseAdapter.setResponse(e.detail);
        let msg = this._customErrorMessage();
        this.feedback.negativeFeedbackWithDelay(msg, 5000);
        let validationErrors = this.responseAdapter.getValidationErrors();
        this.form.showErrors(validationErrors);
        // Reveal and focus the first errored field, as with the frontend validation
        this.form.focusFirstError?.();
        this.dispatchEvent(new CustomEvent('save-error', { 
            bubbles: true,
            composed: true,
            detail: {
                msg, 
                validationErrors,
                previousDetail: e.detail
            }
        }));
    }

    /** @private Handles the success of the save request. */
    doSuccessSave(e) {
        this.responseAdapter.setResponse(e.detail);
        let data = this.responseAdapter.getData();
        let msg = this._customSuccessMessage();
        this.feedback.positiveFeedbackWithDelay(msg, 5000);
        if(this.operation == 'insert' && !this.disableClearAfterInsert) {
            this.clearForm();
        }
        this.dispatchEvent(new CustomEvent('save-success', { 
            bubbles: true,
            composed: true,
            detail: {
                data,
                msg,
                previousDetail: e.detail
            }
        }));
        
    }

    /**
     * Computes the HTTP method of the save request from `operation` or `method`. Throws when none is valid.
     * @param {string} operation - The `operation`.
     * @param {string} method - The `method`.
     * @returns {string}
     */
    saveMethod(operation, method) {
        if(this.operation != '') {
            switch(operation) {
                case 'insert':
                    return 'post';
                case 'update':
                    return 'put';
            }
        } else if(this.isValidMethod(method)) {
            return method;
        }
        throw this.translations.ajax_form_not_supported;
    }

    /**
     * Tells whether `method` is a supported HTTP method.
     * @param {string} method - HTTP method.
     * @returns {boolean}
     */
    isValidMethod(method) {
        if (!method || typeof method !== 'string') {
            return false;
        }
        const validMethods = ['get', 'post', 'put', 'patch', 'delete'];
        return validMethods.includes(method.toLowerCase());
    }

    /**
     * Computes the URL of the save request.
     * @param {string} operation - The `operation`.
     * @param {string} method - The `method`.
     * @param {string} relatedId - Id of the item.
     * @returns {string}
     */
    generateEndpoint(operation, method, relatedId) {
        if (operation === 'insert') {
            return this.endpoint;
        } else if (operation === 'update') {
            return `${this.endpoint}/${relatedId}`;
        } else if (method) {
            const methodLower = method.toLowerCase();
            if (methodLower === 'post') {
                return this.endpoint;
            } else if (['put', 'patch', 'delete'].includes(methodLower) && relatedId) {
                return `${this.endpoint}/${relatedId}`;
            }
        }
        return this.endpoint;
    }

    /** Clears the errors shown in the form and the feedback message. */
    clearErrors() {
        this.form.clearErrors();
        this.feedback.clear();
    }

    /** Clears the feedback message of the component (not the field messages). */
    clearFeedback() {
        this.feedback.clear();
    }

    /** Sets the `data` object in the form fields. */
    initData() {
        if(this.form && this.form.setData) {
            setTimeout(() => this.form.setData(this.data), 300);
        } else {
            setTimeout(this.initData.bind(this), 100);
        }
    }

    _customErrorMessage() {
        return this._customMessage(false);
    }

    _customSuccessMessage() {
        return this._customMessage(true);
    }
    
    _customMessage(success) {
        let message = this.responseAdapter.getMessage();
        if(message) {
            return message;
        }
        if(success) {
            return this.translations.success_operation(this.operation);
        } 
        return this.translations.error_operation(this.operation);
    }

    /** @private Handles the cancel button and dispatches `form-canceled`. */
    doCancel(e) {
        e.preventDefault();
        this.dispatchEvent(new CustomEvent('form-canceled', {
            bubbles: true,
            composed: true,
            detail: {
                data: this.form.getData(),
                isDirty: this.form.isDirty(),
            }
        }));
    }

    /** Clears the form with its `clearData()` method. */
    clearForm() {
        this.form.clearData();
    }
}


import { LitElement, html, css } from 'lit';
import '../../ajax-form/ajax-form.js'
import { formStyles } from '../../../styles/form-styles.js';
import { crudStyles } from '../../../styles/crud-styles.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Form to insert a record into a REST resource. It wraps the form component returned by
 * `formTemplate` in a `dile-ajax-form` that sends a `POST` request to `endpoint`.
 *
 * @fires crud-insert-success - When the record is inserted. Bubbles and is composed. `detail`: the `detail` of the `save-success` event of `dile-ajax-form`: `{ data, msg, previousDetail }`.
 * @fires crud-insert-error - When the insert request fails. Bubbles and is composed. `detail`: the `detail` of the `save-error` event of `dile-ajax-form`: `{ msg, validationErrors, previousDetail }`.
 * @cssprop [--dile-crud-h1-font-size=1.5rem] - Font size of the title.
 * @cssprop [--dile-crud-h1-font-weight=bold] - Font weight of the title.
 * @cssprop [--dile-crud-h1-margin=0 0 1rem 0] - Margin of the title.
 */
export class DileCrudInsert extends DileI18nMixin(LitElement) {
    static styles = [
        formStyles,
        crudStyles,
        css`
            
        `
    ];
    
    static get properties() {
        return {
            /** Title shown above the form (it was `title` up to version 2). Nothing is rendered when empty. */
            heading: { type: String },
            /** Endpoint of the resource where the record is inserted. */
            endpoint: { type: String },
            /** Text of the submit button. When empty, a translated text is used. */
            actionLabel: { type: String },
            /** Parent resource the record belongs to. It is passed to `formTemplate`. */
            belongsTo: { type: String },
            /** Id of the parent resource (`belongsTo`). It is passed to `formTemplate`. */
            relationId: { type: String },
            /**
             * Function `(belongsTo, relationId) => template` that returns the form component.
             * The form must have the id set in `formIdentifier`.
             */
            formTemplate: { type: Object },
            /** Renders a small submit button. */
            buttonSmall: { type: Boolean },
            /** Adapter that reads the API responses. See the response adapter docs of `@dile/crud`. */
            responseAdapter: { type: Object},
            /** Id of the form component returned by `formTemplate`. */
            formIdentifier: { type: String },
            /** Validation rules `{ field: rules }` for the form (see dile-ajax-form validationSchema) */
            validationSchema: { type: Object },
            /** Validation messages for the form (see dile-ajax-form validationMessages) */
            validationMessages: { type: Object },
            /** Sends the data as a `FormData` object instead of JSON. */
            sendDataAsFormData: { type: Boolean },
            /** Renders a cancel button in the form. */
            showCancelButton: { type: Boolean },
        };
    }

    constructor() {
        super();
        this.responseAdapter = new ResponseApiAdapter();
        this.formIdentifier = 'insertform';
    }

    /** @private The form component (the element with the `formIdentifier` id). */
    get formElement() {
        return this.shadowRoot.getElementById(this.formIdentifier);
    }

    render() {
        return html`
            ${this.titleTemplate}
            ${this.ajaxFormTemplate}
        `;
    }

    /** @private Template of the title. */
    get titleTemplate() {
        return html`
            ${this.heading
                ? html`<h1>${this.heading}</h1>`
                : ''
            }    
        `;
    }

    /** @private Template of the `dile-ajax-form` with the form. */
    get ajaxFormTemplate() {
        return html`
            <dile-ajax-form
                operation="insert"
                endpoint="${this.endpoint}"
                actionLabel="${this.actionLabelComputed(this.actionLabel, this.translations)}"
                @save-success=${this.doSuccessSave}
                @save-error=${this.doSuccessError}
                ?buttonSmall="${this.buttonSmall}"
                .responseAdapter="${this.responseAdapter}"
                formIdentifier="${this.formIdentifier}"
                .validationSchema=${this.validationSchema}
                .validationMessages=${this.validationMessages}
                language="${this.language}"
                ?sendDataAsFormData=${this.sendDataAsFormData}
                ?showCancelButton=${this.showCancelButton}
            >
                ${this.formTemplate(this.belongsTo, this.relationId)}
            </dile-ajax-form> 
        `;
    }

    /** @private Dispatches `crud-insert-success`. */
    doSuccessSave(e) {
        this.dispatchEvent(new CustomEvent('crud-insert-success', { 
            bubbles: true,
            composed: true,
            detail: e.detail
        }));
    }

    /** @private Dispatches `crud-insert-error`. */
    doSuccessError(e) {
        this.dispatchEvent(new CustomEvent('crud-insert-error', { 
            bubbles: true,
            composed: true,
            detail: e.detail
        }));
    }

    /**
     * Sets the values of the form fields, after the next render.
     * @param {object} data - Object with the values, by field name.
     */
    setData(data) {        
        this.updateComplete.then(() => {
            this.formElement.setData(data);    
        });
        
    }

    /** Clears the feedback messages of the form. */
    clearFeedback() {
        this.formElement.clearFeedback();
    }

    /** @private Returns the label of the submit button. */
    actionLabelComputed(label, translations) {
        return label ? label : translations?.insert_label ? translations.insert_label : 'Insert';
    }
}

import { LitElement, html, css } from 'lit';
import '../../ajax-form/ajax-form.js'
import { formStyles } from '../../../styles/form-styles.js';
import { crudStyles } from '../../../styles/crud-styles.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Form to update a record of a REST resource. It wraps the form component returned by
 * `formTemplate` in a `dile-ajax-form` that loads the record `relatedId` and sends the changes to `endpoint`.
 *
 * @fires crud-update-success - When the record is updated. Bubbles and is composed. `detail`: the `detail` of the `save-success` event of `dile-ajax-form`: `{ data, msg, previousDetail }`.
 * @cssprop [--dile-crud-h1-font-size=1.5rem] - Font size of the title.
 * @cssprop [--dile-crud-h1-font-weight=bold] - Font weight of the title.
 * @cssprop [--dile-crud-h1-margin=0 0 1rem 0] - Margin of the title.
 */
export class DileCrudUpdate extends DileI18nMixin(LitElement) {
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
      /** Id of the record to update. */
      relatedId: { type: String },
      /** Endpoint of the resource, without the record id. */
      endpoint: { type: String },
      /** Text of the submit button. When empty, a translated text is used. */
      actionLabel: { type: String },
      /** Loads the record data into the form when the component initializes. */
      loadOnInit: { type: Boolean },
      /**
       * Function that returns the template of the form component.
       * The form must have the id set in `formIdentifier`.
       */
      formTemplate: { type: Object },
      /** Renders a small submit button. */
      buttonSmall: { type: Boolean },
      /** Adapter that reads the API responses. See the response adapter docs of `@dile/crud`. */
      responseAdapter: { type: Object },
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
      /** Data to set in the form fields when `setDataOnInit` is set. */
      data: { type: Object },
      /** Initializes the form fields with the `data` property instead of loading the record. */
      setDataOnInit: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.responseAdapter = new ResponseApiAdapter();
    this.loadOnInit = false;
    this.formIdentifier = 'updateform';
  }

  /** @private The internal `dile-ajax-form`. */
  get formElement() {
    return this.shadowRoot.getElementById('elform');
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
            id="elform"
            operation="update"
            endpoint="${this.endpoint}"
            actionLabel="${this.actionLabelComputed(this.actionLabel, this.translations)}"
            @save-success="${this.doSuccessSave}"
            ?buttonSmall="${this.buttonSmall}"
            relatedId="${this.relatedId}"
            ?loadOnInit="${this.loadOnInit}"
            .responseAdapter="${this.responseAdapter}"
            formIdentifier="${this.formIdentifier}"
            .validationSchema=${this.validationSchema}
            .validationMessages=${this.validationMessages}
            language="${this.language}"
            ?sendDataAsFormData=${this.sendDataAsFormData}
            ?showCancelButton=${this.showCancelButton}
            ?setDataOnInit=${this.setDataOnInit}
            .data=${this.data}
        >
            ${this.formTemplate()}
        </dile-ajax-form>
    `;
  }

  /** @private Dispatches `crud-update-success`. */
  doSuccessSave(e) {
    this.dispatchEvent(new CustomEvent('crud-update-success', {
      bubbles: true,
      composed: true,
      detail: e.detail
    }));
  }

  /**
   * Loads the record with the given id into the form.
   * @param {string} id - Id of the record to edit.
   */
  edit(id) {
    this.relatedId = id;
    this.updateComplete.then(() => {
      this.formElement.loadData();
    });
  }

  /** Clears the feedback messages of the form. */
  clearFeedback() {
    this.formElement.clearFeedback();
  }

  /** @private Returns the label of the submit button. */
  actionLabelComputed(label, translations) {
    return label ? label : translations?.update_label ? translations.update_label : 'Update';
  }
}

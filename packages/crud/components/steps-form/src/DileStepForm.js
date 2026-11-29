import { LitElement, html, css } from "lit";
import "../../ajax/ajax.js";
import { ResponseApiAdapter } from "../../../lib/ResponseApiAdapter.js";
import "../step-next-prev.js";

export class DileStepForm extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
      }
      :host(:not([active])) {
        display: none;
      }
    `,
  ];

  static get properties() {
    return {
      /** Label of the step, shown in the steps indicator */
      label: { type: String },
      /** The step is the visible one. Managed by dile-steps-form */
      active: { type: Boolean, reflect: true },
      /** Endpoint where the step data is saved */
      endpoint: { type: String },
      /** HTTP method used to save the step */
      method: { type: String },
      /** Zero-based index of the step, set by dile-steps-form */
      step: { type: Number },
      /** Labels of all the steps, set by dile-steps-form */
      steps: { type: Array },
      /** Shows the alternative exit link in this step */
      alternativeExit: { type: Boolean },
      alternativeExitLabel: { type: String },
      /** Name of the field added to the payload when the alternative exit is used. Empty to not send it */
      alternativeExitField: { type: String },
      prevLabel: { type: String },
      nextLabel: { type: String },
      endLabel: { type: String },
      /** Default labels, set by dile-steps-form: { prev, next, end } */
      defaultLabels: { type: Object },
      /** The form of this step receives the data returned when another step is saved */
      refreshOnSave: { type: Boolean },
      sendDataAsFormData: { type: Boolean },
      /** Saves the step without calling the validate() method of its form */
      skipValidation: { type: Boolean },
      /** Also validates the form when the alternative exit is used (by default a draft is saved without validation) */
      validateAlternativeExit: { type: Boolean },
      responseAdapter: { type: Object },
      language: { type: String },
      loading: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.active = false;
    this.method = "patch";
    this.steps = [];
    this.alternativeExit = false;
    this.alternativeExitField = "alternativeExit";
    this.defaultLabels = {};
    this.refreshOnSave = false;
    this.sendDataAsFormData = false;
    this.skipValidation = false;
    this.validateAlternativeExit = false;
    this.language = "en";
    this.loading = false;
    this.alternativeExitRequested = false;
    this.defaultResponseAdapter = new ResponseApiAdapter();
  }

  get elajax() {
    return this.shadowRoot.getElementById("ajaxsave");
  }

  get form() {
    return this.querySelector('[slot="form"]');
  }

  /**
   * Hands the language of this component to the form, so its validation messages (also the
   * live ones, before sending) use it. A language set on the form itself is kept.
   * English is the default language of the CRUD components, so it is not handed: the form
   * keeps resolving its own language (lang attributes, setDefaultLanguage(), the document).
   */
  shareLanguageWithForm(form = this.form) {
    if (!form) {
      return;
    }
    const language = this.language && this.language !== 'en' ? this.language : undefined;
    if (form.language === undefined || form.language === this._sharedLanguage) {
      form.language = language;
      this._sharedLanguage = language;
    }
  }

  get adapter() {
    return this.responseAdapter ?? this.defaultResponseAdapter;
  }

  updated(changedProperties) {
    if (changedProperties.has("language")) {
      this.shareLanguageWithForm();
    }
    if (
      changedProperties.has("label") &&
      changedProperties.get("label") !== undefined
    ) {
      this.dispatchEvent(
        new CustomEvent("dile-step-form-label-change", {
          bubbles: true,
          detail: { label: this.label },
        }),
      );
    }
  }

  render() {
    return html`
      <dile-ajax
        id="ajaxsave"
        method="${this.method}"
        url="${this.endpoint}"
        language="${this.language}"
        ?sendDataAsFormData=${this.sendDataAsFormData}
        @ajax-success="${this.doSuccessSave}"
        @ajax-error="${this.doErrorSave}"
      ></dile-ajax>
      <slot name="form"></slot>
      <dile-step-next-prev
        .current=${this.step}
        .steps=${this.steps}
        ?alternativeExit=${this.alternativeExit}
        .alternativeExitLabel=${this.alternativeExitLabel}
        .prevLabel=${this.prevLabel || this.defaultLabels?.prev}
        .nextLabel=${this.nextLabel || this.defaultLabels?.next}
        .endLabel=${this.endLabel || this.defaultLabels?.end}
        language="${this.language}"
        ?loading=${this.loading}
        @dile-step-next-click=${this.next}
        @dile-step-alternative-exit=${this.alternativeNext}
        @dile-step-prev-click=${this.navigatePrev}
      ></dile-step-next-prev>
    `;
  }

  next() {
    this.submit(false);
  }

  alternativeNext() {
    this.submit(true);
  }

  async submit(alternativeExit) {
    const form = this.form;
    if (!form) {
      throw new Error(
        `[dile-step-form] No element with slot="form" was found in step ${this.step + 1}. The form element must have the slot="form" attribute.`,
      );
    }
    if (!(await this.validateForm(alternativeExit))) {
      return;
    }
    const data = form.getData();
    if (alternativeExit && this.alternativeExitField) {
      data[this.alternativeExitField] = true;
    }
    this.alternativeExitRequested = alternativeExit;
    this.setLoading(true);
    this.elajax.data = data;
    this.elajax.generateRequest();
  }

  /**
   * Validates the form of the step with its validate() method, if it has one (DileForm).
   * The alternative exit (e.g. "Save as draft") is not validated unless validateAlternativeExit is set.
   * When the form is not valid, dispatches dile-step-form-invalid and the step is not saved.
   * @returns {Promise<boolean>} true when the step can be saved
   */
  async validateForm(alternativeExit = false) {
    const form = this.form;
    if (this.skipValidation || (alternativeExit && !this.validateAlternativeExit) || typeof form?.validate !== 'function') {
      return true;
    }
    this.shareLanguageWithForm(form);
    const { valid, errors } = await form.validate();
    if (!valid) {
      this.dispatchEvent(
        new CustomEvent("dile-step-form-invalid", {
          bubbles: true,
          composed: true,
          detail: { step: this.step, errors },
        }),
      );
    }
    return valid;
  }

  setLoading(loading) {
    this.loading = loading;
    this.dispatchEvent(
      new CustomEvent("dile-step-form-loading", {
        bubbles: true,
        composed: true,
        detail: { loading },
      }),
    );
  }

  doSuccessSave(e) {
    const alternativeExit = this.alternativeExitRequested;
    this.alternativeExitRequested = false;
    this.setLoading(false);
    this.adapter.setResponse(e.detail);
    const data = this.adapter.getData();
    this.dispatchEvent(
      new CustomEvent("dile-step-form-success", {
        bubbles: true,
        composed: true,
        detail: { message: this.adapter.getMessage(), data },
      }),
    );
    this.dispatchEvent(
      new CustomEvent("dile-step-next", {
        bubbles: true,
        detail: { data, alternativeExit },
      }),
    );
  }

  doErrorSave(e) {
    this.alternativeExitRequested = false;
    this.setLoading(false);
    this.adapter.setResponse(e.detail);
    const errors = this.adapter.getValidationErrors();
    this.dispatchEvent(
      new CustomEvent("dile-step-form-error", {
        bubbles: true,
        composed: true,
        detail: { message: e.detail.message, errors, status: e.detail.status },
      }),
    );
    this.form?.showErrors(errors);
  }

  navigatePrev() {
    this.dispatchEvent(
      new CustomEvent("dile-step-prev", {
        bubbles: true,
        detail: { index: this.step - 1 },
      }),
    );
  }
}

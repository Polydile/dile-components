import { LitElement, html, css } from "lit";
import "../../ajax/ajax.js";
import { ResponseApiAdapter } from "../../../lib/ResponseApiAdapter.js";
import "../step-next-prev.js";

/**
 * A step of `dile-steps-form`. It wraps the form component of its `form` slot and saves its data
 * to `endpoint` when the user clicks the next button (or the alternative exit), after validating the
 * form when it has a `validate()` method. `dile-steps-form` sets `active`, `step`, `steps` and `language`.
 *
 * @fires dile-step-form-loading - When the save request starts and ends. Bubbles and is composed. `detail`: `{ loading }`.
 * @fires dile-step-form-success - When the step is saved. Bubbles and is composed. `detail`: `{ message, data }`: the message and the data of the response, read with the response adapter.
 * @fires dile-step-form-error - When the step can't be saved. Bubbles and is composed. `detail`: `{ message, errors, status }`: the error message, the validation errors `{ field: message }` and the HTTP status.
 * @fires dile-step-form-invalid - When the step is not saved because its form is not valid. Bubbles and is composed. `detail`: `{ step, errors }`: the step index and the errors `{ field: message }`.
 * @fires dile-step-next - After the step is saved, to ask the container for the next step. Bubbles (not composed). `detail`: `{ data, alternativeExit }`.
 * @fires dile-step-prev - When the user clicks the previous button. Bubbles (not composed). `detail`: `{ index }`: the index of the previous step.
 * @fires dile-step-form-label-change - When `label` changes after the first render, so the container updates the indicator. Bubbles (not composed). `detail`: `{ label }`.
 * @slot form - The form component of the step (e.g. a `DileForm` element). Required.
 * @cssprop [--dile-step-next-prev-margin-top=1.5rem] - Top margin of the navigation buttons.
 * @cssprop --dile-step-alternative-exit-color - Color of the alternative exit action. Defaults to `--dile-link-color`.
 * @cssprop --dile-link-color - Theme link color, used for the alternative exit action.
 */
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
      /** Label of the step, shown in the steps indicator and in the header. */
      label: { type: String },
      /** Whether the step is the visible one. Set by `dile-steps-form`. */
      active: { type: Boolean, reflect: true },
      /** URL where the data of the step is saved. */
      endpoint: { type: String },
      /** HTTP method used to save the step. */
      method: { type: String },
      /** Zero-based index of the step. Set by `dile-steps-form`. */
      step: { type: Number },
      /** Labels of all the steps. Set by `dile-steps-form`. */
      steps: { type: Array },
      /** Shows the alternative exit action (e.g. "Save as draft") in this step. It needs `alternativeExitLabel`. */
      alternativeExit: { type: Boolean },
      /** Text of the alternative exit action. The action is only shown when it has a label. */
      alternativeExitLabel: { type: String },
      /** Name of the field added to the data when the alternative exit is used. Empty to not send it. */
      alternativeExitField: { type: String },
      /** Label of the previous button of this step. */
      prevLabel: { type: String },
      /** Label of the next button of this step. */
      nextLabel: { type: String },
      /** Label of the next button when this is the last step. */
      endLabel: { type: String },
      /** Default labels `{ prev, next, end }` of the navigation buttons. Set by `dile-steps-form`. */
      defaultLabels: { type: Object },
      /** The form of this step receives the data returned when another step is saved. */
      refreshOnSave: { type: Boolean },
      /** Sends the data as `FormData` (for file uploads). */
      sendDataAsFormData: { type: Boolean },
      /** Saves the step without calling the `validate()` method of its form. */
      skipValidation: { type: Boolean },
      /** Also validates the form when the alternative exit is used. By default a draft is saved without validation. */
      validateAlternativeExit: { type: Boolean },
      /** Response adapter of the save request. */
      responseAdapter: { type: Object },
      /**
       * Function called before saving the step with the next button (not with the alternative exit),
       * after its own form is valid. The step is not saved when it resolves to `false`.
       * `dile-steps-form` sets it on its last step when `validatePreviousSteps` is on.
       */
      endValidator: { attribute: false },
      /** Language of the default texts (`en`, `es`). Set by `dile-steps-form`. It is handed to the form for its validation messages, except the default `en`. */
      language: { type: String },
      /** Whether the save request is in progress. The navigation buttons are disabled meanwhile. */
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
    /** @private */
    this.alternativeExitRequested = false;
    /** @private */
    this.defaultResponseAdapter = new ResponseApiAdapter();
  }

  /** @private The `dile-ajax` element of the save request. */
  get elajax() {
    return this.shadowRoot.getElementById("ajaxsave");
  }

  /**
   * The form component of the `form` slot.
   * @type {HTMLElement|null}
   */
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

  /** @private The response adapter in use. */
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
        .responseAdapter=${this.adapter}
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

  /** Saves the step and, when saved, moves to the next step. */
  next() {
    this.submit(false);
  }

  /** Saves the step with the alternative exit. */
  alternativeNext() {
    this.submit(true);
  }

  /**
   * Validates and saves the step.
   * @param {boolean} alternativeExit - Saves with the alternative exit.
   * @throws {Error} When there is no element in the `form` slot.
   */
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
    if (!alternativeExit && typeof this.endValidator === 'function' && !(await this.endValidator())) {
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

  /** @private Sets `loading` and dispatches `dile-step-form-loading`. */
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

  /** @private Dispatches `dile-step-form-success` and `dile-step-next`. */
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

  /** @private Dispatches `dile-step-form-error` and shows the errors in the form. */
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

  /** @private Dispatches `dile-step-prev`. */
  navigatePrev() {
    this.dispatchEvent(
      new CustomEvent("dile-step-prev", {
        bubbles: true,
        detail: { index: this.step - 1 },
      }),
    );
  }
}

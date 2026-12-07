import { LitElement, html, css } from "lit";
import "@dile/ui/components/steps/steps.js";
import "../../ajax/ajax.js";
import "@dile/ui/components/inline-feedback/inline-feedback.js";
import { ResponseApiAdapter } from "../../../lib/ResponseApiAdapter.js";
import { DileI18nMixin } from "../../../lib/DileI18nMixin.js";

/**
 * Multi-step form: a container of `dile-step-form` elements (its direct children) that shows a
 * `dile-steps` indicator, the header with the current step, the current step and inline feedback messages.
 * It can load a resource from `endpoint` to fill the forms of every step, and moves to the next step
 * when the current one is saved.
 *
 * The events of the steps (`dile-step-form-loading`, `dile-step-form-success`, `dile-step-form-invalid`,
 * `dile-step-form-error`) bubble and are composed, so they can be heard on this element too.
 *
 * With `validatePreviousSteps`, the last step (with the next button, not with the alternative exit) is only
 * saved when the forms of the previous steps are valid too. Otherwise the first invalid step is shown with its errors.
 *
 * @fires dile-steps-form-loading - When the load request of `endpoint` starts and ends. Bubbles and is composed. `detail`: `{ loading }`: `true` when it starts, `false` when it ends.
 * @fires dile-steps-form-loaded - When the resource is loaded and set in the forms. Bubbles and is composed. `detail`: `{ data }`: the data read with the response adapter.
 * @fires dile-steps-form-error - When the resource can't be loaded. Bubbles and is composed. `detail`: `{ message, data, errors, status }`: the `ajax-error` detail of `dile-ajax`, with the HTTP `status`.
 * @fires dile-steps-form-complete - When the last step is saved, or a step is saved with the alternative exit. Bubbles and is composed. `detail`: `{ data, alternativeExit }`: the data returned by the server and whether the alternative exit was used.
 * @slot - The `dile-step-form` elements, one per step.
 * @cssprop [--dile-steps-form-header-font-size=1rem] - Font size of the header.
 * @cssprop --dile-steps-form-header-color - Color of the header. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-steps-form-title-font-weight=600] - Font weight of the title in the header.
 * @cssprop [--dile-steps-form-feedback-margin-top=1rem] - Top margin of the inline feedback.
 * @cssprop --dile-step-active-border-color - Outline color of the focused header. Defaults to `--dile-primary-dark-color`, then `#0039cb`.
 * @cssprop --dile-on-background-color - Theme text color of the header. Defaults to `#303030`.
 * @cssprop --dile-primary-dark-color - Theme color used for the outline of the focused header.
 */
export class DileStepsForm extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
      dile-steps {
        margin-bottom: 1rem;
      }
      .header {
        margin-bottom: 1.5rem;
        font-size: var(--dile-steps-form-header-font-size, 1rem);
        color: var(--dile-steps-form-header-color, var(--dile-on-background-color, #303030));
      }
      .title {
        font-weight: var(--dile-steps-form-title-font-weight, 600);
        color: var(--dile-on-background-color, #303030);
      }
      .separator {
        margin: 0 0.4rem;
        opacity: 0.5;
      }
      .step-label {
        opacity: 0.75;
        color: var(--dile-on-background-color, #303030);
      }
      .header:focus-visible {
        outline: 2px solid var(--dile-step-active-border-color, var(--dile-primary-dark-color, #0039cb));
        outline-offset: 2px;
      }
      dile-inline-feedback {
        margin-top: var(--dile-steps-form-feedback-margin-top, 1rem);
      }
      :host([hidefeedback]) dile-inline-feedback {
        display: none;
      }
    `,
  ];

  static get properties() {
    return {
      /** Labels of the steps. When empty, the `label` of each `dile-step-form` is used. */
      steps: { type: Array },
      /** Title shown in the header, before the label of the current step (it was `title` up to version 2). */
      heading: { type: String },
      /** URL of the resource loaded with a `GET` request to fill the forms of every step. */
      endpoint: { type: String },
      /** Zero-based index of the current step. */
      current: { type: Number },
      /** Highest step index reached. Steps up to it can be selected in the indicator. */
      reached: { type: Number },
      /** Every step can be selected in the steps indicator, regardless of `reached`. */
      freeNavigation: { type: Boolean },
      /**
       * Before saving the last step with the next button (not with the alternative exit), validates the forms
       * of the previous steps. If one is not valid, the last step is not saved: the first invalid step is shown,
       * its form shows the errors and it dispatches `dile-step-form-invalid`. Useful with `freeNavigation`.
       */
      validatePreviousSteps: { type: Boolean },
      /** Shows the steps indicator in a vertical layout. */
      vertical: { type: Boolean },
      /** Default label of the previous button of every step. */
      prevLabel: { type: String },
      /** Default label of the next button of every step. */
      nextLabel: { type: String },
      /** Default label of the next button of the last step. */
      endLabel: { type: String },
      /** Response adapter of the load request. When set, it is also used by every step. */
      responseAdapter: { type: Object },
      /** Hides the inline feedback messages. Reflected as the `hidefeedback` attribute. */
      hideFeedback: { type: Boolean, reflect: true },
    };
  }

  constructor() {
    super();
    this.steps = [];
    this.current = 0;
    this.reached = 0;
    this.freeNavigation = false;
    this.validatePreviousSteps = false;
    this.vertical = false;
    this.hideFeedback = false;
    /** @private */
    this.defaultResponseAdapter = new ResponseApiAdapter();
  }

  /** @private The response adapter in use. */
  get adapter() {
    return this.responseAdapter ?? this.defaultResponseAdapter;
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("dile-step-next", this.onStepNext);
    this.addEventListener("dile-step-prev", this.onStepPrev);
    this.addEventListener("dile-step-form-loading", this.onStepLoading);
    this.addEventListener("dile-step-form-success", this.onStepSuccess);
    this.addEventListener("dile-step-form-error", this.onStepError);
    this.addEventListener("dile-step-form-invalid", this.onStepInvalid);
    this.addEventListener("dile-step-form-label-change", this.syncStepForms);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener("dile-step-next", this.onStepNext);
    this.removeEventListener("dile-step-prev", this.onStepPrev);
    this.removeEventListener("dile-step-form-loading", this.onStepLoading);
    this.removeEventListener("dile-step-form-success", this.onStepSuccess);
    this.removeEventListener("dile-step-form-error", this.onStepError);
    this.removeEventListener("dile-step-form-invalid", this.onStepInvalid);
    this.removeEventListener("dile-step-form-label-change", this.syncStepForms);
  }

  updated(changedProperties) {
    if (
      ["steps", "current", "prevLabel", "nextLabel", "endLabel", "responseAdapter", "language", "validatePreviousSteps"].some(
        (property) => changedProperties.has(property),
      )
    ) {
      this.syncStepForms();
    }
    if (changedProperties.has("endpoint") && this.endpoint) {
      this.fetchData();
    }
    if (
      changedProperties.has("current") &&
      changedProperties.get("current") !== undefined
    ) {
      this.focusHeader();
    }
  }

  render() {
    return html`
      ${this.endpoint
        ? html`
            <dile-ajax
              id="ajaxget"
              method="get"
              url="${this.endpoint}"
              language="${this.language}"
              @ajax-success="${this.onFetchSuccess}"
              @ajax-error="${this.onFetchError}"
            ></dile-ajax>
          `
        : ""}
      ${this.headerTemplate}
      <dile-steps
        .steps=${this.stepLabels}
        current="${this.current}"
        reached="${this.reached}"
        ?freeNavigation=${this.freeNavigation}
        ?vertical=${this.vertical}
        @dile-steps-select=${this.onStepSelect}
      ></dile-steps>
      <slot @slotchange=${this.syncStepForms}></slot>
      <dile-inline-feedback id="feedback"></dile-inline-feedback>
    `;
  }

  /** @private The `dile-inline-feedback` element. */
  get feedback() {
    return this.shadowRoot.getElementById("feedback");
  }

  /** @private The `dile-step-form` children. */
  get stepForms() {
    return [...this.querySelectorAll(":scope > dile-step-form")];
  }

  /** @private Labels of the steps. */
  get stepLabels() {
    if (this.steps.length) {
      return this.steps;
    }
    return this.stepForms.map((stepForm) => stepForm.label ?? "");
  }

  /** @private The forms of the steps. */
  get formElements() {
    return this.stepForms
      .map((stepForm) => stepForm.form)
      .filter((form) => form);
  }

  /** @private Label of the current step. */
  get currentStepLabel() {
    return this.stepLabels[this.current] ?? "";
  }

  /** @private Template of the header. */
  get headerTemplate() {
    if (!this.heading && !this.currentStepLabel) return "";
    return html`
      <div class="header" tabindex="-1" role="status">
        ${this.heading
          ? html`<span class="title">${this.heading}</span
              ><span class="separator">›</span
              ><span class="step-label">${this.currentStepLabel}</span>`
          : html`<span class="step-label">${this.currentStepLabel}</span>`}
      </div>
    `;
  }

  /** @private Moves the focus to the header. */
  focusHeader() {
    this.shadowRoot.querySelector(".header")?.focus();
  }

  /** @private Passes the step data, labels, language and adapter to every step. */
  syncStepForms() {
    const forms = this.stepForms;
    const labels = this.stepLabels;
    forms.forEach((form, index) => {
      form.step = index;
      form.steps = labels;
      form.active = index === this.current;
      form.language = this.language;
      form.defaultLabels = {
        prev: this.prevLabel,
        next: this.nextLabel,
        end: this.endLabel,
      };
      if (this.responseAdapter) {
        form.responseAdapter = this.responseAdapter;
      }
      form.endValidator =
        this.validatePreviousSteps && index === forms.length - 1 ? () => this.validatePreviousStepForms() : undefined;
    });
    if (this.steps.length && forms.length && forms.length !== this.steps.length) {
      console.warn(
        `[dile-steps-form] The number of <dile-step-form> elements (${forms.length}) does not match steps.length (${this.steps.length}).`,
      );
    }
    this.requestUpdate();
  }

  /** @private Dispatches `dile-steps-form-loading`. */
  dispatchLoading(loading) {
    this.dispatchEvent(
      new CustomEvent("dile-steps-form-loading", {
        bubbles: true,
        composed: true,
        detail: { loading },
      }),
    );
  }

  /** @private Requests the resource. */
  fetchData() {
    this.dispatchLoading(true);
    this.shadowRoot.getElementById("ajaxget")?.generateRequest();
  }

  /** @private Sets the loaded data in the forms. */
  async onFetchSuccess(e) {
    this.adapter.setResponse(e.detail);
    const data = this.adapter.getData();
    await Promise.all(this.formElements.map((form) => form.updateComplete));
    this.setData(data);
    this.dispatchLoading(false);
    this.dispatchEvent(
      new CustomEvent("dile-steps-form-loaded", {
        bubbles: true,
        composed: true,
        detail: { data },
      }),
    );
  }

  /** @private Dispatches `dile-steps-form-error`. */
  onFetchError(e) {
    this.dispatchLoading(false);
    this.dispatchEvent(
      new CustomEvent("dile-steps-form-error", {
        bubbles: true,
        composed: true,
        detail: {
          message: e.detail.message,
          data: e.detail.data,
          errors: e.detail.errors,
          status: e.detail.status,
        },
      }),
    );
  }

  /** Loads the resource again from `endpoint` and sets it in the forms. */
  reload() {
    if (this.endpoint) {
      this.fetchData();
    }
  }

  /**
   * Sets the same data in the form of every step.
   * @param {object} data - Values by field name.
   */
  setData(data) {
    this.formElements.forEach((form) => form.setData(data));
  }

  /** @private Clears the feedback when a step starts saving. */
  onStepLoading(e) {
    if (e.detail.loading) {
      this.feedback?.clear();
    }
  }

  /** @private Refreshes the steps with `refreshOnSave` and shows the success feedback. */
  onStepSuccess(e) {
    this.stepForms
      .filter((stepForm) => stepForm.refreshOnSave && !e.composedPath().includes(stepForm))
      .forEach((stepForm) => stepForm.form?.setData(e.detail.data));
    this.feedback?.positiveFeedbackWithDelay(
      e.detail.message || this.translations?.step_success || "Data saved",
      5000,
    );
  }

  /** @private Shows the error feedback. */
  onStepError(e) {
    this.feedback?.negativeFeedbackWithDelay(
      e.detail.message || this.translations?.step_error || "Data could not be saved",
      5000,
    );
  }

  /** @private A step was not saved because its form is not valid: the form shows the errors, this tells the user. */
  onStepInvalid() {
    this.feedback?.negativeFeedbackWithDelay(
      this.translations?.step_invalid || "Check the highlighted fields",
      5000,
    );
  }

  /**
   * Validates the forms of the steps before the last one, without showing errors. Steps with
   * `skipValidation` and forms without a `validate()` method are skipped. When one is not valid, shows
   * that step, validates it again showing the errors (the step dispatches `dile-step-form-invalid`)
   * and resolves to `false`. It is the end validator of the last step when `validatePreviousSteps` is on.
   * @returns {Promise<boolean>} true when every previous step is valid
   */
  async validatePreviousStepForms() {
    const previousSteps = this.stepForms.slice(0, -1);
    for (const [index, stepForm] of previousSteps.entries()) {
      const form = stepForm.form;
      if (stepForm.skipValidation || typeof form?.validate !== "function") {
        continue;
      }
      stepForm.shareLanguageWithForm(form);
      const { valid } = await form.validate({ showErrors: false, focus: false });
      if (!valid) {
        this.feedback?.clear();
        this.navigateTo(index);
        await this.updateComplete;
        await stepForm.updateComplete;
        await stepForm.validateForm();
        return false;
      }
    }
    return true;
  }

  /** @private Moves to the next step or dispatches `dile-steps-form-complete`. */
  onStepNext(e) {
    e.stopPropagation();
    const next = this.current + 1;
    if (next < this.stepForms.length && !e.detail.alternativeExit) {
      this.navigateTo(next);
    } else {
      this.dispatchEvent(
        new CustomEvent("dile-steps-form-complete", {
          bubbles: true,
          composed: true,
          detail: {
            data: e.detail.data,
            alternativeExit: Boolean(e.detail.alternativeExit),
          },
        }),
      );
    }
  }

  /** @private Moves to the previous step. */
  onStepPrev(e) {
    e.stopPropagation();
    this.feedback?.clear();
    this.navigateTo(this.current - 1);
  }

  /** @private Moves to the step selected in the indicator. */
  onStepSelect(e) {
    e.stopPropagation();
    this.feedback?.clear();
    this.navigateTo(e.detail.index);
  }

  /**
   * Shows the step at the given index, without saving.
   * @param {number} index - Zero-based index of the step.
   */
  navigateTo(index) {
    if (index < 0 || index >= this.stepForms.length) return;
    this.current = index;
    if (index > this.reached) this.reached = index;
    this.stepForms.forEach((stepForm, i) => {
      stepForm.active = i === index;
    });
  }

  /** Shows the next step, without saving. */
  next() {
    this.navigateTo(this.current + 1);
  }

  /** Shows the previous step, without saving. */
  prev() {
    this.navigateTo(this.current - 1);
  }
}

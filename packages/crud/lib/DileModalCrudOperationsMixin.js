import { css, html } from 'lit';
import { formStyles } from '../styles/form-styles.js';
import '@dile/ui/components/modal/modal.js';
import '@dile/ui/components/button/button.js';

/**
 * Turns a CRUD form component (`dile-crud-insert`, `dile-crud-update`) into a modal version:
 * it renders a button that opens a `dile-modal` containing the form.
 *
 * @cssprop [--dile-modal-crud-extra-padding=3px] - Padding of the section inside the modal.
 */
export const DileModalCrudOperationsMixin = (superclass) => class extends superclass {

  static styles = [
    formStyles,
    css`
        section {
          padding: var(--dile-modal-crud-extra-padding, 3px);
        }
    `
  ];

  static get properties() {
    return {
      /** Text of the button that opens the modal. */
      openModalLabel: { type: String },
      /**
       * Icon of the button that opens the modal: a `"family.name"` string of `@dile/iconlib` (import its module)
       * or a Lit template, like the icons of `@dile/icons`. When set, the button shows it.
       * @type {string|import('lit').TemplateResult}
       */
      openModalIcon: { type: String },
      /** Closes the modal when the form is saved successfully. */
      closeOnSuccess: { type: Boolean },
      /**
       * Where the modal shows the form: `center` (a centred box), `end` or `start` (a side sheet on that edge).
       * See the `placement` property of `dile-modal`.
       */
      placement: { type: String },
    };
  }

  /** @private The `dile-modal` element. */
  get modalElement() {
    return this.shadowRoot.getElementById('modalElement')
  }

  constructor() {
    super();
    this.openModalLabel = "Open"
    this.placement = 'center';
  }

  render() {
    return html`
      <dile-modal
        id="modalElement"
        blocking
        showCloseIcon
        placement=${this.placement}
        @save-success=${this.doSuccessActions}
      >
        <section>
          ${this.titleTemplate}
          ${this.ajaxFormTemplate}
        </section>
      </dile-modal>
      ${this.openModalTrigger}
    `;
  }

  /** @private Template of the button that opens the modal. */
  get openModalTrigger() {
    return html`
      ${this.openModalIcon
        ? html`<dile-button @click=${this.openModal} .icon=${this.openModalIcon}>${this.openModalLabel}</dile-button>`
        : html`<dile-button @click=${this.openModal}>${this.openModalLabel}</dile-button>`
      }
    `
  }

  /** Opens the modal with the form. */
  openModal() {
    this.modalElement.open();
  }

  /** @private Closes the modal after a successful save, when `closeOnSuccess` is set. */
  doSuccessActions() {
    if(this.closeOnSuccess) {
      this.modalElement.close();
    }
  }

}
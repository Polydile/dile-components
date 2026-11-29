import { LitElement, html, css } from 'lit';
import { moreVertIcon } from '@dile/icons';
import '@dile/ui/components/confirm/confirm.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/spinner/spinner-modal.js';
import '../../ajax/ajax.js';
import '../../ui/crud-list-options.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';

export class DileCrudActions extends DileI18nMixin(LitElement) {
  static styles = css`
        :host {
            display: block;
            --dile-modal-border-radius: 2px;
            --dile-modal-width: 100vw;
            --dile-modal-height: 100vh;
            --dile-modal-content-padding: 1.5rem;
            --dile-modal-background-color: rgba(0, 0, 0, 0.5);
            --dile-modal-content-shadow-color: rgba(0, 0, 0, 0.5);
            --dile-confirm-accept-button-color: var(--dile-primary-color, #378dca);
            --dile-confirm-accept-text-button-color: var(--dile-on-primary-color, #fff);
            --dile-confirm-cancel-button-color: var(--dile-danger-color, #E31E1B);
            --dile-confirm-cancel-text-button-color: var(--dile-on-danger-color, #fff);
        }
        :host([destructive]) {
            --dile-confirm-cancel-button-color: var(--dile-primary-color, #378dca);
            --dile-confirm-cancel-text-button-color: var(--dile-on-primary-color, #fff);
            --dile-confirm-accept-button-color: var(--dile-danger-color, #E31E1B);
            --dile-confirm-accept-text-button-color: var(--dile-on-danger-color, #fff);

        }
        p {
          margin: 0 0 0.75rem 0;
        }
        .visible {
            display: block;
        }
        .hide {
            display: none;
        }
        .limit {
            color: var(--dile-crud-actions-limit-color, var(--dile-danger-color, #E31E1B));
            font-size: var(--dile-crud-actions-limit-font-size, 0.875rem);
        }
        .modalcontainer {
            color: var(--dile-on-background-color, #303030);
        }
        @media(min-width: 400px) {
            :host {
                --dile-modal-width: 90%;
                --dile-modal-height: 90%;
            }
        }
        @media(min-width: 500px) {
            :host {
                --dile-modal-width: 80%;
                --dile-modal-height: 80%;
            }
        }
    `;

  static get properties() {
    return {
      actionIds: { type: Array },
      selection: { type: String },
      endpoint: { type: String },
      actions: { type: Array },
      formActionsTemplate: { type: Object },
      destructive: { type: Boolean, reflect: true },
      responseAdapter: { type: Object },
      loading: { type: Boolean },
      fullWidth: { type: Boolean, reflect: true, attribute: 'full-width' },
      maxItems: { type: Number },
      /** Validation rules of the action forms, by action name: `{ ActionName: { field: rules } }` (needs the DileFormValidation mixin of @dile/validation in the form) */
      validationSchemas: { type: Object },
      /** Validation messages handed to the action forms together with validationSchemas */
      validationMessages: { type: Object },
    };
  }

  constructor() {
    super();
    this.actionIds = [];
    this.actions = [];
    this.selection = 'DeleteAction';
    this.responseAdapter = new ResponseApiAdapter();
    this.loading = false;
    this.fullWidth = false;
  }

  firstUpdated() {
    this.confirmElement = this.shadowRoot.getElementById('elconfirm');
    this.ajaxAction = this.shadowRoot.getElementById('ajaxaction');
  }

  render() {
    return html`
        ${this.ajaxTemplate}
        ${this.actionListTemplate}
        ${this.confirmActionTemplate}
        <dile-spinner-modal ?active=${this.loading}></dile-spinner-modal>
    `;
  }

  get ajaxTemplate() {
    return html`
        <dile-ajax
            id="ajaxaction"
            method="post"
            url="${this.endpoint}/action"
            @ajax-success="${this.doSuccessAction}"
            @ajax-error="${this.doErrorAction}"
        ></dile-ajax>
    `;
  }

  get actionListTemplate() {
    return html`
            <dile-crud-list-options .fullWidth=${this.fullWidth} .icon="${moreVertIcon}" label="${this.translations.actions_label}" class="${this.actionIds.length > 0 ? 'visible' : 'hide'}">
                <p>${this.actionIds.length} ${this.actionIds.length == 1 ? this.translations.element_label : this.translations.element_plural_label}</p>
                ${this.exceedsLimit
                  ? html`<p class="limit">${this.translations.action_limit_exceeded(this.actionIds.length, this.maxItems)}</p>`
                  : ''
                }
                <div @element-changed=${this.selectorChanged}>
                    ${this.selectActionsTemplate}
                </div>
                <dile-button ?disabled=${this.exceedsLimit} @click=${this.showAction}>${this.translations.run_action_label}</dile-button>
            </dile-crud-list-options>
        `;
  }

  get selectActionsTemplate() {
    return html`
      <dile-select>
          <select slot="select">
              ${this.actions.map(action => html`<option value="${action.name}">${action.label}</option>`)}
          </select>
      </dile-select>
    `;
  }

  get confirmActionTemplate() {
    return html`
            <dile-confirm 
                id="elconfirm"
                cancelLabel="${this.translations.cancel_label}"
                acceptLabel="${this.translations.accept_label}"
                @dile-confirm-accepted=${this.doAction}
                @dile-confirm-cancelled=${this.cancelAction}
                dontCloseOnAccept
            >
                <div class="modalcontainer">
                    ${this.actionsTemplateRunner}
                </div>
            </dile-confirm>
        `;
  }

  get actionsTemplateRunner() {
    return this.formActionsTemplate(this.selection, this.actionIds);
  }

  get exceedsLimit() {
    return Number.isFinite(this.maxItems) && this.actionIds.length > this.maxItems;
  }

  setActionIds(items) {
    this.actionIds = items;
  }

  selectorChanged(e) {
    this.selection = e.target.value;
    this.computeDestructive();
  }

  computeDestructive() {
    if(this.isDestructive()) {
      this.destructive = true;
    } else {
      this.destructive = false;
    }
  }

  isDestructive() {
    const currentAction = this.actions.find(action => action.name == this.selection);
    return currentAction && currentAction.destructive;
  }

  showAction() {
    if (this.exceedsLimit) {
      return;
    }
    this.dispatchEvent(new CustomEvent('crud-action-requested', {
      bubbles: true,
      composed: true,
      detail: {
        action: this.selection,
      }
    }));
    this.confirmElement.open();
    this.updateComplete.then(() => this.applyActionValidationSchema());
    let listOptions = this.shadowRoot.querySelector('dile-crud-list-options');
    if (listOptions) {
      listOptions.close();
    }
  }

  get selectedActionForm() {
    return this.shadowRoot.querySelector(`[action="${this.selection}"]`);
  }

  async doAction() {
    if (!(await this.validateActionForm())) {
      this.confirmElement?.resetProcessing();
      return;
    }
    this.loading = true;
    this.dispatchEvent(new CustomEvent('crud-action-start', {
      bubbles: true,
      composed: true,
      detail: {
        action: this.selection,
        actionIds: this.actionIds,
      }
    }));
    let actionData = this.selectedActionForm.getData();
    this.ajaxAction.data = {
      type: this.selection,
      relatedIds: this.actionIds,
      data: actionData,
    };
    this.ajaxAction.generateRequest();
  }

  doSuccessAction(e) {
    this.loading = false;
    this.selectedActionForm.resetData();
    this.selectedActionForm.clearErrors();
    this.confirmElement.close();
    this.responseAdapter.setResponse(e.detail);
    this.dispatchEvent(new CustomEvent('crud-action-success', {
      bubbles: true,
      composed: true,
      detail: {
        msg: this.responseAdapter.getActionResponseMessage(),
        action: this.responseAdapter.getActionResponseActionName(),
        data: this.responseAdapter.getActionResponseActionData(),
      }
    }));
  }

  doErrorAction(e) {
    this.loading = false;
    if (this.confirmElement) {
      this.confirmElement.resetProcessing();
    }
    this.responseAdapter.setResponse(e.detail);
    this.selectedActionForm.showErrors(e.detail.errors);  
    this.dispatchEvent(new CustomEvent('crud-action-error', {
      bubbles: true,
      composed: true,
      detail: {
        msg: this.responseAdapter.getActionResponseValidationErrorMessage(),
        errors: this.responseAdapter.getValidationErrors(),
      }
    }));
  }

  getActionForm() {
    let actionForm = this.shadowRoot.querySelector(`[action="${this.selection}"]`);
    return actionForm;
  }

  /**
   * Validates the form of the selected action with its validate() method, if it has one (DileForm).
   * When it is not valid, dispatches crud-action-invalid and the confirm stays open.
   * @returns {Promise<boolean>} true when the action can be sent
   */
  async validateActionForm() {
    const form = this.selectedActionForm;
    if (!form || typeof form.validate !== 'function') {
      return true;
    }
    await this.applyActionValidationSchema(form);
    const { valid, errors } = await form.validate();
    if (!valid) {
      this.dispatchEvent(new CustomEvent('crud-action-invalid', {
        bubbles: true,
        composed: true,
        detail: {
          action: this.selection,
          errors,
        }
      }));
    }
    return valid;
  }

  /**
   * Hands the language of this component to the form, so its validation messages (also the
   * live ones, before sending) use it. A language set on the form itself is kept.
   * English is the default language of the CRUD components, so it is not handed: the form
   * keeps resolving its own language (lang attributes, setDefaultLanguage(), the document).
   */
  shareLanguageWithForm(form = this.selectedActionForm) {
    if (!form) {
      return;
    }
    const language = this.language && this.language !== 'en' ? this.language : undefined;
    if (form.language === undefined || form.language === this._sharedLanguage) {
      form.language = language;
      this._sharedLanguage = language;
    }
  }

  /** Hands the schema of the selected action (validationSchemas) to its form with setValidationSchema() */
  async applyActionValidationSchema(form = this.selectedActionForm) {
    if (!form) {
      return;
    }
    if (form.localName.includes('-')) {
      await customElements.whenDefined(form.localName);
    }
    this.shareLanguageWithForm(form);
    const schema = this.validationSchemas?.[this.selection] || null;
    if (typeof form.setValidationSchema === 'function') {
      form.setValidationSchema(schema, { operation: this.selection, messages: this.validationMessages });
    } else if (schema && !this._validationSchemaWarned) {
      this._validationSchemaWarned = true;
      console.warn(`[dile-crud-actions] There are validation rules for the action "${this.selection}" but its form <${form.localName}> has no setValidationSchema() method. Apply the DileFormValidation mixin of @dile/validation to the form so the rules are used.`);
    }
  }

  cancelAction() {
    this.loading = false;
    if (this.confirmElement) {
      this.confirmElement.resetProcessing();
    }
    this.selectedActionForm.clearErrors();
    this.selectedActionForm.resetData();
  }
}

import { LitElement, html, css } from 'lit';
import '@dile/iconlib/material-icons/more-vert.js';
import '@dile/ui/components/confirm/confirm.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/spinner/spinner-modal.js';
import '../../ajax/ajax.js';
import '../../ui/crud-list-options.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';

/**
 * Shows and runs the batch actions of a CRUD list: a menu to pick an action for the selected items,
 * a confirm dialog with the action form, and the request to `{endpoint}/action`. Used internally by
 * `dile-crud`; listen to its events to give feedback to the user.
 *
 * @fires crud-action-requested - When the user clicks the "Run action" button and the action form opens. `detail`: `{ action }`: the name of the action. Bubbles and is composed.
 * @fires crud-action-start - When the action is about to be sent to the server. `detail`: `{ action, actionIds }`: the name of the action and the ids of the items it applies to. Bubbles and is composed.
 * @fires crud-action-success - When the server processes the action. `detail`: `{ msg, action, data }`: the server message, the name of the processed action and extra data returned by the server (read with the `responseAdapter`). Bubbles and is composed.
 * @fires crud-action-error - When the server returns an error. `detail`: `{ msg, errors }`: the server message and the validation errors, `{ field: message }`. Bubbles and is composed.
 * @fires crud-action-invalid - When the action is not sent because its form is not valid (client validation). `detail`: `{ action, errors }`: the name of the action and the errors, `{ field: message }`. Bubbles and is composed.
 * @cssprop --dile-crud-actions-limit-color - Color of the warning shown when the selection exceeds `maxItems`. Defaults to `--dile-danger-color`, then `#E31E1B`.
 * @cssprop [--dile-crud-actions-limit-font-size=0.875rem] - Font size of the selection limit warning.
 * @cssprop [--dile-on-background-color=#303030] - Text color of the action form in the confirm dialog.
 * @cssprop [--dile-primary-color=#378dca] - Color of the accept button of the confirm dialog (of the cancel button in destructive actions).
 * @cssprop [--dile-on-primary-color=#fff] - Text color of the button that uses `--dile-primary-color`.
 * @cssprop [--dile-danger-color=#E31E1B] - Color of the cancel button of the confirm dialog (of the accept button in destructive actions).
 * @cssprop [--dile-on-danger-color=#fff] - Text color of the button that uses `--dile-danger-color`.
 */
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
      /** Ids of the selected items the action applies to. The actions menu is hidden while it is empty. */
      actionIds: { type: Array },
      /** Name of the selected action. */
      selection: { type: String },
      /** Endpoint of the resource. Actions are sent with `POST` to `{endpoint}/action`, with `{ type, relatedIds, data }`. */
      endpoint: { type: String },
      /** Available actions: `[{ name, label, destructive }]` (`config.actions.list`). */
      actions: { type: Array },
      /** Function `(selection, actionIds) => template` that renders the forms of the actions. Each form has an `action` attribute with the action name. */
      formActionsTemplate: { type: Object },
      /** Reflected. `true` when the selected action is destructive: the confirm dialog swaps the colors of its buttons. */
      destructive: { type: Boolean, reflect: true },
      /** Adapter (`ResponseApiAdapter`) that reads the message, action name, data and errors from the server responses. */
      responseAdapter: { type: Object },
      /** `true` while the action request is running; shows a modal spinner. */
      loading: { type: Boolean },
      /** Attribute `full-width`. The "Actions" button takes the full width and always shows its label. */
      fullWidth: { type: Boolean, reflect: true, attribute: 'full-width' },
      /** Maximum number of selected items an action accepts. When exceeded, the menu shows a warning and the run button is disabled. `undefined` means no limit. */
      maxItems: { type: Number },
      /**
       * Icon of the button: a `"family.name"` string of `@dile/iconlib` (import its module) or a Lit template. Default: `"material.more-vert"`.
       * @type {string|import('lit').TemplateResult}
       */
      icon: { type: String },
      /**
       * Side of the button the menu is aligned with: `"right"` (default) or `"left"`.
       * @type {'right'|'left'}
       */
      menuAlign: { type: String },
      /** Validation rules of the action forms, by action name: `{ ActionName: { field: rules } }` (needs the `DileFormValidation` mixin of `@dile/validation` in the form). */
      validationSchemas: { type: Object },
      /** Validation messages handed to the action forms together with `validationSchemas`. */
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

  /** @private Template of the internal `dile-ajax` that sends the action. */
  get ajaxTemplate() {
    return html`
        <dile-ajax
            id="ajaxaction"
            method="post"
            url="${this.endpoint}/action"
            @ajax-success="${this.doSuccessAction}"
            @ajax-error="${this.doErrorAction}"
            .responseAdapter=${this.responseAdapter}
        ></dile-ajax>
    `;
  }

  /**
   * Template of the actions menu. Subclasses override it.
   * @protected
   */
  get actionListTemplate() {
    return html`
            <dile-crud-list-options .fullWidth=${this.fullWidth} .icon=${this.icon || 'material.more-vert'} .menuAlign=${this.menuAlign} label="${this.translations.actions_label}" class="${this.actionIds.length > 0 ? 'visible' : 'hide'}">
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

  /**
   * Label of an action: its `label`, or the translated `delete_label` for a `DeleteAction` without one.
   * @param {{ name: string, label?: string }} action
   * @returns {string}
   * @protected
   */
  actionLabel(action) {
    if (!action) return '';
    if (action.label) return action.label;
    return action.name === 'DeleteAction' ? (this.translations?.delete_label ?? 'Delete') : action.name;
  }

  /**
   * Template of the select with the available actions.
   * @protected
   */
  get selectActionsTemplate() {
    return html`
      <dile-select>
          <select slot="select">
              ${this.actions.map(action => html`<option value="${action.name}">${this.actionLabel(action)}</option>`)}
          </select>
      </dile-select>
    `;
  }

  /**
   * Template of the confirm dialog that holds the action form.
   * @protected
   */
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

  /**
   * Renders the action forms with `formActionsTemplate`.
   * @protected
   */
  get actionsTemplateRunner() {
    return this.formActionsTemplate(this.selection, this.actionIds);
  }

  /** `true` when the number of selected items is over `maxItems`. */
  get exceedsLimit() {
    return Number.isFinite(this.maxItems) && this.actionIds.length > this.maxItems;
  }

  /**
   * Sets the ids of the selected items.
   * @param {Array} items - Ids of the items.
   */
  setActionIds(items) {
    this.actionIds = items;
  }

  /** @private Handles the change of the actions select. */
  selectorChanged(e) {
    this.selection = e.target.value;
    this.computeDestructive();
  }

  /** Updates `destructive` from the `destructive` flag of the selected action. */
  computeDestructive() {
    if(this.isDestructive()) {
      this.destructive = true;
    } else {
      this.destructive = false;
    }
  }

  /**
   * Tells whether the selected action is destructive.
   * @returns {boolean}
   */
  isDestructive() {
    const currentAction = this.actions.find(action => action.name == this.selection);
    return currentAction && currentAction.destructive;
  }

  /** Opens the confirm dialog with the form of the selected action and dispatches `crud-action-requested`. Does nothing when the selection exceeds `maxItems`. */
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

  /** The form element of the selected action (the element with `action="{selection}"`). */
  get selectedActionForm() {
    return this.shadowRoot.querySelector(`[action="${this.selection}"]`);
  }

  /** Validates the form of the selected action and, when valid, sends the action to the server. Runs when the confirm dialog is accepted. */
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

  /** @private Handles the success response of the action request. */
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

  /** @private Handles the error response of the action request. */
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

  /**
   * Returns the form element of the selected action.
   * @returns {HTMLElement|null}
   */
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
   * Without a `language`, nothing is handed: the form keeps resolving its own language
   * (lang attributes, setDefaultLanguage(), the document).
   * @param {HTMLElement} [form] - The form. Defaults to the selected action form.
   */
  shareLanguageWithForm(form = this.selectedActionForm) {
    if (!form) {
      return;
    }
    const language = this.language || undefined;
    if (form.language === undefined || form.language === this._sharedLanguage) {
      form.language = language;
      this._sharedLanguage = language;
    }
  }

  /**
   * Hands the schema of the selected action (`validationSchemas`) to its form with `setValidationSchema()`.
   * @param {HTMLElement} [form] - The form. Defaults to the selected action form.
   */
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

  /** Cancels the action: clears the errors and resets the data of its form. Runs when the confirm dialog is cancelled. */
  cancelAction() {
    this.loading = false;
    if (this.confirmElement) {
      this.confirmElement.resetProcessing();
    }
    this.selectedActionForm.clearErrors();
    this.selectedActionForm.resetData();
  }
}

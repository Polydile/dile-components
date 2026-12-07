import { LitElement, html, css } from 'lit';
import { DileCrudActions } from './DileCrudActions.js';
import '@dile/ui/components/box-selector/box-selector.js';
import '@dile/ui/components/box-selector/box-selector-item.js';
import '@dile/ui/components/card/card.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';

/**
 * Variant of `dile-crud-actions` for a single item, used by `dile-crud-single`: shows the available
 * actions as a card of selectable boxes and runs them on `element`.
 * @internal
 */
export class DileCrudSingleActions extends DileCrudActions {
  static styles = [
    super.styles,
    css`
      :host {
          display: block;
          --dile-box-selector-item-text-align: center;
          --dile-box-selector-item-font-weight: bold;
      }
      dile-card {
          --dile-card-border: none;
          margin-bottom: var(--dile-crud-single-actions-card-margin-bottom, 1.5rem);
          --dile-card-background-color: var(--dile-secondary-light-color, #beed8e);
          --dile-card-text-color: var(--dile-on-secondary-light-color, #303030);
      }
      .action-list {
          display: grid;
          grid-template-columns: var(--dile-crud-single-actions-columns, 1fr 1fr);
          grid-gap: 1rem;
          align-items: stretch;
      }
      dile-box-selector-item:hover {
          --dile-box-selector-item-background-color: var(--dile-primary-light-color, #fbfbe9);
          --dile-box-selector-item-color: var(--dile-on-primary-light-color, #303030);
          --dile-box-selector-item-border: 4px solid var(--dile-primary-color, #f3f3ae);
      }
      
    `
  ];

  static get properties() {
    return {
      /** Available actions: `[{ name, label, destructive, shouldAppear, onClick }]`. `shouldAppear(element)` hides an action; `onClick(element)` replaces the action form. */
      actions: { type: Array },
      /** The item the actions apply to. */
      element: { type: Object },
      /** Names of the actions rendered as direct buttons elsewhere, so they are left out of the actions card. */
      directSingleActions: { type: Array },
    };
  }

  constructor() {
    super();
    this.actions = [];
    this.directSingleActions = [];
    this._initialData = null;
  }

  get actionListTemplate() {
    const visibleActions = this.actions.filter(action =>
      (!action.shouldAppear || action.shouldAppear(this.element)) &&
      !this.directSingleActions.includes(action.name)
    );
    return html`
      ${visibleActions.length > 0
        ? html`
          <dile-card heading="${this.translations.element_actions}">
            <dile-box-selector 
                class="action-list" 
                attrForSelected="name"
                @dile-selected-changed="${this.onActionSelected}"
            >
                ${visibleActions.map(action => html`
                    <dile-box-selector-item 
                        label="${action.label}"
                        name="${action.name}"
                    ></dile-box-selector-item>
                `)}
            </dile-box-selector>
          </dile-card>
        `
        : ''
      }
        `;
  }

  get actionsTemplateRunner() {
    return html`${this.formActionsTemplate(this.selection, this.element)}`;
  }

  /** @private Handles the selection of an action box. */
  onActionSelected(e) {
    this.selection = e.detail.selected;
    this.computeDestructive();
    
    const selectedAction = this.actions.find(action => action.name === this.selection);
    
    if (selectedAction && selectedAction.onClick) {
      selectedAction.onClick(this.element);
    } else {
      this.showAction();
    }
  }

  /** Opens the confirm dialog with the selected action form and sets its initial data (or resets it). */
  async showAction() {
    super.showAction();
    // Wait for the form to be rendered after the confirm opens
    let form = this.selectedActionForm;
    let attempts = 0;
    while (!form && attempts < 50) {
      await this.updateComplete;
      await new Promise(r => setTimeout(r, 10));
      form = this.selectedActionForm;
      attempts++;
    }
    
    if (form) {
      if (this._initialData) {
        await form.setData(this._initialData);
        this._initialData = null;
      } else {
        // Reset form if no initial data
        await form.resetData();
      }
    }
  }

  /**
   * Runs an action programmatically: calls its `onClick`, or opens its form.
   * @param {string} actionName - Name of the action.
   * @param {Object} [initialData] - Data to preload in the action form, only for this opening.
   */
  async triggerAction(actionName, initialData) {
    this.selection = actionName;
    this.computeDestructive();
    const action = this.actions.find(a => a.name === actionName);
    if (action && action.onClick) {
      action.onClick(this.element);
    } else {
      // Store initial data for showAction to apply
      if (initialData) {
        this._initialData = initialData;
      }
      await this.showAction();
    }
  }
}

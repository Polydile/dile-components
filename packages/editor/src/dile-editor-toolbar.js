import { LitElement, html, css } from 'lit';
import { notesIcon } from '@dile/icons'
import './dile-editor-toolbar-item.js';
import '@dile/ui/components/select/select.js';
import { getToolbarItems, getUndoItems, getBlockItems } from './prosemirror/menu-items.js';
import { schema } from "prosemirror-markdown";
import { setLinkCommand } from './prosemirror/link-commands.js';
import { isSafeUrl } from './url-utils.js';
import { DileI18nMixin } from './DileI18nMixin.js';

/**
 * Toolbar of the rich editor of `dile-editor`: mark buttons, block type selector and undo/redo.
 * Follows the WAI-ARIA toolbar pattern: `role="toolbar"` with a translated `aria-label` and a roving
 * tabindex, so it is one Tab stop and the arrow keys, Home and End move between its controls.
 * @internal
 */
export class DileEditorToolbar extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        border-bottom: var(--dile-editor-toolbar-border, 1px solid color-mix(in srgb, currentColor 20%, transparent));
        padding: 4px;
        background-color: var(--dile-editor-toolbar-background-color, transparent);
      }
      :host([hidden]) {
        display: none;
      }
      dile-editor-toolbar-item {
        margin-right: 0.4rem;
      }
      dile-select {
        min-width: 100px;
        margin-bottom: 0;
        --dile-input-border-width: 0;
        --dile-input-padding: 3px;
        --dile-input-background-color: var(--dile-editor-toolbar-block-background-color, var(--dile-gray-very-light-color, #eee));
        --dile-input-color: var(--dile-editor-toolbar-block-color, var(--dile-on-gray-very-light-color, currentColor));
        --dile-select-arrow-color: var(--dile-editor-toolbar-block-color, var(--dile-on-gray-very-light-color, currentColor));
      }
      .marks, .blocks {
        display: flex;
        align-items: center;
      }
      .blocks {
        --dile-icon-color: var(--dile-editor-toolbar-color, var(--dile-on-background-color, currentColor));
        border-left: 2px solid var(--dile-editor-toolbar-separator-color, color-mix(in srgb, currentColor 25%, transparent));
        margin-left: 10px;
        padding-left: 10px;
      }
      .blocks dile-icon {
        margin-right: 5px;
      }
    `
  ];

  static get properties() {
    return {
      editorView: { type: Object },
      toolbarItems: { type: Array },
      blockItems: { type: Array },
      undoItems: { type: Array },
      menuConfig: { type: Object },
      additionalCommands: { type: Object },
      /** Key of the control that has the Tab stop: a `commandName` or `blockselect` */
      _rovingKey: { state: true },
    };
  }

  constructor() {
    super();
    this.additionalCommands = {}
    this._rovingKey = '';
    this.addEventListener('keydown', this.onKeydown);
    this.addEventListener('focusin', this.onFocusin);
  }

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute('role', 'toolbar');
  }

  updated(changedProperties) {
    super.updated?.(changedProperties);
    if (changedProperties.has('translations')) {
      this.setAttribute('aria-label', this.translations.toolbar || 'Formatting');
    }
    this.applyRovingTabIndex();
  }

  /**
   * Controls of the toolbar in visual order, with their roving key.
   * @private
   */
  get rovingControls() {
    if (!this.shadowRoot) {
      return [];
    }
    const seen = {};
    return [...this.shadowRoot.querySelectorAll('dile-editor-toolbar-item, #blockselect')].map(element => {
      if (element.id == 'blockselect') {
        return { key: 'blockselect', host: element, target: element.querySelector('select') };
      }
      // An additional command can repeat the name of a default one
      const name = element.item.commandName;
      seen[name] = (seen[name] || 0) + 1;
      return { key: seen[name] > 1 ? `${name}#${seen[name]}` : name, host: element, target: element };
    }).filter(control => control.target);
  }

  /**
   * Gives `tabindex="0"` to the current control and `-1` to the rest.
   * @private
   */
  applyRovingTabIndex() {
    const controls = this.rovingControls;
    if (!controls.length) {
      return;
    }
    let current = controls.find(control => control.key == this._rovingKey);
    if (!current) {
      // The control left the toolbar (like link / remove link): the Tab stop goes to the first one
      current = controls[0];
      this._rovingKey = current.key;
    }
    controls.forEach(control => {
      const tabIndex = control == current ? 0 : -1;
      if (control.key == 'blockselect') {
        control.target.tabIndex = tabIndex;
      } else {
        control.host.rovingTabIndex = tabIndex;
      }
    });
  }

  /**
   * The focused control gets the Tab stop.
   * @private
   */
  onFocusin(e) {
    const origin = e.composedPath()[0];
    const control = this.rovingControls.find(control => control.target == origin || control.host.button == origin);
    if (control && control.key != this._rovingKey) {
      this._rovingKey = control.key;
    }
  }

  /**
   * Arrow keys, Home and End move the focus between the controls.
   * @private
   */
  onKeydown(e) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) {
      return;
    }
    const origin = e.composedPath()[0];
    const controls = this.rovingControls;
    const index = controls.findIndex(control => control.target == origin || control.host.button == origin);
    if (index == -1) {
      // Keys typed inside a dialog of an item, for example
      return;
    }
    e.preventDefault();
    let next;
    switch (e.key) {
      case 'ArrowRight': next = (index + 1) % controls.length; break;
      case 'ArrowLeft': next = (index - 1 + controls.length) % controls.length; break;
      case 'Home': next = 0; break;
      case 'End': next = controls.length - 1; break;
    }
    this.focusControl(controls[next]);
  }

  /**
   * @private
   */
  focusControl(control) {
    this._rovingKey = control.key;
    this.applyRovingTabIndex();
    control.target.focus();
  }

  get blockselect() {
    return this.shadowRoot.getElementById('blockselect');
  }
  
  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (changedProperties.has('menuConfig') || changedProperties.has('additionalCommands')) {
      this.buildItems();
    }
  }

  /** Builds the items from `menuConfig` and `additionalCommands` */
  buildItems() {
    const menuConfig = this.menuConfig || {};
    const additionalCommands = this.additionalCommands || {};
    this.toolbarItems = getToolbarItems(menuConfig, additionalCommands.toolbarItems || []);
    this.undoItems = getUndoItems(menuConfig, additionalCommands.undoItems || []);
    this.blockItems = getBlockItems(menuConfig, additionalCommands.blockItems || []);
    if (this.hasUpdated && this.editorView) {
      // Items rebuilt after a config change: compute their state for the current selection
      this.computeActive(this.toolbarItems);
      this.computeActive(this.undoItems);
    }
  }

  render() {
    return html`
      ${this.menuConfig
        ? html`
          ${this.showItems(this.toolbarItems, 'marks')}
          ${this.paragraphTypes}
          ${this.showItems(this.undoItems, 'blocks')}
        `
        : ''
      }
    `;
  }

  showItems(items, cssClass) {
    if(!items) return '';
    return html`
      <div class="${cssClass}">
        ${items.map(item => html`
          ${item.visible
            ? html`
              <dile-editor-toolbar-item 
                .enabled=${!!item.active}
                .pressed=${item.pressed}
                .itemLabel=${item.label}
                .item=${item}
                @dile-toolbar-command=${this.doCommand}
                @accept-link-dialog=${this.doLinkCommand}
                @accept-image-dialog=${this.doImageCommand}
                .editorView=${this.editorView}
                language="${this.language}"
              ></dile-editor-toolbar-item>
              `
            : ''
          }
        `)}
      </div>
    `;
  }

  get paragraphTypes() {
    return html`
      ${this.blockItems
        ? html `
          <div class="blocks">
            <dile-icon .icon=${notesIcon}></dile-icon>
            <dile-select 
              id="blockselect" 
              name="blockselect" 
              @element-changed=${this.blockElementChanged} 
              quietOnStart
            >
              <select slot="select" aria-label="${this.translations.block_type || 'Block type'}">
                ${this.blockItems.map(item => html`
                  <option value="${item.commandName}">${this.translations[item.commandName] || item.commandName}</option>
                  `)}
              </select>
            </dile-select>
          </div>
        `
        : ''
      }
    `
  }

  doCommand(e) {
    let toolbarElement = e.detail.item;
    toolbarElement.doCommand(this.editorView);
    this.editorView.focus();
  }

  /**
   * Inserts, applies or edits the link of the link dialog (`detail`: `{ url, title, text }`).
   * @private
   */
  doLinkCommand(e) {
    const { url, title, text } = e.detail;
    setLinkCommand({ href: url, title, text })(this.editorView.state, this.editorView.dispatch);
  }

  /**
   * Inserts the image of the image dialog (`detail`: `{ src, alt }`). Unsafe URLs are ignored.
   * @private
   */
  doImageCommand(e) {
    const { src, alt } = e.detail;
    if (!isSafeUrl(src, { image: true })) {
      return;
    }
    const nodeType = schema.nodes.image;
    this.editorView.dispatch(
      this.editorView.state.tr.replaceSelectionWith(nodeType.createAndFill({ src, alt: alt || null })));
    this.editorView.focus();
  }

  reviewActiveElements() {
    if (!this.toolbarItems) {
      return;
    }
    this.toolbarItems = this.computeActive(this.toolbarItems);
    this.undoItems = this.computeActive(this.undoItems);
    let currentBlock = this.blockItems.find(item => !item.command(this.editorView.state, null, this.editorView))
    if(currentBlock) {
      this.blockselect?.quietChange(currentBlock.commandName);
    } else {
      this.blockselect?.quietChange('-');
    }
  }

  computeActive(items) {
    return items.map(item => {
      item.checkActive(this.editorView);
      return item;
    });
  }

  blockElementChanged(e) {
    e.stopPropagation();
    let commandName = e.detail.value;
    let commandElement = this.blockItems.find(item => item.commandName == commandName);
    commandElement.command(this.editorView.state, this.editorView.dispatch);
    this.editorView.focus();
  }
}
if (!customElements.get('dile-editor-toolbar')) {
  customElements.define('dile-editor-toolbar', DileEditorToolbar);
}

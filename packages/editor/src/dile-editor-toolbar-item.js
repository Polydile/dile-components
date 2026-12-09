import { LitElement, html, css, nothing } from 'lit';
import '@dile/ui/components/icon/icon.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { formatShortcut } from './prosemirror/toolbar-item.js';

/**
 * Button of the `dile-editor` toolbar: a `<button>` with the translated name of the command
 * (`aria-label`), a tooltip with its shortcut, `aria-pressed` for toggle commands and
 * `aria-disabled` when the command does not apply (it stays focusable, as the toolbar pattern recommends).
 * On click it dispatches `dile-toolbar-command` (`detail.item`), or, for items with a `dialog`,
 * opens the dialog of their `dialogTemplate` or, without one, dispatches `dile-toolbar-open-dialog`
 * (`detail`: `{ item, dialog }`) so the toolbar opens its shared dialog.
 * @internal
 */
export class DileEditorToolbarItem extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: flex;
        align-items: center;
        --dile-menu-overlay-padding: 0.5rem;
        --dile-button-padding-y: 0.15rem;
        --dile-button-font-size: 0.8rem;
        --dile-button-border-width: 2px;
      }
      button {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1px;
        margin: 0;
        border: none;
        border-radius: 3px;
        background: transparent;
        color: inherit;
        cursor: pointer;
        --dile-icon-color: var(--dile-editor-toolbar-color, var(--dile-on-background-color, currentColor));
      }
      button[aria-disabled="true"] {
        cursor: default;
        --dile-icon-color: var(--dile-editor-toolbar-disabled-color, color-mix(in srgb, currentColor 40%, transparent));
      }
      button[aria-pressed="true"] {
        background-color: var(--dile-editor-toolbar-pressed-background-color, color-mix(in srgb, currentColor 15%, transparent));
      }
      button:focus-visible {
        outline: 2px solid var(--dile-editor-focus-color, var(--dile-link-color, #6af));
        outline-offset: 1px;
      }
    `
  ];

  static get properties() {
    return {
      /** Whether the command can be applied (otherwise the button is `aria-disabled`). */
      enabled: { type: Boolean },
      /** Pressed state of toggle commands. `undefined` for plain buttons (no `aria-pressed`). */
      pressed: { type: Boolean },
      /** Tab index of the button, managed by the toolbar (roving tabindex): `0` or `-1`. */
      rovingTabIndex: { type: Number },
      /** Current `label` of the item, that can change with the selection (like the link item: insert / edit). */
      itemLabel: { type: String },
      item: { type: Object },
      editorView: { type: Object },
    };
  }

  constructor() {
    super();
    this.enabled = false;
    this.pressed = undefined;
    this.rovingTabIndex = -1;
  }

  /** Accessible name of the item: its translated `label` or `commandName`. */
  get label() {
    const key = this.itemLabel || this.item?.label || this.item?.commandName || '';
    return this.translations?.[key] || key;
  }

  get button() {
    return this.shadowRoot?.querySelector('button');
  }

  render() {
    const shortcut = formatShortcut(this.item.shortcut);
    return html`
      <button
        type="button"
        tabindex="${this.rovingTabIndex}"
        aria-label="${this.label}"
        title="${shortcut ? `${this.label} (${shortcut})` : this.label}"
        aria-pressed=${this.pressed === undefined || this.pressed === null ? nothing : (this.pressed ? 'true' : 'false')}
        aria-disabled="${this.enabled ? 'false' : 'true'}"
        aria-haspopup=${this.item.dialog ? 'dialog' : nothing}
        @mousedown=${this.keepEditorFocus}
        @click=${this.doCommand}
      ><dile-icon .icon=${this.item.icon}></dile-icon></button>
      ${this.item.dialogTemplate ? this.item.dialogTemplate(this.resolvedLanguage) : ''}
    `;
  }

  /** Moves the focus to the button. */
  focus(options) {
    this.button?.focus(options);
  }

  /**
   * A mouse click does not take the focus (and the selection) from the editor.
   * @private
   */
  keepEditorFocus(e) {
    e.preventDefault();
  }

  doCommand() {
    if(this.enabled) {
      if(this.item.dialog) {
        const ownDialog = this.item.dialogTemplate && this.shadowRoot.getElementById(this.item.dialog);
        if (ownDialog) {
          ownDialog.open(this.editorView);
        } else {
          this.dispatchEvent(new CustomEvent('dile-toolbar-open-dialog', {
            detail: {
              item: this.item,
              dialog: this.item.dialog,
            }
          }));
        }
      } else {
        this.dispatchEvent(new CustomEvent('dile-toolbar-command', {
          detail: {
            item: this.item
          }
        }));
      }
    }
  }
}
if (!customElements.get('dile-editor-toolbar-item')) {
  customElements.define('dile-editor-toolbar-item', DileEditorToolbarItem);
}

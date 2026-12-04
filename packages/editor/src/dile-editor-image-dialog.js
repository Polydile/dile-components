import { LitElement, html, css } from 'lit';
import { NodeSelection } from "prosemirror-state"
import { schema } from "prosemirror-markdown";
import '@dile/ui/components/menu-overlay/menu-overlay.js';
import '@dile/ui/components/button/button.js';
import { DileI18nMixin } from './DileI18nMixin.js';

/**
 * Dialog of the `dile-editor` toolbar to insert an image (URL and alt text). Use it in the
 * `dialogTemplate` of a custom `ToolbarImage` command (see the `additionalCommands` docs of `dile-editor`).
 *
 * @fires accept-image-dialog - When the user accepts the dialog. `detail`: `{ src, alt }`: the image URL and its alternative text. Bubbles and is composed.
 */
export class DileEditorImageDialog extends DileI18nMixin(LitElement) {
  static styles = [
    css`
      :host {
        display: block;
      }
      #trigger {
        display: none;
      }
      .grid {
        display: grid;
        grid-template-columns: auto 1fr;
        column-gap: 0.8rem;
        row-gap: 0.4rem;
        margin-bottom: 0.5rem;
      }
    `
  ];

  render() {
    return html`
      <dile-menu-overlay>
        <span id="trigger" slot="trigger">Click to open</span>
        <div slot="content">
          <section class="grid">
            <div>URL:</div>
            <div><input type="text" id="src"></div>
            <div>Alt:</div>
            <div><input type="text" id="alt"></div>
          </section>
          <dile-button @click=${this.accept}>${this.translations.accept}</dile-button> <dile-button @click=${this.close}>${this.translations.cancel}</dile-button> 
        </div>
      </dile-menu-overlay>
    `;
  }
  /**
   * The inner `dile-menu-overlay`.
   * @private
   */
  get menu() {
    return this.shadowRoot.querySelector('dile-menu-overlay');
  }
  /**
   * The URL input.
   * @private
   */
  get srcInput() {
    return this.shadowRoot.getElementById('src');
  }
  /**
   * The alt text input.
   * @private
   */
  get altInput() {
    return this.shadowRoot.getElementById('alt')
  }
  /**
   * Opens the dialog. When the editor selection is an image, the fields are filled with its `src` and `alt`.
   * @param {EditorView} view - The ProseMirror view of the editor.
   */
  open(view) {
    if (view.state.selection instanceof NodeSelection && view.state.selection.node.type == schema.nodes.image) {
      let attrs = view.state.selection.node.attrs
      this.srcInput.value = attrs.src;
      this.altInput.value = attrs.alt;
    }
    this.menu.open();
  }
  /** Closes the dialog. */
  close() {
    this.menu.close();
  }
  /** Closes the dialog, dispatches `accept-image-dialog` with the values and empties the fields. */
  accept() {
    this.close();
    this.dispatchEvent(new CustomEvent('accept-image-dialog', {
      bubbles: true,
      composed: true,
      detail: {
        src: this.srcInput.value,
        alt: this.altInput.value,
      }
    }));
    this.srcInput.value = '';
    this.altInput.value = '';
  }
}
if (!customElements.get('dile-editor-image-dialog')) {
  customElements.define('dile-editor-image-dialog', DileEditorImageDialog);
}

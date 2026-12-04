import { LitElement, css } from 'lit';
import {
  schema,
  defaultMarkdownParser,
  defaultMarkdownSerializer,
} from "prosemirror-markdown";
import { EditorState } from "prosemirror-state";
import { EditorView } from "prosemirror-view";
import { keymap } from "prosemirror-keymap";
import { baseKeymap } from "prosemirror-commands";
import { history } from "prosemirror-history";
import { buildKeymap } from "prosemirror-example-setup";
import './dile-editor-toolbar.js';
import { menuPlugin } from './prosemirror/menu-plugin.js';
import { DileI18nMixin } from './DileI18nMixin.js';

/**
 * Rich Markdown editor (ProseMirror view with its toolbar) used inside `dile-editor`.
 * Renders in light DOM. Dispatches `dile-editor-markdown-initialized` and `dile-editor-change` (`detail.content`) for its host.
 * @internal
 */
export class DileEditorMarkdown extends DileI18nMixin(LitElement) {
  
  static styles = [
    css`
      * {
        box-sizing: border-box;
      }
      :host {
        display: block;
      }
    `
  ];

  static get properties() {
    return {
      _menuConfig: { type: Object },
      additionalCommands: { type: Object },
      /** Sets aria-required on the editable surface */
      required: { type: Boolean },
    };
  }
  constructor() {
    super();
    this._menuConfig = {}
    this.required = false;
  }

  createRenderRoot() {
    return this;
  }

  firstUpdated() {
    const editorElement = this;
    const dispatchChange = this.dispatchChange.bind(this);
    const state = this.createState('');
    const view = new EditorView(editorElement, {
      state,
      attributes: () => this.editableAttributes,
      dispatchTransaction(transaction) {
        let newState = view.state.apply(transaction)
        view.updateState(newState);
        dispatchChange(newState);
      }
    })
    this.view = view;
    this.dispatchEvent(new CustomEvent('dile-editor-markdown-initialized'));
  }

  updated(changedProperties) {
    if (changedProperties.has('required') && this.view) {
      // ProseMirror applies editableAttributes on its next update; set it now as well
      this.view.dom.setAttribute('aria-required', this.editableAttributes['aria-required']);
    }
  }

  /** ARIA attributes of the contenteditable surface */
  get editableAttributes() {
    return {
      role: 'textbox',
      'aria-multiline': 'true',
      'aria-required': this.required ? 'true' : 'false',
    };
  }

  get editorMarkdown() {
    if(this.view) {
      return defaultMarkdownSerializer.serialize(this.view.state.doc);
    }
  }

  createState(content) {
    return EditorState.create({
      doc: defaultMarkdownParser.parse(content),
      plugins: [
        history(),
        keymap(buildKeymap(schema)),
        keymap(baseKeymap),
        menuPlugin(this._menuConfig, this.additionalCommands, this.language),
      ]
    })
  }

  updateEditorContent(content) {
    this.view.updateState(this.createState(content));
  }

  dispatchChange(newState) {
    this.dispatchEvent(new CustomEvent('dile-editor-change', {
      detail: {
        content: defaultMarkdownSerializer.serialize(newState.doc)
      }
    }));
  }

  get markdownCode() {
    return defaultMarkdownSerializer.serialize(this.view.state.doc);
  }

  focus() {
    this.view.focus();
  }
}
if (!customElements.get('dile-editor-markdown')) {
  customElements.define('dile-editor-markdown', DileEditorMarkdown);
}

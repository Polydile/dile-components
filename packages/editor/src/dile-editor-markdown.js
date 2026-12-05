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
import { menuPlugin, toolbarElement } from './prosemirror/menu-plugin.js';
import { placeholderPlugin } from './prosemirror/placeholder-plugin.js';
import { DileI18nMixin } from './DileI18nMixin.js';

const EXTERNAL_CONTENT = 'dile-editor-external-content';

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
      /** Id of the element that labels the editable surface (aria-labelledby) */
      labelledby: { type: String },
      /** Accessible name of the editable surface (aria-label), used when there is no `labelledby` */
      accessibleLabel: { type: String },
      /** Sets aria-invalid on the editable surface */
      invalid: { type: Boolean },
      /** Id of the element that describes the editable surface (aria-describedby) */
      describedby: { type: String },
      /** The content cannot be edited or focused (aria-disabled), and the toolbar is hidden */
      disabled: { type: Boolean },
      /** The content cannot be edited, but it can be focused and selected (aria-readonly), and the toolbar is hidden */
      readonly: { type: Boolean },
      /** Text shown while the document is empty (aria-placeholder) */
      placeholder: { type: String },
    };
  }
  constructor() {
    super();
    this._menuConfig = {}
    this.required = false;
    this.labelledby = '';
    this.accessibleLabel = '';
    this.invalid = false;
    this.describedby = '';
    this.disabled = false;
    this.readonly = false;
    this.placeholder = '';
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
      editable: () => this.editable,
      dispatchTransaction(transaction) {
        let newState = view.state.apply(transaction)
        view.updateState(newState);
        // Content loaded from the host is not a user change
        if (!transaction.getMeta(EXTERNAL_CONTENT)) {
          dispatchChange(newState);
        }
      }
    })
    this.view = view;
    this.updateToolbarVisibility();
    this.dispatchEvent(new CustomEvent('dile-editor-markdown-initialized'));
  }

  updated(changedProperties) {
    if (!this.view) {
      return;
    }
    if (['disabled', 'readonly', 'placeholder'].some(prop => changedProperties.has(prop))) {
      // Recomputes editable, the attributes and the placeholder decoration
      this.view.setProps({});
      this.updateToolbarVisibility();
    }
    if (['required', 'labelledby', 'accessibleLabel', 'invalid', 'describedby', 'disabled', 'readonly', 'placeholder'].some(prop => changedProperties.has(prop))) {
      // ProseMirror applies editableAttributes on its next update; set them now as well
      const attributes = this.editableAttributes;
      ['aria-required', 'aria-labelledby', 'aria-label', 'aria-invalid', 'aria-describedby', 'aria-readonly', 'aria-disabled', 'aria-placeholder', 'tabindex'].forEach(name => {
        if (attributes[name]) {
          this.view.dom.setAttribute(name, attributes[name]);
        } else {
          this.view.dom.removeAttribute(name);
        }
      });
    }
    const toolbar = this.toolbar;
    if (toolbar) {
      if (changedProperties.has('language')) {
        toolbar.language = this.language;
      }
      if (changedProperties.has('_menuConfig')) {
        toolbar.menuConfig = this._menuConfig;
      }
      if (changedProperties.has('additionalCommands')) {
        toolbar.additionalCommands = this.additionalCommands || {};
      }
    }
  }

  /** The toolbar created by the menu plugin */
  get toolbar() {
    return this.querySelector(toolbarElement);
  }

  /** Whether the content can be edited: not disabled nor readonly */
  get editable() {
    return !this.disabled && !this.readonly;
  }

  /**
   * The toolbar is only shown while the content can be edited.
   * @private
   */
  updateToolbarVisibility() {
    this.toolbar?.toggleAttribute('hidden', !this.editable);
  }

  /** ARIA attributes of the contenteditable surface */
  get editableAttributes() {
    const attributes = {
      part: 'content',
      role: 'textbox',
      'aria-multiline': 'true',
      'aria-required': this.required ? 'true' : 'false',
    };
    if (this.labelledby) {
      attributes['aria-labelledby'] = this.labelledby;
    } else if (this.accessibleLabel) {
      attributes['aria-label'] = this.accessibleLabel;
    }
    if (this.invalid) {
      attributes['aria-invalid'] = 'true';
    }
    if (this.describedby) {
      attributes['aria-describedby'] = this.describedby;
    }
    if (this.disabled) {
      attributes['aria-disabled'] = 'true';
    } else if (this.readonly) {
      attributes['aria-readonly'] = 'true';
      // Not contenteditable, but keyboard and screen reader users can still reach and read it
      attributes.tabindex = '0';
    }
    if (this.placeholder) {
      attributes['aria-placeholder'] = this.placeholder;
    }
    return attributes;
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
        placeholderPlugin(() => this.placeholder),
      ]
    })
  }

  /**
   * Replaces the document with the given Markdown. Only the range that differs is replaced, so the
   * selection and the undo history of the rest of the document are kept, and the plugins are not
   * rebuilt. It does not dispatch `dile-editor-change`: the host already knows the value.
   * @param {string} content - Markdown code.
   * @param {{ addToHistory?: boolean }} [options] - `addToHistory: true` lets the user undo the change
   *   (used for the edits made in the Markdown textarea). Values set from code are not undoable.
   */
  updateEditorContent(content, { addToHistory = false } = {}) {
    const doc = defaultMarkdownParser.parse(content ?? '');
    const state = this.view.state;
    const start = state.doc.content.findDiffStart(doc.content);
    if (start === null) {
      return;
    }
    let { a: endA, b: endB } = state.doc.content.findDiffEnd(doc.content);
    const overlap = start - Math.min(endA, endB);
    if (overlap > 0) {
      endA += overlap;
      endB += overlap;
    }
    const tr = state.tr.replace(start, endA, doc.slice(start, endB));
    tr.setMeta(EXTERNAL_CONTENT, true);
    if (!addToHistory) {
      tr.setMeta('addToHistory', false);
    }
    this.view.dispatch(tr);
  }

  dispatchChange(newState) {
    this.dispatchEvent(new CustomEvent('dile-editor-change', {
      detail: {
        content: defaultMarkdownSerializer.serialize(newState.doc)
      }
    }));
  }

  focus() {
    this.view.focus();
  }
}
if (!customElements.get('dile-editor-markdown')) {
  customElements.define('dile-editor-markdown', DileEditorMarkdown);
}

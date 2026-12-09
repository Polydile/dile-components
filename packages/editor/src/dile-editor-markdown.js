import { LitElement, html, css } from 'lit';
import {
  schema,
  defaultMarkdownParser,
  defaultMarkdownSerializer,
} from "prosemirror-markdown";
import { EditorState } from "prosemirror-state";
import { Slice } from "prosemirror-model";
import { EditorView } from "prosemirror-view";
import { keymap } from "prosemirror-keymap";
import { baseKeymap } from "prosemirror-commands";
import { history } from "prosemirror-history";
import { dropCursor } from "prosemirror-dropcursor";
import { gapCursor } from "prosemirror-gapcursor";
import './dile-editor-toolbar.js';
import { menuPlugin, toolbarElement } from './prosemirror/menu-plugin.js';
import { buildEditorKeymap } from './prosemirror/keymap.js';
import { placeholderPlugin } from './prosemirror/placeholder-plugin.js';
import { selectionHighlightPlugin } from './prosemirror/selection-highlight-plugin.js';
import { markdownInputRulesPlugin } from './prosemirror/input-rules.js';
import { buildListKeymap, blockquoteCommand } from './prosemirror/markdown-commands.js';
import { imageUploadPlugin } from './prosemirror/image-upload-plugin.js';
import { isSafeUrl } from './url-utils.js';
import { DileI18nMixin } from './DileI18nMixin.js';

const EXTERNAL_CONTENT = 'dile-editor-external-content';

/**
 * Rich Markdown editor (ProseMirror view with its toolbar) used inside `dile-editor`.
 * Renders in light DOM: its template is the toolbar, and the ProseMirror surface goes right after it.
 * The Markdown is only serialized when the document changes, and the last result is cached. Dispatches `dile-editor-markdown-initialized` and `dile-editor-change` (`detail.content`) for its host,
 * and the image upload events (`dile-editor-image-upload`, `dile-editor-image-upload-error`), that cross the
 * shadow root of the host.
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
      /** Parses pasted plain text as Markdown */
      pasteMarkdown: { type: Boolean },
      /** Uploads image files: `(file) => Promise<string | { src, alt? }>` */
      imageUploader: { attribute: false },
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
    this.pasteMarkdown = false;
    this.imageUploader = null;
  }

  createRenderRoot() {
    return this;
  }

  render() {
    return html`
      <dile-editor-toolbar
        part="toolbar"
        ?hidden=${!this.editable}
        .editorView=${this.view}
        .menuConfig=${this._menuConfig}
        .additionalCommands=${this.additionalCommands || {}}
        .language=${this.language}
      ></dile-editor-toolbar>
    `;
  }

  firstUpdated() {
    const state = this.createState('');
    // Mounted after the template, so the surface goes right after the toolbar
    const view = new EditorView(this, {
      state,
      attributes: () => this.editableAttributes,
      editable: () => this.editable,
      clipboardTextParser: (text, $context, plain) => this.parseClipboardText(text, $context, plain),
      dispatchTransaction: (transaction) => {
        const newState = view.state.apply(transaction);
        view.updateState(newState);
        // Selection changes do not change the Markdown, and content loaded from the host is not a user change
        if (transaction.docChanged && !transaction.getMeta(EXTERNAL_CONTENT)) {
          this.dispatchChange(newState);
        }
      }
    });
    this.view = view;
    // The template binds it from the next render on
    this.toolbar.editorView = view;
    this.dispatchEvent(new CustomEvent('dile-editor-markdown-initialized'));
  }

  updated(changedProperties) {
    if (!this.view) {
      return;
    }
    if (['disabled', 'readonly', 'placeholder'].some(prop => changedProperties.has(prop))) {
      // Recomputes editable, the attributes and the placeholder decoration
      this.view.setProps({});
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
    if (changedProperties.has('_menuConfig') && changedProperties.get('_menuConfig') !== undefined) {
      // The input rules and the keyboard shortcuts follow the enabled toolbar options
      this.reconfigureInputRules();
    }
  }

  /** The toolbar, rendered right before the editable surface */
  get toolbar() {
    return this.querySelector(`:scope > ${toolbarElement}`);
  }

  /** Whether the content can be edited: not disabled nor readonly */
  get editable() {
    return !this.disabled && !this.readonly;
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

  /** Markdown code of the current document. Cached: only serialized again when the document changes. */
  get editorMarkdown() {
    if (this.view) {
      return this.serialize(this.view.state.doc);
    }
  }

  /**
   * Serializes a document to Markdown, reusing the last result while the document is the same
   * (ProseMirror documents are immutable).
   * @private
   */
  serialize(doc) {
    if (this._serialized?.doc !== doc) {
      this._serialized = { doc, markdown: defaultMarkdownSerializer.serialize(doc) };
    }
    return this._serialized.markdown;
  }

  createState(content) {
    this._inputRules = markdownInputRulesPlugin(this._menuConfig);
    this._listKeys = keymap(buildListKeymap(this._menuConfig));
    this._schemaKeys = keymap(buildEditorKeymap(schema, this._menuConfig));
    return EditorState.create({
      doc: defaultMarkdownParser.parse(content),
      plugins: [
        this._inputRules,
        history(),
        this._listKeys,
        keymap(this.editorKeymap),
        this._schemaKeys,
        keymap(baseKeymap),
        dropCursor({ color: false, class: 'dile-editor-dropcursor' }),
        gapCursor(),
        menuPlugin(() => this.toolbar?.reviewActiveElements()),
        placeholderPlugin(() => this.placeholder),
        selectionHighlightPlugin(),
        imageUploadPlugin({
          uploadImage: (file) => this.uploadImage(file),
          enabled: () => !!this.imageUploader && this.editable,
          uploadingText: () => this.translations?.uploading || 'Uploading...',
        }),
      ]
    })
  }

  /**
   * Key bindings of the editor that run before the default ones: `Mod-k` opens the link dialog and
   * `Ctrl->` toggles the blockquote (the default binding only wraps). Both only for enabled toolbar items.
   * @private
   */
  get editorKeymap() {
    return {
      'Mod-k': () => this.openLinkDialog(),
      // With the blockquote disabled the key is handled (returns true), so the default `Ctrl->` binding does not wrap
      'Ctrl->': (state, dispatch) => this._menuConfig?.blockquote === false || blockquoteCommand(state, dispatch),
    };
  }

  /**
   * Opens the link dialog of the toolbar, as its button does: inserts, applies or edits a link.
   * @returns {boolean} `true` when the dialog was opened (the link item is enabled and the editor is editable).
   */
  openLinkDialog() {
    if (!this.view || !this.editable) {
      return false;
    }
    const linkItem = this.toolbar?.getItemElement('link');
    if (!linkItem) {
      return false;
    }
    // The item state is computed on every view update: refresh it for the current selection
    linkItem.item.checkActive(this.view);
    if (!linkItem.item.enabled) {
      return false;
    }
    linkItem.enabled = true;
    linkItem.doCommand();
    return true;
  }

  /**
   * Replaces the plugins that depend on the toolbar config (input rules and keyboard shortcuts) with
   * ones built from the current config.
   * @private
   */
  reconfigureInputRules() {
    const replacements = new Map([
      [this._inputRules, markdownInputRulesPlugin(this._menuConfig)],
      [this._listKeys, keymap(buildListKeymap(this._menuConfig))],
      [this._schemaKeys, keymap(buildEditorKeymap(schema, this._menuConfig))],
    ]);
    const plugins = this.view.state.plugins.map(plugin => replacements.get(plugin) || plugin);
    [this._inputRules, this._listKeys, this._schemaKeys] = [...replacements.values()];
    this.view.updateState(this.view.state.reconfigure({ plugins }));
  }

  /**
   * Parses pasted plain text as Markdown when `pasteMarkdown` is set. Inside code the text is
   * always pasted as it is.
   * @private
   */
  parseClipboardText(text, $context) {
    if (!this.pasteMarkdown || $context.parent.type.spec.code) {
      return null;
    }
    const doc = defaultMarkdownParser.parse(text);
    return Slice.maxOpen(doc.content);
  }

  /**
   * Uploads an image file with `imageUploader`. Dispatches the cancelable `dile-editor-image-upload`
   * event first, and `dile-editor-image-upload-error` when the upload fails or returns an unsafe URL.
   * @param {File} file
   * @returns {Promise<{ src: string, alt: string } | null>} The image, or `null` when there is no
   *   uploader, the event was cancelled or the upload failed.
   */
  async uploadImage(file) {
    const uploader = this.imageUploader;
    if (typeof uploader != 'function') {
      return null;
    }
    const allowed = this.dispatchEvent(new CustomEvent('dile-editor-image-upload', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { file },
    }));
    if (!allowed) {
      return null;
    }
    try {
      const result = await uploader(file);
      const image = typeof result == 'string' ? { src: result } : (result || {});
      const src = (image.src || '').trim();
      if (!src || !isSafeUrl(src, { image: true })) {
        throw new Error(`The image uploader returned an invalid URL: ${src}`);
      }
      return { src, alt: image.alt || '' };
    } catch (error) {
      this.dispatchEvent(new CustomEvent('dile-editor-image-upload-error', {
        bubbles: true,
        composed: true,
        detail: { file, error },
      }));
      return null;
    }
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
        content: this.serialize(newState.doc)
      }
    }));
  }

  focus() {
    this.view?.focus();
  }
}
if (!customElements.get('dile-editor-markdown')) {
  customElements.define('dile-editor-markdown', DileEditorMarkdown);
}

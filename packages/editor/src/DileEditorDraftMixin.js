import { html, css } from 'lit';
import { draftIcon } from '@dile/icons';
import {
  readDraft,
  writeDraft,
  removeDraft,
  generateDraftKey,
  isBlankDraft,
  sameDraftContent,
  formatDraftAge,
} from './draft-storage.js';

const SAVE_DELAY = 500;

export const draftPromptStyles = css`
  .draft-prompt {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-right: auto;
    padding: 0.3rem 0.6rem;
    font-size: var(--dile-editor-draft-prompt-font-size, 0.8em);
    color: var(--dile-editor-draft-prompt-color, #a14f00);
  }
  .draft-prompt-status {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }
  .draft-prompt-actions {
    display: inline-flex;
    gap: 0.4rem;
    white-space: nowrap;
  }
  .draft-prompt svg {
    display: block;
    flex-shrink: 0;
    width: 16px;
    height: 16px;
    fill: currentColor;
  }
  .draft-prompt button {
    --button-color: var(--dile-editor-draft-prompt-button-color, var(--dile-editor-draft-prompt-color, #a14f00));
    font: inherit;
    font-size: 0.9em;
    font-weight: bold;
    text-transform: uppercase;
    line-height: inherit;
    color: var(--button-color);
    background-color: var(--dile-editor-draft-prompt-button-background-color, #ffffff);
    border: 1px solid var(--button-color);
    border-radius: 4px;
    padding: 1px 8px;
    cursor: pointer;
  }
  .draft-prompt button.recover {
    color: var(--dile-editor-draft-prompt-recover-text-color, #ffffff);
    background-color: var(--button-color);
  }
  .draft-prompt button:hover {
    filter: brightness(0.92);
  }
  .draft-prompt button:focus-visible {
    outline: 2px solid var(--button-color);
    outline-offset: 2px;
  }
`;

/**
 * Keeps a draft of the editor content in localStorage and offers to recover it
 * when the user comes back to the page. Opt-in through `draftKey` or `draft`.
 *
 * The host calls `findDraft()` once the editor is initialized and `scheduleDraftSave()`
 * on user input.
 */
export const DileEditorDraftMixin = (superclass) => class extends superclass {

  static get properties() {
    return {
      /** Enables draft autosave: identifier of the draft in localStorage */
      draftKey: { type: String, attribute: 'draft-key' },

      /** Enables draft autosave with a key generated from the page path and the editor name or id */
      draft: { type: Boolean },

      /** Minutes a draft is kept. 0 means no expiry */
      draftMaxAge: { type: Number, attribute: 'draft-max-age' },

      /** Do not render the built-in recovery prompt */
      hideDraftPrompt: { type: Boolean, attribute: 'hide-draft-prompt' },

      /** Draft found on initialization, waiting for the user decision */
      _draftOffer: { state: true },
    };
  }

  constructor() {
    super();
    this.draftKey = '';
    this.draft = false;
    this.draftMaxAge = 1440;
    this.hideDraftPrompt = false;
    this._draftOffer = null;
    this._pendingDraftSave = null;
    this._draftTyped = false;
    this._onDraftPageHide = () => this.flushDraftSave();
    this._onDraftVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        this.flushDraftSave();
      }
    };
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('pagehide', this._onDraftPageHide);
    document.addEventListener('visibilitychange', this._onDraftVisibilityChange);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.flushDraftSave();
    window.removeEventListener('pagehide', this._onDraftPageHide);
    document.removeEventListener('visibilitychange', this._onDraftVisibilityChange);
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    if (changedProperties.has('value')) {
      this.checkDraftOfferAgainstValue();
    }
  }

  /** Storage key of this editor, or null when drafts are not enabled */
  get resolvedDraftKey() {
    if (this.draftKey) {
      return this.draftKey;
    }
    if (!this.draft) {
      return null;
    }
    const fieldName = this.name || this.id;
    if (!fieldName) {
      if (!this._draftKeyWarned) {
        this._draftKeyWarned = true;
        console.warn('dile-editor: the "draft" attribute needs a "name" or "id" to generate the draft key. Draft autosave is disabled.');
      }
      return null;
    }
    return generateDraftKey(window.location.pathname, fieldName);
  }

  get _draftMaxAgeMs() {
    return this.draftMaxAge > 0 ? this.draftMaxAge * 60 * 1000 : 0;
  }

  /** Looks for a stored draft and offers it to the user */
  findDraft() {
    this._draftOffer = null;
    this._draftTyped = false;
    const key = this.resolvedDraftKey;
    if (!key) {
      return;
    }
    const draft = readDraft(key, this._draftMaxAgeMs);
    if (!draft || sameDraftContent(draft.value, this.value)) {
      return;
    }
    this._draftOffer = draft;
    this._dispatchDraftEvent('dile-editor-draft-found', { value: draft.value, savedAt: draft.savedAt });
  }

  /** Called on user input: stores the current value after a short delay */
  scheduleDraftSave() {
    const key = this.resolvedDraftKey;
    if (!key) {
      return;
    }
    this._draftTyped = true;
    this._pendingDraftSave = { key, value: this.value };
    clearTimeout(this._draftSaveTimer);
    this._draftSaveTimer = setTimeout(() => this.flushDraftSave(), SAVE_DELAY);
  }

  /** Writes the pending save right away */
  flushDraftSave() {
    clearTimeout(this._draftSaveTimer);
    const pending = this._pendingDraftSave;
    if (!pending) {
      return;
    }
    this._pendingDraftSave = null;
    if (isBlankDraft(pending.value)) {
      // While an offer is pending, an empty field does not delete what is stored
      if (!this._draftOffer) {
        removeDraft(pending.key);
      }
    } else {
      writeDraft(pending.key, pending.value);
    }
  }

  _cancelDraftSave() {
    clearTimeout(this._draftSaveTimer);
    this._pendingDraftSave = null;
  }

  /** When the value set from outside equals the offered draft, there is nothing to recover */
  checkDraftOfferAgainstValue() {
    if (this._draftOffer && sameDraftContent(this._draftOffer.value, this.value)) {
      this._draftOffer = null;
    }
  }

  /** True while there is a draft waiting for the user decision */
  hasDraft() {
    return !!this._draftOffer;
  }

  /** Loads the offered draft into the editor */
  restoreDraft() {
    const offer = this._draftOffer;
    if (!offer) {
      return false;
    }
    this._draftOffer = null;
    this._cancelDraftSave();
    this.value = offer.value;
    const key = this.resolvedDraftKey;
    if (key) {
      writeDraft(key, offer.value);
    }
    this._dispatchDraftEvent('dile-editor-draft-restored', { value: offer.value, savedAt: offer.savedAt });
    return true;
  }

  /** Rejects the offered draft */
  discardDraft() {
    if (!this._draftOffer) {
      return false;
    }
    this._draftOffer = null;
    const key = this.resolvedDraftKey;
    // If the user already typed in this visit, the stored draft is the new content
    if (key && !this._draftTyped) {
      removeDraft(key);
    }
    this._dispatchDraftEvent('dile-editor-draft-discarded', {});
    return true;
  }

  /** Deletes the stored draft and the pending offer. Call it after sending the content */
  clearDraft() {
    this._cancelDraftSave();
    this._draftOffer = null;
    this._draftTyped = false;
    const key = this.resolvedDraftKey;
    if (key) {
      removeDraft(key);
    }
  }

  /** Empties the editor. Deletes the draft too, except while a recovery offer is pending */
  clear() {
    this.value = '';
    if (!this._draftOffer) {
      this.clearDraft();
    }
  }

  _dispatchDraftEvent(eventName, detail) {
    this.dispatchEvent(new CustomEvent(eventName, {
      bubbles: true,
      composed: true,
      detail: {
        name: this.name,
        draftKey: this.resolvedDraftKey,
        ...detail,
      }
    }));
  }

  get draftPromptTemplate() {
    if (this.hideDraftPrompt || !this.resolvedDraftKey) {
      return '';
    }
    const offer = this._draftOffer;
    return html`
      <div class="draft-prompt">
        <span class="draft-prompt-status" role="status">${offer
          ? html`${draftIcon} ${this.translations.draft_found} · ${formatDraftAge(offer.savedAt, this.language)}`
          : ''
        }</span>
        ${offer
          ? html`
            <span class="draft-prompt-actions">
              <button type="button" class="recover" @click=${this.restoreDraft}>${this.translations.draft_recover}</button>
              <button type="button" @click=${this.discardDraft}>${this.translations.draft_discard}</button>
            </span>
          `
          : ''
        }
      </div>
    `;
  }
};

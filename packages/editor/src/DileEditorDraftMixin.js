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
    --_dile-editor-draft-button-color: var(--dile-editor-draft-prompt-button-color, var(--dile-editor-draft-prompt-color, #a14f00));
    font: inherit;
    font-size: 0.9em;
    font-weight: bold;
    text-transform: uppercase;
    line-height: inherit;
    color: var(--_dile-editor-draft-button-color);
    background-color: var(--dile-editor-draft-prompt-button-background-color, var(--dile-background-color, #ffffff));
    border: 1px solid var(--_dile-editor-draft-button-color);
    border-radius: 4px;
    padding: 1px 8px;
    cursor: pointer;
  }
  .draft-prompt button.recover {
    color: var(--dile-editor-draft-prompt-recover-text-color, #ffffff);
    background-color: var(--_dile-editor-draft-button-color);
  }
  .draft-prompt button:hover {
    filter: brightness(0.92);
  }
  .draft-prompt button:focus-visible {
    outline: 2px solid var(--_dile-editor-draft-button-color);
    outline-offset: 2px;
  }
`;

/**
 * Keeps a draft of the editor content in localStorage and offers to recover it
 * when the user comes back to the page. Opt-in through `draftKey` or `draft`.
 *
 * The host calls `findDraft()` once the editor is initialized and `scheduleDraftSave()`
 * on user input. Only user input is saved; values set from code never overwrite the draft.
 *
 * @fires dile-editor-draft-found - When a stored draft different from the current value is found on initialization. `detail`: `{ name, draftKey, value, savedAt }`: the field `name`, the storage key, the draft Markdown `value` and `savedAt`, a timestamp in milliseconds. Bubbles and is composed.
 * @fires dile-editor-draft-restored - When the offered draft is loaded into the editor (`restoreDraft()` or the Recover button). `detail`: `{ name, draftKey, value, savedAt }`, same as `dile-editor-draft-found`. Bubbles and is composed.
 * @fires dile-editor-draft-discarded - When the offered draft is rejected (`discardDraft()` or the Discard button). `detail`: `{ name, draftKey }`. Bubbles and is composed.
 * @cssprop [--dile-editor-draft-prompt-color=#a14f00] - Text color of the draft recovery prompt.
 * @cssprop --dile-editor-draft-prompt-button-color - Border of the Recover / Discard buttons, Discard text and Recover background. Defaults to `--dile-editor-draft-prompt-color`, then `#a14f00`.
 * @cssprop --dile-editor-draft-prompt-button-background-color - Background of the Discard button. Defaults to `--dile-background-color`, then `#ffffff`.
 * @cssprop [--dile-editor-draft-prompt-recover-text-color=#ffffff] - Text color of the Recover button.
 * @cssprop [--dile-editor-draft-prompt-font-size=0.8em] - Font size of the draft recovery prompt.
 */
export const DileEditorDraftMixin = (superclass) => class extends superclass {

  static get properties() {
    return {
      /** Enables draft autosave: identifier of the draft in `localStorage`. Wins over `draft`. Attribute `draft-key`. */
      draftKey: { type: String, attribute: 'draft-key' },

      /** Enables draft autosave with a key generated from the page path and the editor `name` (or `id`). */
      draft: { type: Boolean },

      /** Minutes a draft is kept; older drafts are discarded. `0` means no expiry. Attribute `draft-max-age`. */
      draftMaxAge: { type: Number, attribute: 'draft-max-age' },

      /** Does not render the built-in recovery prompt, to build your own UI with `dile-editor-draft-found`. Attribute `hide-draft-prompt`. */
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

  /** Storage key of this editor, or `null` when drafts are not enabled. Read only. */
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

  /** Looks for a stored draft and offers it to the user. Dispatches `dile-editor-draft-found` when there is one. */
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

  /** Called on user input: stores the current value after a short delay. */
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

  /** Writes the pending save right away. */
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

  /**
   * When the value set from outside equals the offered draft, there is nothing to recover.
   * @private
   */
  checkDraftOfferAgainstValue() {
    if (this._draftOffer && sameDraftContent(this._draftOffer.value, this.value)) {
      this._draftOffer = null;
    }
  }

  /**
   * Whether there is a draft waiting for the user decision.
   * @returns {boolean}
   */
  hasDraft() {
    return !!this._draftOffer;
  }

  /**
   * Loads the offered draft into the editor and dispatches `dile-editor-draft-restored`.
   * @returns {boolean} `true` if a draft was restored.
   */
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

  /**
   * Rejects the offered draft, deletes it (unless the user already typed in this visit) and dispatches `dile-editor-draft-discarded`.
   * @returns {boolean} `true` if there was an offer.
   */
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

  /** Deletes the stored draft and the pending offer. Call it after the content is sent. */
  clearDraft() {
    this._cancelDraftSave();
    this._draftOffer = null;
    this._draftTyped = false;
    const key = this.resolvedDraftKey;
    if (key) {
      removeDraft(key);
    }
  }

  /** Empties the editor. Deletes the draft too, except while a recovery offer is pending. `DileForm` calls it from `clearData()` and from `setData()` for `null` values. */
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

  /**
   * Template of the built-in draft recovery prompt, rendered by the host in its views bar.
   * @protected
   */
  get draftPromptTemplate() {
    if (this.hideDraftPrompt || !this.resolvedDraftKey) {
      return '';
    }
    const offer = this._draftOffer;
    return html`
      <div class="draft-prompt">
        <span class="draft-prompt-status" role="status">${offer
          ? html`${draftIcon} ${this.translations.draft_found} · ${formatDraftAge(offer.savedAt, this.resolvedLanguage)}`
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

import { html, css, nothing } from 'lit';
import '@dile/iconlib/material-icons/add.js';
import '../../chip/chip.js';
import '../../icon/icon.js';
import { normalize } from '../../input-suggestions/src/normalize.js';
import { dileText } from '../../../lib/language/texts.js';

/**
 * Turns a suggestions field (DileInputSuggestions, or DileAjaxInputSuggestions from
 * `@dile/crud`) into a tags editor: the assigned tags are shown with `dile-chip` above the
 * field, and the typed text adds a new one, choosing a suggestion or typing it by hand.
 *
 * It is a **controlled** component: it never changes `tags` itself. It emits events to add or
 * remove, and the consumer updates `tags` (e.g. after saving it on the server).
 *
 * ## Adding
 * - Choosing a suggestion (click, or arrows + Enter) emits `dile-input-tags-add` with the object.
 * - Enter with no highlighted suggestion, or the "+" button, emits `dile-input-tags-add` with the
 *   typed text and `item: null`.
 * - Nothing is emitted if the text is empty or an equal tag already exists (ignoring case and
 *   accents). After emitting, the field is cleared.
 *
 * ## Removing
 * - The button of each `dile-chip` (click, or Enter/Space/Delete/Backspace while focused) emits
 *   `dile-input-tags-remove`. Its accessible name is `removeLabel` + the tag text
 *   ("Remove Madrid"). Focus then goes back to the field.
 * - Backspace with an empty field emits `dile-input-tags-remove` with the last tag.
 *
 * Every property of the suggestions field still applies; `minLength` defaults to `1`. It
 * does not emit `dile-input-suggestions-selected`: choosing a suggestion adds a tag. Tags
 * are `dile-chip` elements styled with the `--dile-chip-*` custom properties.
 *
 * @fires dile-input-tags-add - When the user asks to add a tag (choosing a suggestion, Enter with no highlighted suggestion, or the "+" button). `detail`: `{ name, text, item }`: the `name` of the field, the `text` of the tag and the chosen suggestion `item` (`null` when typed by hand). Not emitted for empty text or an existing tag. Bubbles and is composed.
 * @fires dile-input-tags-remove - When the user asks to remove a tag (chip remove button, or Backspace with an empty field for the last tag). `detail`: `{ name, item }`: the `name` of the field and the tag object to remove. Bubbles and is composed.
 * @csspart tag - Each tag chip (`dile-chip`).
 * @cssprop [--dile-input-tags-gap=0.4rem] - Space between tags.
 * @cssprop [--dile-input-tags-margin-bottom=0.5rem] - Space between the tags and the field.
 * @cssprop --dile-input-tags-add-color - Color of the "+" icon. Defaults to `--dile-input-color`, then `#303030`.
 * @cssprop [--dile-input-tags-add-size=20px] - Size of the "+" icon.
 * @cssprop [--dile-input-tags-colored-text-color=#1f2937] - Text and icon color of the tags that have their own color (`colorProperty`).
 */
export const DileInputTagsMixin = (superclass) =>
  class extends superclass {
    static get styles() {
      return [
        super.styles,
        css`
          .tags {
            display: flex;
            flex-wrap: wrap;
            gap: var(--dile-input-tags-gap, 0.4rem);
            margin: 0 0 var(--dile-input-tags-margin-bottom, 0.5rem);
            padding: 0;
            list-style: none;
          }
          .add-button {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            padding: 0;
            border: none;
            background: none;
            cursor: pointer;
            --dile-icon-color: var(--dile-input-tags-add-color, var(--dile-input-color, #303030));
            --dile-icon-size: var(--dile-input-tags-add-size, 20px);
          }
          .add-button:disabled {
            cursor: default;
            opacity: 0.4;
          }
        `,
      ];
    }

    static get properties() {
      return {
        /**
         * Assigned tags, an array of objects. Their text comes from `getOptionText` or
         * `displayProperty`, like the suggestions. The component never changes it: update it
         * when handling `dile-input-tags-add` / `dile-input-tags-remove`.
         */
        tags: { type: Array },
        /**
         * Name of the property of each tag holding its color (e.g. `"color"`). When a tag has it,
         * its chip uses it as background, with dark text and icon. Empty: every tag uses the
         * `--dile-chip-*` colors.
         */
        colorProperty: { type: String },
        /** Text of each chip remove button, before the tag text (accessible name "Remove Madrid"). Default: "Remove", translated to the language of the element (see `DILE_TEXTS`). */
        removeLabel: { type: String },
        /** Accessible name (and title) of the "+" button. Default: "Add tag", translated to the language of the element (see `DILE_TEXTS`). */
        addLabel: { type: String },
        /** Accessible name of the tags list. Default: "Assigned tags", translated to the language of the element (see `DILE_TEXTS`). */
        tagsLabel: { type: String },
        /** Function `(text) => string` with the text announced to screen readers when a tag is added to `tags`. */
        addedAnnouncement: { type: Object },
        /** Function `(text) => string` with the text announced to screen readers when a tag is removed from `tags`. */
        removedAnnouncement: { type: Object },
      };
    }

    constructor() {
      super();
      this.tags = [];
      /** Minimum number of characters to request suggestions. Defaults to `1` in the tags editor. */
      this.minLength = 1;
      this.colorProperty = '';
      this.addedAnnouncement = (text) => `Tag added: ${text}`;
      this.removedAnnouncement = (text) => `Tag removed: ${text}`;
    }

    willUpdate(changedProperties) {
      super.willUpdate?.(changedProperties);
      if (changedProperties.has('tags')) {
        const previous = changedProperties.get('tags');
        if (Array.isArray(previous)) {
          this.announceTagChanges(previous, this.tags ?? []);
        }
      }
    }

    /**
     * Announces the tags added and removed between two values of `tags`.
     * @private
     */
    announceTagChanges(previous, current) {
      const previousTexts = previous.map((tag) => this.optionText(tag));
      const currentTexts = current.map((tag) => this.optionText(tag));
      const added = currentTexts.filter((text) => !previousTexts.includes(text));
      const removed = previousTexts.filter((text) => !currentTexts.includes(text));
      const messages = [
        ...added.map((text) => this.addedAnnouncement(text)),
        ...removed.map((text) => this.removedAnnouncement(text)),
      ];
      if (messages.length > 0) {
        this._liveAnnouncement = messages.join('. ');
      }
    }

    /**
     * Renders the list of tag chips above the field.
     * @protected
     */
    renderBeforeField() {
      const tags = this.tags ?? [];
      if (tags.length === 0) {
        return nothing;
      }
      return html`
        <ul class="tags" aria-label="${(this.tagsLabel ?? dileText(this, 'inputTags.tags'))}" @dile-chip-icon-click=${this.onChipIconClick}>
          ${tags.map(
            (tag, index) =>
              html`<li>
                <dile-chip
                  name="${index}"
                  part="tag"
                  icon-label="${(this.removeLabel ?? dileText(this, 'inputTags.remove'))}"
                  style="${this.tagChipStyle(tag)}"
                  >${this.optionText(tag)}</dile-chip
                >
              </li>`,
          )}
        </ul>
      `;
    }

    /**
     * Inline `style` of a tag chip: its color, when `colorProperty` points to one. Override it for other coloring rules.
     * @protected
     * @param {Object} tag - The tag object.
     * @returns {string} Inline style for the chip.
     */
    tagChipStyle(tag) {
      const color = this.colorProperty ? tag?.[this.colorProperty] : null;
      if (!color) {
        return '';
      }
      const text = 'var(--dile-input-tags-colored-text-color, #1f2937)';
      return `--dile-chip-background-color: ${color}; --dile-chip-text-color: ${text}; --dile-chip-icon-color: ${text};`;
    }

    /**
     * Renders the "+" button inside the field.
     * @protected
     */
    renderFieldEnd() {
      return html`
        <button
          type="button"
          class="add-button"
          aria-label="${(this.addLabel ?? dileText(this, 'inputTags.add'))}"
          title="${(this.addLabel ?? dileText(this, 'inputTags.add'))}"
          ?disabled=${this.disabled || !this.typedText}
          @click=${this.onAddClick}
        >
          <dile-icon icon="material.add" aria-hidden="true"></dile-icon>
        </button>
      `;
    }

    /** The text of the field, trimmed. Read only. */
    get typedText() {
      return String(this.value ?? '').trim();
    }

    /**
     * Leaves the already assigned tags out of the suggestions.
     * @protected
     */
    filterResults(data) {
      return super.filterResults(data).filter((item) => !this.hasTag(this.optionText(item)));
    }

    /**
     * Whether a tag with this text is already assigned, ignoring case and accents.
     * @param {string} text - Text of the tag.
     * @returns {boolean}
     */
    hasTag(text) {
      const needle = normalize(text);
      return (this.tags ?? []).some((tag) => normalize(this.optionText(tag)) === needle);
    }

    /**
     * Enter with no highlighted suggestion adds the typed text as a tag.
     * @protected
     */
    onEnterWithoutSuggestion(e) {
      e.preventDefault();
      this.addTyped();
    }

    /**
     * Handles the click of the "+" button.
     * @private
     */
    onAddClick() {
      this.addTyped();
      this.focus();
    }

    /**
     * Backspace with an empty field removes the last tag; other keys behave as in the suggestions field.
     * @protected
     */
    onKeydown(e) {
      if (e.key === 'Backspace' && this.value === '' && (this.tags ?? []).length > 0) {
        e.preventDefault();
        this.requestRemove(this.tags[this.tags.length - 1]);
        return;
      }
      super.onKeydown(e);
    }

    /** Asks to add the text typed by hand (emits `dile-input-tags-add` unless it is empty or already assigned). */
    addTyped() {
      const text = this.typedText;
      if (this.disabled || !text) return;
      if (this.hasTag(text)) {
        this.resetField();
        return;
      }
      this.emitAdd(text, null);
    }

    /**
     * Replaces dile-input-suggestions behavior: adds the tag instead of copying the text.
     * @protected
     */
    selectItem(item) {
      const text = this.optionText(item);
      if (this.hasTag(text)) {
        this.resetField();
        return;
      }
      this.emitAdd(text, item);
    }

    /**
     * Clears the field and emits `dile-input-tags-add`.
     * @protected
     * @param {string} text - Text of the tag.
     * @param {Object|null} item - Chosen suggestion, or `null` when typed by hand.
     */
    emitAdd(text, item) {
      this.resetField();
      if (this.hideErrorOnInput && this.errored) {
        this.clearError();
      }
      this.dispatchEvent(
        new CustomEvent('dile-input-tags-add', {
          bubbles: true,
          composed: true,
          detail: { name: this.name, text, item },
        }),
      );
    }

    /**
     * Handles the remove button of a chip.
     * @private
     */
    onChipIconClick(e) {
      e.stopPropagation();
      const tag = (this.tags ?? [])[Number(e.detail?.name)];
      if (tag !== undefined) {
        this.requestRemove(tag);
        // The chip is about to disappear: keep the focus from getting lost with it.
        this.focus();
      }
    }

    /**
     * Emits `dile-input-tags-remove` for a tag (nothing when `disabled`).
     * @param {Object} item - The tag to remove.
     */
    requestRemove(item) {
      if (this.disabled) return;
      this.dispatchEvent(
        new CustomEvent('dile-input-tags-remove', {
          bubbles: true,
          composed: true,
          detail: { name: this.name, item },
        }),
      );
    }

    /**
     * Clears the field and closes the suggestions, discarding requests in progress.
     * @protected
     */
    resetField() {
      clearTimeout(this._debounceTimeout);
      this._requestId++;
      this.value = '';
      this.keyword = '';
      this.data = [];
      this.loading = false;
      this._keyboardHighlight = false;
      this.select?.close();
    }
  };

import { LitElement, html, css } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import '@dile/iconlib/material-icons/clear.js';
import '@dile/iconlib/material-icons/expand-more.js';
import '../../icon/icon.js';
import { DileNativeValidity, DileEmitChange, DileFieldMessage, FIELD_MESSAGE_ID } from '../../../mixins/form/index.js';
import { DileOverlay } from '../../../mixins/overlay/index.js';
import { DileCloseDocumentClick } from '../../../mixins/close-document-click/index.js';
import { labelStyles, messageStyles } from '../../input/index.js';
import { normalize } from '../../input-suggestions/src/normalize.js';
import { dileText } from '../../../lib/language/texts.js';
import { setMatchRanges } from './matchHighlight.js';

const ITEM_SELECTOR = 'dile-menu-item';
const GROUP_SELECTOR = 'dile-menu-group, [role="group"]';
const DIVIDER_SELECTOR = 'dile-menu-divider, hr';
const FILTERED_OUT = 'data-filtered-out';
const HIGHLIGHTED = 'data-highlighted';

const sameValue = (a, b) => a === b
  || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, index) => item === b[index]));

/**
 * Form field to choose one option of a list, or several with `multiple`, filtered while the user types. The options are
 * `dile-menu-item` elements, so they can have icons, descriptions, groups and dividers.
 *
 * With `multiple` the chosen options are shown as chips in the field, the value is an array, and native forms
 * get one entry per value, like in a `<select multiple>`. A value that no option has is shown as it is.
 *
 * The value is always the one of an option: a text that the user leaves without choosing an option is
 * replaced by the text of the current one, and emptying the field removes the value.
 * It works in native forms and inside a `DileForm`.
 *
 * @fires dile-combobox-changed - When the user chooses another option, or removes the value, not when `value` is set from outside. Bubbles and is composed. `detail`: `{ name, value, text }`, with the text of the option. With `multiple`, the array of values and the texts joined with commas, with the value itself when it has no option.
 * @fires dile-combobox-create - With `creatable`, when the user chooses the row to create an option with the typed text. The value doesn't change: add the `dile-menu-item` and set `value`. Bubbles and is composed. `detail`: `{ name, text }`, with the typed text without the spaces of the ends.
 * @fires dile-combobox-search - When the text that the user searches changes, to look for the options somewhere else, like a server. Also with an empty text, when the typed text is discarded or an option is chosen. Bubbles and is composed. `detail`: `{ name, text }`, with the typed text without the spaces of the ends.
 * @fires input - Native `input` event of the inner input, on every keystroke. Composed, so it can be listened on the component.
 * @slot - The `dile-menu-item`, `dile-menu-group` and `dile-menu-divider` elements.
 * @cssprop [--dile-input-border-width=1px] - Border width of the field.
 * @cssprop [--dile-input-border-color=#888] - Border color of the field.
 * @cssprop [--dile-input-border-radius=5px] - Border radius of the field.
 * @cssprop [--dile-input-font-size=1em] - Font size of the field.
 * @cssprop [--dile-input-line-height=1.5em] - Line height of the field.
 * @cssprop [--dile-input-padding=5px] - Padding of the field.
 * @cssprop [--dile-input-background-color=#fff] - Background color of the field.
 * @cssprop [--dile-input-color=#303030] - Text color of the field.
 * @cssprop [--dile-input-placeholder-color=#666] - Color of the placeholder.
 * @cssprop [--dile-input-focus-ring-width=3px] - Width of the focus outline.
 * @cssprop [--dile-input-focus-ring-color=rgba(102, 170, 255, 0.5)] - Color of the focus outline.
 * @cssprop --dile-input-focus-border-color - Border color of the focused field. Defaults to `--dile-link-color`, then `#6af`.
 * @cssprop [--dile-input-disabled-background-color=#f5f5f5] - Background of the disabled field.
 * @cssprop [--dile-input-disabled-border-color=#eee] - Border color of the disabled field.
 * @cssprop --dile-input-disabled-color - Text color when disabled. Defaults to a soft tone of `--dile-input-color`.
 * @cssprop --dile-input-disabled-placeholder-color - Color of the placeholder when disabled. Defaults to a soft tone of `--dile-input-placeholder-color`.
 * @cssprop [--dile-input-error-border-color=#c00] - Border color when `errored`.
 * @cssprop --dile-input-error-background-color - Background color when `errored`. Defaults to `--dile-input-background-color`, then `#fff`.
 * @cssprop [--dile-input-label-margin-bottom=4px] - Space between the label and the field.
 * @cssprop [--dile-input-label-font-size=1em] - Font size of the label.
 * @cssprop --dile-input-label-color - Color of the label. Defaults to `--dile-on-background-color`, then `#59e`.
 * @cssprop [--dile-input-label-font-weight=normal] - Font weight of the label.
 * @cssprop [--dile-input-message-padding-top=4px] - Space between the field and the message.
 * @cssprop [--dile-input-message-font-size=0.875rem] - Font size of the message.
 * @cssprop [--dile-input-message-color=#888] - Color of the message.
 * @cssprop [--dile-input-message-error-color=#c00] - Color of the message when `errored`.
 * @cssprop [--dile-required-indicator="*"] - Text of the required indicator after the label (a CSS string, with quotes).
 * @cssprop [--dile-required-indicator-margin=0.2em] - Space between the label and the required indicator.
 * @cssprop [--dile-required-indicator-color=inherit] - Color of the required indicator.
 * @cssprop [--dile-required-indicator-font-weight=inherit] - Font weight of the required indicator.
 * @cssprop --dile-combobox-icon-color - Color of the arrow and of the clear button. Defaults to `--dile-input-color`, then `#303030`.
 * @cssprop [--dile-combobox-icon-size=20px] - Size of the arrow and of the clear button.
 * @cssprop --dile-combobox-panel-color - Text color of the panel. Defaults to `--dile-menu-overlay-color`, then `#303030`.
 * @cssprop --dile-combobox-panel-background-color - Background color of the panel. Defaults to `--dile-menu-overlay-background-color`, then `#fff`.
 * @cssprop --dile-combobox-panel-border-radius - Border radius of the panel. Defaults to `--dile-menu-overlay-border-radius`, then `5px`.
 * @cssprop --dile-combobox-panel-box-shadow - Box shadow of the panel. Defaults to `--dile-menu-overlay-box-shadow`, then `0 0 20px rgba(102, 102, 102, 0.5)`.
 * @cssprop [--dile-combobox-panel-padding=0.25rem 0] - Padding of the panel.
 * @cssprop [--dile-combobox-panel-max-height=260px] - Maximum height of the panel before it scrolls.
 * @cssprop [--dile-combobox-panel-min-width=0px] - Minimum width of the panel, which otherwise takes the width of the field. Never wider than the viewport.
 * @cssprop [--dile-combobox-panel-transition=ease 0.2s] - Transition of the panel when it opens and closes.
 * @cssprop --dile-combobox-panel-z-index - `z-index` of the panel. Defaults to `--dile-menu-overlay-z-index`, then `999`.
 * @cssprop [--dile-combobox-max-padding=0.5rem 0.75rem] - Padding of the message of the maximum of options.
 * @cssprop [--dile-combobox-empty-padding=0.5rem 0.75rem] - Padding of the `emptyMessage`.
 * @cssprop [--dile-combobox-chip-background-color=#e5e5e5] - Background color of the chips of `multiple`.
 * @cssprop [--dile-combobox-chip-color=#303030] - Text and icon color of the chips.
 * @cssprop [--dile-combobox-chip-border-radius=3px] - Border radius of the chips.
 * @cssprop [--dile-combobox-chip-font-size=0.875em] - Font size of the chips.
 * @cssprop [--dile-combobox-chip-padding=0 6px] - Padding of the chips.
 * @cssprop [--dile-combobox-chips-max-height=8rem] - With `multiple`, maximum height of the chips before they scroll inside the field. `none` removes the limit.
 * @cssprop [--dile-combobox-chip-gap=4px] - Space between the chips.
 * @cssprop [--dile-combobox-match-background-color=rgba(102, 170, 255, 0.35)] - Background of the text of the options that matches the search. `transparent` removes it.
 * @cssprop [--dile-combobox-match-color=inherit] - Color of the text of the options that matches the search.
 * @csspart field - The box that contains the text field, the chips and the buttons.
 * @csspart chip - Each chosen option, with `multiple`.
 * @csspart chip-button - The button that removes a chosen option, with `multiple`.
 * @csspart summary - With `maxChips`, the chip "+4" with the number of options not shown, or the text with the number of chosen options when `maxChips` is `0`.
 * @csspart input - The text field.
 * @csspart clear-button - The button that removes the value.
 * @csspart toggle-button - The button with the arrow.
 * @csspart panel - The floating panel with the options.
 * @csspart select-all - The row that chooses or removes all the options, a `dile-menu-item`.
 * @csspart create - The row to create an option with the typed text, with `creatable`, a `dile-menu-item`.
 * @csspart max - The message of the maximum of options.
 * @csspart loading - The message shown while `loading`.
 * @csspart empty - The message shown when no option matches the typed text.
 */
export class DileCombobox extends DileOverlay(DileCloseDocumentClick(DileFieldMessage(DileNativeValidity(DileEmitChange(LitElement))))) {
  static get formAssociated() {
    return true;
  }

  static get properties() {
    return {
      /**
       * Value of the chosen option, or an empty value when there is none. With `multiple`, an array of values:
       * as an attribute, a comma separated list.
       * @type {string|Array<string>}
       */
      value: { type: String, hasChanged: (value, old) => !sameValue(value, old) },
      /** Lets the user choose several options. The panel stays opened after choosing one. Reflected. */
      multiple: { type: Boolean, reflect: true },
      /**
       * Maximum number of options that the user can choose with `multiple`. When it is reached, the other options
       * can't be chosen and the panel shows a message. A longer `value` set from outside is kept. Without it, or
       * with `0`, there is no limit.
       */
      max: { type: Number },
      /**
       * With `multiple`, shows a first row in the panel to choose all the options, or to remove them when they are all
       * chosen. While searching, only the ones found. Hidden when choosing them all would exceed `max`. Attribute `select-all`.
       */
      selectAll: { type: Boolean, attribute: 'select-all' },
      /**
       * With `multiple`, while the field doesn't have the focus, shows only this number of chips and a "+4" chip with the
       * number of the others, so the field can stay in one line. With `0`, a text with the number of chosen options
       * ("Selected options: 3"). With the focus, all the chips are shown. Without it, all the chips are always shown.
       * Attribute `max-chips`.
       */
      maxChips: { type: Number, attribute: 'max-chips' },
      /**
       * While the user types a text that no option has, shows a last row in the panel to create it. Choosing it
       * dispatches `dile-combobox-create` and doesn't change the value: the app adds the option and sets `value`.
       * Enter chooses it when no option is found. Hidden when the maximum (`max`) is reached.
       */
      creatable: { type: Boolean },
      /** Text of the row of `creatable`. `{text}` is replaced by the typed text. Default: 'Create "{text}"', translated to the language of the element (see `DILE_TEXTS`). Attribute `create-message`. */
      createMessage: { type: String, attribute: 'create-message' },
      /** Name of the field, used by forms and in the events. Reflected. */
      name: { type: String, reflect: true },
      /** Label shown above the field. */
      label: { type: String },
      /** Accessible name of the field when there is no visible `label`. Attribute `accessiblelabel`. */
      accessibleLabel: { type: String },
      /** Placeholder of the field. */
      placeholder: { type: String },
      /** Marks the field as required: shows the required indicator in the label, sets `aria-required` and hides the clear button. Reflected. */
      required: { type: Boolean, reflect: true },
      /** Disables the field. A disabled ancestor `<fieldset>` disables it too. Reflected. */
      disabled: { type: Boolean, reflect: true },
      /** Shows the value, but the user can't change it. It is still sent by forms. */
      readonly: { type: Boolean },
      /** Clears the error (`errored` and `message`) when the user types or chooses an option. Attribute `hideerroroninput`. */
      hideErrorOnInput: { type: Boolean },
      /**
       * Shows a message in the panel while the options are being loaded, for example from a server, instead of the
       * message without results. Screen readers announce it.
       */
      loading: { type: Boolean },
      /** Message shown in the panel while `loading`. Default: "Loading...", translated to the language of the element (see `DILE_TEXTS`). Attribute `loading-message`. */
      loadingMessage: { type: String, attribute: 'loading-message' },
      /** Message shown when no option matches the typed text. Default: "No results found", translated to the language of the element (see `DILE_TEXTS`). Attribute `emptymessage`. */
      emptyMessage: { type: String },
      /** Message shown in the panel when the maximum of options (`max`) is reached. Default: "You have reached the maximum (3)", with the value of `max`, translated to the language of the element (see `DILE_TEXTS`). Attribute `max-message`. */
      maxMessage: { type: String, attribute: 'max-message' },
      /** Accessible name of the button that removes the value. Default: "Clear selection", translated to the language of the element (see `DILE_TEXTS`). Attribute `clearselectionlabel`. */
      clearSelectionLabel: { type: String },
      /**
       * Function that decides which options are shown while the user types, instead of the default search:
       * `(option, text) => Boolean`, with the `dile-menu-item` and the typed text as it is, without the spaces of the
       * ends. To ignore case and accents too, compare the texts with `normalize()` of `@dile/ui/components/input-suggestions`.
       * Only as a property.
       * @type {(option: HTMLElement, text: string) => boolean}
       */
      filter: { attribute: false },
      /** Shows a check mark before the chosen option, and the other options reserve its space. Without it, the chosen option only has its own text style. Attribute `check-mark`. */
      checkMark: { type: Boolean, attribute: 'check-mark' },
      _text: { state: true },
      _chips: { state: true },
      _changeText: { state: true },
      _highlighted: { state: true },
      _noResults: { state: true },
      _formDisabled: { state: true },
      _focused: { state: true },
    };
  }

  static get styles() {
    return [
      labelStyles,
      messageStyles,
      css`
        :host {
          display: block;
          margin-bottom: 10px;
        }
        :host([hidden]) {
          display: none;
        }
        #trigger {
          position: relative;
        }
        input {
          display: block;
          box-sizing: border-box;
          width: 100%;
          margin: 0;
          padding: var(--dile-input-padding, 5px);
          padding-inline-end: calc(var(--dile-combobox-icon-size, 20px) + 10px);
          border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
          border-radius: var(--dile-input-border-radius, 5px);
          font-family: inherit;
          font-size: var(--dile-input-font-size, 1em);
          line-height: var(--dile-input-line-height, 1.5em);
          color: var(--dile-input-color, #303030);
          background-color: var(--dile-input-background-color, #fff);
          text-overflow: ellipsis;
        }
        .clearable input {
          padding-inline-end: calc(var(--dile-combobox-icon-size, 20px) * 2 + 14px);
        }
        input::placeholder {
          color: var(--dile-input-placeholder-color, #666);
        }
        input:focus {
          outline: var(--dile-input-focus-ring-width, 3px) solid var(--dile-input-focus-ring-color, rgba(102, 170, 255, 0.5));
          outline-offset: calc(-1 * var(--dile-input-focus-ring-width, 3px));
          border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
        }
        input:disabled {
          background-color: var(--dile-input-disabled-background-color, #f5f5f5);
          border-color: var(--dile-input-disabled-border-color, #eee);
          color: var(--dile-input-disabled-color, color-mix(in srgb, var(--dile-input-color, #303030) 72%, transparent));
        }
        input:disabled::placeholder {
          color: var(--dile-input-disabled-placeholder-color, color-mix(in srgb, var(--dile-input-placeholder-color, #666) 75%, transparent));
        }
        input.errored {
          border-color: var(--dile-input-error-border-color, #c00);
          background-color: var(--dile-input-error-background-color, var(--dile-input-background-color, #fff));
        }
        /* With multiple, the field is the box around the chips and the input. */
        .multiple {
          box-sizing: border-box;
          padding: var(--dile-input-padding, 5px);
          padding-inline-end: calc(var(--dile-combobox-icon-size, 20px) + 10px);
          border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
          border-radius: var(--dile-input-border-radius, 5px);
          font-size: var(--dile-input-font-size, 1em);
          line-height: var(--dile-input-line-height, 1.5em);
          background-color: var(--dile-input-background-color, #fff);
          cursor: text;
        }
        .values {
          display: contents;
        }
        .multiple .values {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: var(--dile-combobox-chip-gap, 4px);
          max-height: var(--dile-combobox-chips-max-height, 8rem);
          overflow: hidden auto;
          scrollbar-width: thin;
          /* Room for the outline and the buttons of the chips, which the scroll would cut off. */
          margin: -4px;
          padding: 4px;
          scroll-padding: 4px;
        }
        .multiple.clearable {
          padding-inline-end: calc(var(--dile-combobox-icon-size, 20px) * 2 + 14px);
        }
        .multiple:focus-within {
          outline: var(--dile-input-focus-ring-width, 3px) solid var(--dile-input-focus-ring-color, rgba(102, 170, 255, 0.5));
          outline-offset: calc(-1 * var(--dile-input-focus-ring-width, 3px));
          border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
        }
        .multiple.disabled {
          background-color: var(--dile-input-disabled-background-color, #f5f5f5);
          border-color: var(--dile-input-disabled-border-color, #eee);
          cursor: default;
        }
        .multiple.errored {
          border-color: var(--dile-input-error-border-color, #c00);
          background-color: var(--dile-input-error-background-color, var(--dile-input-background-color, #fff));
        }
        .multiple input {
          flex: 1 1 4rem;
          width: auto;
          min-width: 4rem;
          padding: 0;
          border: none;
          border-radius: 0;
          outline: none;
          font-size: 1em;
          background: none;
        }
        .chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          box-sizing: border-box;
          max-width: 100%;
          padding: var(--dile-combobox-chip-padding, 0 6px);
          border-radius: var(--dile-combobox-chip-border-radius, 3px);
          font-size: var(--dile-combobox-chip-font-size, 0.875em);
          color: var(--dile-combobox-chip-color, #303030);
          background-color: var(--dile-combobox-chip-background-color, #e5e5e5);
          cursor: default;
          --dile-icon-size: 1.1em;
          --dile-icon-color: currentColor;
        }
        .multiple.disabled .chip {
          color: var(--dile-input-disabled-color, color-mix(in srgb, var(--dile-input-color, #303030) 72%, transparent));
        }
        .chip span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .summary {
          white-space: nowrap;
        }
        .chip button {
          flex: none;
          /* A bigger area for the pointer, without changing the size of the chip. */
          padding: 4px;
          margin: -4px;
          color: inherit;
        }
        /* The size of the chip can't change when the icon is rendered: it would move the ones after it. */
        .chip dile-icon {
          display: block;
          width: var(--dile-icon-size);
          height: var(--dile-icon-size);
        }
        .chip button:focus-visible {
          outline: none;
        }
        .chip:has(button:focus-visible) {
          outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
        }
        .buttons {
          position: absolute;
          inset-block: 0;
          inset-inline-end: 6px;
          display: flex;
          align-items: center;
          gap: 4px;
          --dile-icon-size: var(--dile-combobox-icon-size, 20px);
          --dile-icon-color: currentColor;
        }
        button {
          display: flex;
          margin: 0;
          padding: 0;
          border: none;
          border-radius: 3px;
          background: none;
          color: var(--dile-combobox-icon-color, var(--dile-input-color, #303030));
          cursor: pointer;
        }
        button:disabled {
          opacity: 0.5;
          cursor: default;
        }
        button:focus-visible {
          outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
          outline-offset: 1px;
        }
        #overlay {
          display: none;
          position: absolute;
          box-sizing: border-box;
          z-index: var(--dile-combobox-panel-z-index, var(--dile-menu-overlay-z-index, 999));
          min-width: min(var(--dile-combobox-panel-min-width, 0px), calc(100vw - 25px));
          max-height: var(--dile-combobox-panel-max-height, 260px);
          overflow-y: auto;
          padding: var(--dile-combobox-panel-padding, 0.25rem 0);
          color: var(--dile-combobox-panel-color, var(--dile-menu-overlay-color, #303030));
          background-color: var(--dile-combobox-panel-background-color, var(--dile-menu-overlay-background-color, #fff));
          border-radius: var(--dile-combobox-panel-border-radius, var(--dile-menu-overlay-border-radius, 5px));
          box-shadow: var(--dile-combobox-panel-box-shadow, var(--dile-menu-overlay-box-shadow, 0 0 20px rgba(102, 102, 102, 0.5)));
          opacity: 0;
          pointer-events: none;
          transition: var(--dile-combobox-panel-transition, ease 0.2s);
          transition-property: transform, opacity;
          transform: translateY(-6px);
          /* Inherited by the options: space for the check mark of the chosen one. */
          --_dile-menu-indicator-display: none;
          --_dile-menu-group-default-indent: 0.75rem;
        }
        #overlay.check-mark {
          --_dile-menu-indicator-display: block;
          /* The space of the check mark already indents the options. */
          --_dile-menu-group-default-indent: 0px;
        }
        #overlay.opened {
          opacity: 1;
          pointer-events: auto;
          transform: none;
        }
        #list[hidden] {
          display: none;
        }
        ::slotted([data-filtered-out]) {
          display: none !important;
        }
        #select-all {
          border-bottom: 1px solid color-mix(in srgb, currentColor 20%, transparent);
        }
        .empty {
          padding: var(--dile-combobox-empty-padding, 0.5rem 0.75rem);
          font-size: var(--dile-menu-item-font-size, 0.875rem);
        }
        /* Always visible at the end of the panel, over the options that scroll. */
        .max {
          position: sticky;
          bottom: 0;
          padding: var(--dile-combobox-max-padding, 0.5rem 0.75rem);
          border-top: 1px solid color-mix(in srgb, currentColor 20%, transparent);
          font-size: var(--dile-menu-item-font-size, 0.875rem);
          background-color: var(--dile-combobox-panel-background-color, var(--dile-menu-overlay-background-color, #fff));
        }
        /* The options don't show up below the message, and the highlighted one is not left under it. */
        #overlay.full {
          padding-block-end: 0;
          scroll-padding-block-end: 3rem;
        }
        .visually-hidden {
          position: absolute;
          width: 1px;
          height: 1px;
          margin: -1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }
        @media (prefers-reduced-motion: reduce) {
          #overlay {
            transition: none;
          }
        }
      `,
    ];
  }

  constructor() {
    super();
    this.required = false;
    this.disabled = false;
    this.readonly = false;
    this.placeholder = '';
    this.checkMark = false;
    // Closer to the field than the default gap of DileOverlay.
    this.moveTop = -8;
    this.multiple = false;
    this.selectAll = false;
    this.creatable = false;
    this.loading = false;
    this._lastSearch = '';
    this._chips = [];
    this._changeText = '';
    this._text = '';
    this._highlighted = null;
    this._noResults = false;
    this._formDisabled = false;
    this._focused = false;
    /** True from the first keystroke until an option is chosen or the panel closes. */
    this._typing = false;
    this._syncPending = false;
    this._ownOptions = [];
    this._ownClick = false;
    this._pointer = '';
    this._matchRanges = [];
    this._observer = new MutationObserver(() => this._syncOptions());
    this.addEventListener('click', this._onHostClick);
    this.addEventListener('focusin', this._onFocusChange);
    this.addEventListener('focusout', this._onFocusChange);
    /** @private */
    this.internals = this.attachInternals();
  }

  connectedCallback() {
    super.connectedCallback();
    // Before the first update: a DileForm reads its initial data before its fields are rendered.
    this._normalizeValue();
    this._observer.observe(this, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['hidden'],
    });
    if (this.hasUpdated) {
      this._syncOptions();
    }
  }

  disconnectedCallback() {
    this._dismiss();
    super.disconnectedCallback();
    this._observer.disconnect();
    this._matchRanges = setMatchRanges(this._matchRanges, [], []);
  }

  willUpdate(changedProperties) {
    super.willUpdate?.(changedProperties);
    this._normalizeValue();
    if (!this.hasUpdated || changedProperties.has('value') || changedProperties.has('multiple')) {
      this._typing = false;
      this._syncOptions();
    } else if (changedProperties.has('max') || changedProperties.has('filter')) {
      this._syncOptions();
    }
  }

  firstUpdated(changedProperties) {
    super.firstUpdated(changedProperties);
    this._defaultValue = this._copyValue(this.value);
  }

  updated(changedProperties) {
    super.updated?.(changedProperties);
    if (changedProperties.has('value')) {
      this._syncFormValue();
      if (this._initialized) {
        this.emitChange();
      }
      // The new chips push the text field down, out of the visible part.
      if (this.multiple && this._values.length > (changedProperties.get('value')?.length ?? 0) && this.shadowRoot.activeElement === this.el) {
        const values = this.shadowRoot.querySelector('.values');
        values.scrollTop = values.scrollHeight;
      }
    } else if (changedProperties.has('name') && this.multiple) {
      // The entries of several values carry the name.
      this._syncFormValue();
    }
    this._dispatchSearch();
    this._initialized = true;
    if (this.opened && !this._editable) {
      this._dismiss();
    }
    // An id can't reference the options from here: they are out of this shadow root.
    if (changedProperties.has('_highlighted') && this._supportsElementReferences) {
      this.el.ariaActiveDescendantElement = this._highlighted;
    }
  }

  render() {
    const opened = this.opened;
    const clearable = this._editable && !this.required && !this.isEmpty();
    const ariaLabel = ifDefined(this.label || this.accessibleLabel || undefined);
    const chips = this.multiple ? this._chips : [];
    const shownChips = this._collapsed ? chips.slice(0, this.maxChips) : chips;
    const hiddenCount = chips.length - shownChips.length;
    const describedBy = [chips.length ? 'chosen' : '', this.message ? FIELD_MESSAGE_ID : ''].filter(Boolean).join(' ');
    const fieldClass = [
      clearable ? 'clearable' : '',
      this.multiple ? 'multiple' : '',
      this.isDisabled ? 'disabled' : '',
      this.errored ? 'errored' : '',
    ].filter(Boolean).join(' ');
    return html`
      ${this.label ? html`<label for="input" class="field-label">${this.label}</label>` : ''}
      <div id="trigger" part="field" class="${fieldClass}" @mousedown="${this._onFieldMousedown}" @click="${this._onFieldClick}">
        <div class="values">
          ${repeat(
            shownChips,
            // The focus stays in its chip when another one is removed. A repeated value uses its position.
            (chip, index) => (chips.findIndex(({ value }) => value === chip.value) === index ? chip.value : index),
            (chip) => this._chipTemplate(chip),
          )}
          ${hiddenCount ? this._summaryTemplate(hiddenCount, chips.length) : ''}
          ${chips.length ? html`<span id="chosen" hidden>${chips.map((chip) => chip.text).join(', ')}</span>` : ''}
          <input
            id="input"
            part="input"
            type="text"
            role="combobox"
            autocomplete="off"
            autocapitalize="none"
            spellcheck="false"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded="${opened ? 'true' : 'false'}"
            aria-controls="list"
            aria-label="${ifDefined(this.label ? undefined : this.accessibleLabel || undefined)}"
            aria-invalid="${ifDefined(this.errored ? 'true' : undefined)}"
            aria-required="${ifDefined(this.required ? 'true' : undefined)}"
            aria-describedby="${ifDefined(describedBy || undefined)}"
            class="${this.errored ? 'errored' : ''}"
            placeholder="${chips.length ? '' : this.placeholder}"
            ?disabled="${this.isDisabled}"
            ?readonly="${this.readonly}"
            .value="${this._text}"
            @input="${this._onInput}"
            @click="${this._onInputClick}"
            @keydown="${this._onKeydown}"
            @focusout="${this.close}"
          >
        </div>
        <div class="buttons" @mousedown="${this._keepFocus}">
          ${clearable
            ? html`<button
                type="button"
                part="clear-button"
                aria-label="${this.clearSelectionLabel ?? dileText(this, 'select.clearSelection')}"
                @click="${this._onClear}"
              ><dile-icon icon="material.clear" aria-hidden="true"></dile-icon></button>`
            : ''}
          <button
            type="button"
            part="toggle-button"
            tabindex="-1"
            aria-hidden="true"
            ?disabled="${!this._editable}"
            @click="${this._onToggle}"
          ><dile-icon icon="material.expand-more"></dile-icon></button>
        </div>
      </div>
      <div id="overlay" part="panel" class="${this._overlayClass} ${this.checkMark ? 'check-mark' : ''} ${this._full ? 'full' : ''}" @mousedown="${this._keepFocus}">
        <div
          id="list"
          role="listbox"
          aria-multiselectable="${ifDefined(this.multiple ? 'true' : undefined)}"
          aria-label="${ariaLabel}"
          ?hidden="${this._noResults}"
          @mousemove="${this._onPointerMove}"
        >
          ${this.multiple && this.selectAll ? this._selectAllTemplate : ''}
          <slot @slotchange="${this._syncOptions}"></slot>
          ${this.creatable ? this._createTemplate : ''}
        </div>
        ${this.loading ? html`<div class="empty" part="loading">${this._loadingText}</div>` : ''}
        ${this._noResults && !this.loading ? html`<div class="empty" part="empty">${this._emptyText}</div>` : ''}
        ${this._full ? html`<div class="max" part="max">${this._maxText}</div>` : ''}
      </div>
      <div class="visually-hidden" role="status">${this._announcement}</div>
      ${this.messageTemplate}
    `;
  }

  get _selectAllTemplate() {
    const { targets, missing, available } = this._allState;
    const text = missing.length ? 'combobox.selectAll' : 'combobox.deselectAll';
    return html`
      <dile-menu-item id="select-all" part="select-all" ._optionHost="${this}" ?hidden="${!available}">${dileText(this, text, { count: targets.length })}</dile-menu-item>
    `;
  }

  /** The chip "+4", or the text with the number of chosen options when no chip is shown. */
  _summaryTemplate(hiddenCount, count) {
    if (hiddenCount === count) {
      return html`<span class="summary" part="summary">${dileText(this, 'combobox.count', { count })}</span>`;
    }
    return html`
      <span class="chip summary" part="summary">
        <span aria-hidden="true">+${hiddenCount}</span>
        <span class="visually-hidden">${dileText(this, 'combobox.more', { count: hiddenCount })}</span>
      </span>
    `;
  }

  get _createTemplate() {
    const text = this._typing ? this._text.trim() : '';
    const message = this.createMessage ?? dileText(this, 'combobox.create');
    return html`
      <dile-menu-item id="create" part="create" ._optionHost="${this}" ?hidden="${!this._canCreate}">${message.replace('{text}', () => text)}</dile-menu-item>
    `;
  }

  _chipTemplate({ value, text }) {
    return html`
      <span class="chip" part="chip">
        <span>${text}</span>
        ${this._editable
          ? html`<button
              type="button"
              part="chip-button"
              tabindex="-1"
              aria-label="${dileText(this, 'chip.remove')} ${text}"
              @click="${(e) => this._remove(value, this, { preventScroll: e.detail > 0 })}"
              @keydown="${(e) => this._onChipKeydown(e, value)}"
            ><dile-icon icon="material.clear" aria-hidden="true"></dile-icon></button>`
          : ''}
      </span>
    `;
  }

  /** The `dile-menu-item` elements with the options. */
  get options() {
    return this._content.flatMap((element) =>
      element.matches(ITEM_SELECTOR) ? [element] : [...element.querySelectorAll(ITEM_SELECTOR)]);
  }

  /** The option of the current `value`, or `undefined`. With `multiple`, the first one. */
  get selectedOption() {
    return this.selectedOptions[0];
  }

  /** The options of the current `value`, in the order in which they were chosen. */
  get selectedOptions() {
    const options = this.options;
    return this._values.map((value) => options.find((option) => option.value === value)).filter(Boolean);
  }

  /** Whether the panel is opened or opening. Read-only. */
  get opened() {
    return this._opening || this._overlayClass === 'opened';
  }

  /** `true` when the field is disabled by its own property or by a disabled ancestor fieldset. */
  get isDisabled() {
    return this.disabled || this._formDisabled;
  }

  /** The native `<input>`, or `null` before the first render. */
  get el() {
    return this.shadowRoot?.getElementById('input') ?? null;
  }

  /** Returns `true` when there is no value. */
  isEmpty() {
    return !this._values.length;
  }

  /** Removes the value, or all the values with `multiple`. */
  clear() {
    this.value = this.multiple ? [] : '';
    // Also when there was no value, only a text being typed.
    this._typing = false;
    this._syncOptions();
  }

  /**
   * Moves the focus to the field, without opening the panel. Waits for the first render if needed.
   * @param {FocusOptions} [options] - Native focus options.
   */
  focus(options) {
    if (this.el) {
      this.el.focus(options);
    } else {
      this.updateComplete.then(() => this.el?.focus(options));
    }
  }

  /** Opens the panel with all the options, unless the field is disabled or readonly. */
  open() {
    if (this.opened || !this._editable) {
      return;
    }
    this._filter();
    super.open();
    // The chips can change the height of the field, and then the panel has to move.
    this._positionTracker.observe(this.trigger);
    // With several options, highlighting a chosen one would make Enter remove it.
    const current = this.multiple ? undefined : this.selectedOption;
    this._highlight(this._navigable.find((option) => option === current) ?? null, { scroll: true });
  }

  /** Closes the panel. A typed text without choosing an option is replaced by the one of the current option, or removes the value if the field was emptied. */
  close() {
    if (!this.opened) {
      return;
    }
    if (!this.multiple && this._typing && !this._text.trim()) {
      this._pick([]);
    }
    this._dismiss();
  }

  /** Width of the field, because the panel has a fixed position. */
  updatePosition() {
    this.overlay.style.width = `${this.trigger.getBoundingClientRect().width}px`;
    super.updatePosition();
  }

  /** A click in the component itself doesn't close it, but it does close the other overlays. */
  closeFromDocumentClick() {
    if (!this._ownClick) {
      super.closeFromDocumentClick();
    }
  }

  /** Called by the browser when an ancestor fieldset is disabled or enabled. */
  formDisabledCallback(disabled) {
    this._formDisabled = disabled;
  }

  /** Called by the browser when the owner form is reset: restores the initial value. */
  formResetCallback() {
    super.formResetCallback?.();
    this._dismiss();
    this.value = this._copyValue(this._defaultValue);
    this.clearError();
  }

  /** Called by the browser when it restores the form, for example after going back to the page. */
  formStateRestoreCallback(state) {
    this.value = state instanceof FormData ? [...state.values()] : state ?? '';
  }

  /** The value is an array with `multiple`, and a string without it. */
  _normalizeValue() {
    if (this.multiple) {
      if (!Array.isArray(this.value)) {
        this.value = this._values;
      }
    } else if (Array.isArray(this.value)) {
      this.value = this._values[0] ?? '';
    }
  }

  /** The app could change the array it assigned or read. */
  _copyValue(value) {
    return Array.isArray(value) ? [...value] : value;
  }

  /** The current value, always as an array of strings. */
  get _values() {
    let values = this.value;
    if (!Array.isArray(values)) {
      values = this.multiple ? String(values ?? '').split(',').map((value) => value.trim()) : [values];
    }
    return values.filter((value) => value !== undefined && value !== null && value !== '').map(String);
  }

  /** Whether only some chips are shown, because of `maxChips`. */
  get _collapsed() {
    return this.multiple && this.maxChips >= 0 && this.maxChips !== null && !this._focused && !this.opened;
  }

  /** Whether the focus is in the component. A focus that moves between its chips and its input doesn't count as a change. */
  _onFocusChange(e) {
    this._focused = e.type === 'focusin' || e.relatedTarget === this || this.contains(e.relatedTarget);
  }

  get _editable() {
    return !this.isDisabled && !this.readonly;
  }

  get _supportsElementReferences() {
    return 'ariaActiveDescendantElement' in Element.prototype;
  }

  get _loadingText() {
    return this.loadingMessage ?? dileText(this, 'combobox.loading');
  }

  /** Dispatches `dile-combobox-search` when the searched text changes. */
  _dispatchSearch() {
    const text = this._typing ? this._text.trim() : '';
    if (text === this._lastSearch) {
      return;
    }
    this._lastSearch = text;
    this.dispatchEvent(new CustomEvent('dile-combobox-search', {
      bubbles: true,
      composed: true,
      detail: { name: this.name, text },
    }));
  }

  get _emptyText() {
    return this.emptyMessage ?? dileText(this, 'select.empty');
  }

  get _maxText() {
    return this.maxMessage ?? dileText(this, 'combobox.max', { max: this.max });
  }

  /** Whether the user can't choose more options. */
  get _full() {
    return this.multiple && this.max > 0 && this._values.length >= this.max;
  }

  /** Whether the maximum prevents choosing the option. The chosen ones can be removed. */
  _isLocked(option) {
    return this._full && option.value !== '' && !this._values.includes(option.value);
  }

  /**
   * Text of the live region. The highlighted option is only there when the browser can't reference it, and the
   * option just chosen or removed is announced instead of it until the user moves to another one.
   */
  get _announcement() {
    if (!this.opened || this._changeText) {
      return this._changeText;
    }
    if (this.loading) {
      return this._loadingText;
    }
    if (this._noResults) {
      return this._emptyText;
    }
    return this._highlighted && !this._supportsElementReferences ? this._textOf(this._highlighted)
      : this._full ? this._maxText : '';
  }

  /** Elements of the slot, also the ones that a wrapper component passes through its own slot. */
  get _content() {
    const slot = this.shadowRoot?.querySelector('slot');
    return slot ? slot.assignedElements({ flatten: true }) : [...this.children];
  }

  /** Options that can be highlighted. */
  get _navigable() {
    return this.options.filter((option) => !option.disabled && !this._isLocked(option) && this._isVisible(option));
  }

  /** The row to choose all, or `null` when it is not shown. */
  get _selectAllRow() {
    return this.multiple && this.selectAll && this._allState.available
      ? this.shadowRoot?.getElementById('select-all') ?? null
      : null;
  }

  /** Values that the row to choose all works with, the ones not chosen yet, and whether the row can be used. */
  get _allState() {
    const chosen = new Set(this._values);
    const targets = [...new Set(this.options
      .filter((option) => option.value && !option.disabled && this._isVisible(option))
      .map((option) => option.value))];
    const missing = targets.filter((value) => !chosen.has(value));
    const fits = !missing.length || !(this.max > 0) || chosen.size + missing.length <= this.max;
    return { targets, missing, available: targets.length > 1 && fits };
  }

  /** Whether the row to create an option with the typed text is shown: no option has that text or keyword. */
  get _canCreate() {
    const keyword = this._keyword;
    return this.creatable && Boolean(keyword) && !this._full && !this.options.some((option) => this._matchRank(option, keyword) === 0);
  }

  /** The row to create an option, or `null` when it is not shown. */
  get _createRow() {
    return this._canCreate ? this.shadowRoot?.getElementById('create') ?? null : null;
  }

  /** Everything that the arrow keys and the pointer can highlight, in order. */
  get _reachable() {
    const all = this._selectAllRow;
    const create = this._createRow;
    return [...(all ? [all] : []), ...this._navigable, ...(create ? [create] : [])];
  }

  /** Option highlighted while typing: the best match, or the row to create one when there is no other. */
  get _typedHighlight() {
    return this._bestMatch ?? this._createRow;
  }

  _isVisible(option) {
    if (option.hasAttribute(FILTERED_OUT)) {
      return false;
    }
    const hidden = option.closest('[hidden]');
    // A hidden ancestor of the combobox says nothing about its options.
    return !hidden || hidden.contains(this);
  }

  _textOf(option) {
    return (option?.label || option?.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /** Text of the option of a value, or the value itself when there is none: it was removed, or is not loaded yet. */
  _textOfValue(value) {
    return this._textOf(this.options.find((option) => option.value === value)) || value;
  }

  /** Called by the options when one of their properties changes. In a long list they all change at once. */
  _onOptionChanged() {
    if (!this._syncPending) {
      this._syncPending = true;
      queueMicrotask(() => {
        this._syncPending = false;
        this._syncOptions();
      });
    }
  }

  /** Takes the options as its own and updates everything that depends on them. */
  _syncOptions() {
    const selected = this.multiple ? this.selectedOptions : this.selectedOptions.slice(0, 1);
    const options = this.options;
    for (const option of this._ownOptions) {
      if (!options.includes(option) && option._optionHost === this) {
        // Out of the combobox it is an item of a menu again.
        option._optionHost = null;
        option._selected = false;
        option._locked = false;
        option.removeAttribute(FILTERED_OUT);
        option.removeAttribute(HIGHLIGHTED);
      }
    }
    this._ownOptions = options;
    for (const option of options) {
      option._optionHost = this;
      option._selected = selected.includes(option);
      option._locked = this._isLocked(option);
    }
    for (const divider of this._find(DIVIDER_SELECTOR)) {
      // A listbox can't contain separators.
      divider.setAttribute('aria-hidden', 'true');
    }
    this._chips = this.multiple ? this._values.map((value) => ({ value, text: this._textOfValue(value) })) : [];
    if (!this._typing) {
      this._text = this._currentText;
    }
    if (this.opened) {
      this._filter();
      if (!this._reachable.includes(this._highlighted)) {
        this._highlight(this._typing ? this._typedHighlight : null);
      }
    }
  }

  /** Text of the field when the user is not typing. The chips already show the options of `multiple`. */
  get _currentText() {
    return this.multiple ? '' : this._textOf(this.selectedOption);
  }

  _find(selector) {
    return this._content.flatMap((element) =>
      [...(element.matches(selector) ? [element] : []), ...element.querySelectorAll(selector)]);
  }

  /** Text to search, empty when all the options have to be shown. */
  get _keyword() {
    return this._typing ? normalize(this._text).trim().replace(/\s+/g, ' ') : '';
  }

  /** Words of the text to search: an option has to contain all of them, in any order. */
  get _words() {
    return [...new Set(this._keyword.split(' ').filter(Boolean))];
  }

  /** Option highlighted while typing, so Enter chooses it. */
  get _bestMatch() {
    const keyword = this._keyword;
    if (!keyword) {
      return null;
    }
    let best = null;
    let bestRank = Infinity;
    for (const option of this._navigable) {
      const rank = this._matchRank(option, keyword);
      // With the same rank, the first one of the list.
      if (rank < bestRank) {
        best = option;
        bestRank = rank;
      }
    }
    return best;
  }

  /** How well an option found matches the text, from 0, the best. */
  _matchRank(option, keyword) {
    const text = normalize(this._textOf(option));
    const keywords = normalize(option.keywords).split(',').map((item) => item.trim());
    if (text === keyword || keywords.includes(keyword)) {
      return 0;
    }
    if (text.startsWith(keyword)) {
      return 1;
    }
    if (keywords.some((item) => item.startsWith(keyword))) {
      return 2;
    }
    const words = ` ${text} ${normalize(option.textContent)} ${keywords.join(' ')}`.replace(/[^\p{L}\p{N}]+/gu, ' ');
    return this._words.every((word) => words.includes(` ${word}`)) ? 3 : 4;
  }

  /** Whether the option has all the words, in its text or in its keywords. */
  _matches(option, words) {
    // Apart, so a word can't match the end of the content and the start of the keywords.
    const texts = [`${option.label} ${option.textContent}`, option.keywords]
      .map((text) => normalize(text).replace(/\s+/g, ' '));
    return words.every((word) => texts.some((text) => text.includes(word)));
  }

  /**
   * Hides the options that don't match the typed text, and the groups and dividers left without options.
   * Highlights the words in the text of the ones shown.
   */
  _filter() {
    const keyword = this._keyword;
    const words = this._words;
    const options = this.options;
    for (const option of options) {
      const matches = !keyword || (typeof this.filter === 'function'
        ? Boolean(this.filter(option, this._text.trim()))
        : this._matches(option, words));
      option.toggleAttribute(FILTERED_OUT, !matches);
    }
    const visible = options.filter((option) => this._isVisible(option));
    this._matchRanges = setMatchRanges(this._matchRanges, visible, words);
    for (const group of this._find(GROUP_SELECTOR)) {
      group.toggleAttribute(FILTERED_OUT, Boolean(keyword) && !visible.some((option) => group.contains(option)));
    }
    // A divider is only shown between two visible options, once.
    let pending = null;
    let anyBefore = false;
    for (const element of this._find(`${ITEM_SELECTOR}, ${DIVIDER_SELECTOR}`)) {
      if (element.matches(DIVIDER_SELECTOR)) {
        element.toggleAttribute(FILTERED_OUT, Boolean(keyword));
        pending ??= anyBefore ? element : null;
      } else if (this._isVisible(element)) {
        pending?.removeAttribute(FILTERED_OUT);
        pending = null;
        anyBefore = true;
      }
    }
    this._noResults = !visible.length && !this._canCreate;
  }

  /** Highlights another option because the user moved to it: its text replaces the one of the last change. */
  _moveTo(option, options) {
    this._changeText = '';
    this._highlight(option, options);
  }

  _highlight(option, { scroll = false } = {}) {
    this._highlighted?.removeAttribute(HIGHLIGHTED);
    option?.setAttribute(HIGHLIGHTED, '');
    this._highlighted = option;
    if (option && scroll) {
      option.scrollIntoView({ block: 'nearest' });
    }
  }

  /** Closes the panel and discards the typed text. */
  _dismiss() {
    if (!this.opened) {
      return;
    }
    // The options stay filtered until the next opening, to not change while the panel fades out.
    this._typing = false;
    this._text = this._currentText;
    this._highlight(null);
    this._matchRanges = setMatchRanges(this._matchRanges, [], []);
    super.close();
  }

  /** Sets the values chosen by the user: without `multiple`, one or none. */
  _pick(values) {
    this._changeText = '';
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
    if (sameValue(this._values, values)) {
      return;
    }
    this.value = this.multiple ? values : values[0] ?? '';
    // Now, without waiting for the render: the form can be submitted right after.
    this._syncFormValue();
    this.updateValidity();
    this.dispatchEvent(new CustomEvent('dile-combobox-changed', {
      bubbles: true,
      composed: true,
      detail: { name: this.name, value: this.value, text: this._values.map((value) => this._textOfValue(value)).join(', ') },
    }));
  }

  _syncFormValue() {
    const values = this._values;
    if (!this.multiple) {
      this.internals.setFormValue(values[0] ?? null);
      return;
    }
    // One entry per value, like a native <select multiple>.
    const data = new FormData();
    if (this.name) {
      values.forEach((value) => data.append(this.name, value));
    }
    this.internals.setFormValue(data);
  }

  _choose(option) {
    if (option === this._createRow) {
      this._create();
      return;
    }
    if (!this.multiple) {
      this._pick(option.value === '' ? [] : [option.value]);
      this._dismiss();
      return;
    }
    if (option === this._selectAllRow) {
      this._toggleAll();
      return;
    }
    const values = this._values;
    if (option.value === '') {
      this._pick([]);
    } else if (values.includes(option.value)) {
      this._pick(values.filter((value) => value !== option.value));
      this._changeText = dileText(this, 'combobox.removed', { name: this._textOf(option) });
    } else {
      this._pick([...values, option.value]);
      // The change of aria-selected is not announced by every screen reader.
      const added = dileText(this, 'combobox.added', { name: this._textOf(option) });
      this._changeText = this._full ? `${added}. ${this._maxText}` : added;
    }
    // Ready to search the next one.
    this._typing = false;
    this._syncOptions();
    // With more values than the maximum, the option just removed can't be chosen again.
    this._highlight(this._isLocked(option) ? null : option, { scroll: true });
  }

  /** Asks the app to create an option with the typed text. The panel stays opened with `multiple`, to search the next one. */
  _create() {
    const text = this._text.trim();
    this._changeText = '';
    this.dispatchEvent(new CustomEvent('dile-combobox-create', {
      bubbles: true,
      composed: true,
      detail: { name: this.name, text },
    }));
    if (this.multiple) {
      this._typing = false;
      this._syncOptions();
      this._highlight(null);
    } else {
      this._dismiss();
    }
  }

  /** Chooses all the options shown, or removes them when they are all chosen. The other values are kept. */
  _toggleAll() {
    const { targets, missing } = this._allState;
    const searching = Boolean(this._keyword);
    const values = this._values;
    this._pick(missing.length ? [...values, ...missing] : values.filter((value) => !targets.includes(value)));
    this._changeText = dileText(this, 'combobox.count', { count: this._values.length });
    this._typing = false;
    this._syncOptions();
    // After a search the row is for all the options, not for the ones found: a second Enter must not choose them.
    this._highlight(searching ? null : this._selectAllRow, { scroll: true });
  }

  /**
   * Removes one of the values of `multiple`, and moves the focus to the field or to another chip. With the pointer,
   * the chips don't scroll to the text field, so the user can remove several in a row.
   */
  _remove(value, focusTarget = this, focusOptions = undefined) {
    const text = this._chips.find((chip) => chip.value === value)?.text;
    this._pick(this._values.filter((item) => item !== value));
    this._changeText = dileText(this, 'combobox.removed', { name: text });
    focusTarget.focus(focusOptions);
  }

  /** Called by the options when the user clicks them. The disabled ones don't. */
  _onOptionClick(option) {
    if (this._editable && !this._isLocked(option)) {
      this._choose(option);
    }
  }

  _onHostClick() {
    this._ownClick = true;
    setTimeout(() => {
      this._ownClick = false;
    });
  }

  /** The focus stays in the field when the user clicks the buttons or the panel. */
  _keepFocus(e) {
    e.preventDefault();
  }

  /** The empty space of the field with chips works like the input. */
  _onFieldMousedown(e) {
    if (this.multiple && e.target !== this.el) {
      e.preventDefault();
    }
  }

  _onFieldClick(e) {
    if (this.multiple && (e.target === e.currentTarget || e.target.matches('.values') || e.target.closest('.summary')) && this._editable) {
      this.focus();
      this._onInputClick();
    }
  }

  _onInput(e) {
    this._changeText = '';
    this._text = e.target.value;
    if (this.hideErrorOnInput && this.errored) {
      this.clearError();
    }
    this.open();
    this._typing = true;
    this._filter();
    this._highlight(this._typedHighlight, { scroll: true });
  }

  _onInputClick() {
    if (this.opened || !this._editable) {
      return;
    }
    this._openToSearch();
  }

  /** Opens the panel with the text selected, so typing replaces the one of the current option. A second click places the caret. */
  _openToSearch() {
    this.open();
    this.el.select();
  }

  _onToggle() {
    this.focus();
    if (this.opened) {
      this.close();
    } else {
      this._openToSearch();
    }
  }

  _onClear() {
    // Before removing the value, which removes the button that could have the focus.
    this.focus();
    this._typing = false;
    this._pick([]);
    this._dismiss();
  }

  /** The highlighted option follows the pointer, only when it really moves: a scroll also dispatches the event. */
  _onPointerMove(e) {
    const pointer = `${e.clientX},${e.clientY}`;
    if (pointer === this._pointer) {
      return;
    }
    this._pointer = pointer;
    const option = e.target.closest(ITEM_SELECTOR);
    if (option && option !== this._highlighted && this._reachable.includes(option)) {
      this._moveTo(option);
    }
  }

  _onKeydown(e) {
    // Keys of an input method editor.
    if (e.isComposing || e.defaultPrevented || (!this._editable && e.key !== 'Enter')) {
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
          e.preventDefault();
          this._move(e.key === 'ArrowDown' ? 1 : -1, e.altKey);
        }
        break;
      case 'Enter':
        if (!this.opened) {
          this._submitForm();
          return;
        }
        e.preventDefault();
        if (this._highlighted) {
          this._choose(this._highlighted);
        } else {
          this.close();
        }
        break;
      case 'Backspace':
        // Not while the key is held down to delete the text.
        if (this.multiple && !this._text && !e.repeat && this._chips.length) {
          e.preventDefault();
          this._remove(this._chips[this._chips.length - 1].value);
        }
        break;
      case 'ArrowLeft':
      case 'ArrowRight':
        if (!this._text && !this._hasModifier(e) && this._isBackwards(e)) {
          const last = this._chipButtons.at(-1);
          if (last) {
            e.preventDefault();
            last.focus();
          }
        }
        break;
      case 'Escape':
        if (this.opened) {
          // Only the panel closes, not the modal or the overlay that contains the field.
          e.preventDefault();
          e.stopPropagation();
          this._dismiss();
        }
        break;
    }
  }

  get _chipButtons() {
    return [...this.shadowRoot.querySelectorAll('.chip button')];
  }

  _hasModifier(e) {
    return e.ctrlKey || e.metaKey || e.altKey || e.shiftKey;
  }

  /** Whether the arrow key goes towards the start of the field, also in right to left languages. */
  _isBackwards(e) {
    return e.key === (getComputedStyle(this).direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft');
  }

  /** Keys of the focused chip. Enter and Space click its button. */
  _onChipKeydown(e, value) {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    const buttons = this._chipButtons;
    const index = buttons.indexOf(e.currentTarget);
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowRight':
        e.preventDefault();
        // After the last chip comes the input.
        (this._isBackwards(e) ? buttons[Math.max(index - 1, 0)] : buttons[index + 1] ?? this).focus();
        break;
      case 'Home':
        e.preventDefault();
        buttons[0].focus();
        break;
      case 'End':
        e.preventDefault();
        this.focus();
        break;
      case 'Delete':
      case 'Backspace':
        e.preventDefault();
        // Not while the key is held down, which would remove all of them.
        if (!e.repeat) {
          this._remove(value, buttons[index + 1] ?? buttons[index - 1] ?? this);
        }
        break;
      default:
        // The text goes to the input, which gets the focus before the character is written.
        if (e.key.length === 1 && e.key !== ' ') {
          this.focus();
        }
    }
  }

  _move(step, onlyToggle) {
    if (!this.opened) {
      this._openToSearch();
      if (this._highlighted || onlyToggle) {
        return;
      }
    } else if (onlyToggle) {
      if (step < 0) {
        this.close();
      }
      return;
    }
    const options = this._reachable;
    const index = options.indexOf(this._highlighted);
    // The first Down goes to an option, not to the row to choose all, so Down and Enter don't choose everything.
    const first = Math.max(options.indexOf(this._navigable[0]), 0);
    const next = index === -1 ? (step > 0 ? first : options.length - 1) : (index + step + options.length) % options.length;
    this._moveTo(options[next] ?? null, { scroll: true });
  }

  /** Enter submits the form like in a native input: the browser doesn't do it for an input in a shadow root. */
  _submitForm() {
    const form = this.internals.form;
    if (!form) {
      return;
    }
    const controls = [...form.elements];
    const submitter = controls.find((control) => control.type === 'submit');
    if (submitter) {
      if (!submitter.matches(':disabled')) {
        // dile-button submits from its inner button: a click on the element itself does nothing.
        (submitter.shadowRoot?.querySelector('button') ?? submitter).click();
      }
    } else if (controls.filter((control) => !control.matches('button, fieldset, output, dile-button')).length === 1) {
      // Without a submit button, only a form with one field is submitted.
      form.requestSubmit();
    }
  }
}

import { html, css, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

/** Id of the trigger, for the `for` attribute of the label */
export const TRIGGER_ID = 'trigger';

/** Id of the popup opened by the trigger */
export const PANEL_ID = 'panel';

/**
 * Styles of `pickerTriggerTemplate()` and `clearFooterTemplate()`. Each component sets in its own
 * styles the private properties `--_trigger-icon-color`, `--_trigger-icon-disabled-color`,
 * `--_trigger-icon-size`, `--_clear-color` and `--_footer-font-size` from its public ones.
 */
export const pickerTriggerStyles = css`
  .trigger {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    width: var(--dile-input-width, 100%);
    padding: var(--dile-input-padding, 5px);
    line-height: var(--dile-input-line-height, 1.5em);
    font-size: var(--dile-input-font-size, 1em);
    font-family: inherit;
    border-radius: var(--dile-input-border-radius, 5px);
    border: var(--dile-input-border-width, 1px) solid var(--dile-input-border-color, #888);
    background-color: var(--dile-input-background-color, #fff);
    color: var(--dile-input-color, #303030);
    cursor: pointer;
    text-align: left;
  }
  .trigger:focus-visible {
    outline: var(--dile-input-focus-ring-width, 3px) solid var(--dile-input-focus-ring-color, rgba(102, 170, 255, 0.5));
    outline-offset: calc(-1 * var(--dile-input-focus-ring-width, 3px));
    border-color: var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
  }
  .trigger:disabled {
    background-color: var(--dile-input-disabled-background-color, #f5f5f5);
    border-color: var(--dile-input-disabled-border-color, #eee);
    color: var(--dile-input-disabled-color, color-mix(in srgb, var(--dile-input-color, #303030) 72%, transparent));
    cursor: not-allowed;
  }
  .trigger.errored {
    border-color: var(--dile-input-error-border-color, #c00);
    background-color: var(--dile-input-error-background-color, var(--dile-input-background-color, #fff));
  }
  .trigger-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .trigger-text.placeholder {
    color: var(--dile-input-placeholder-color, #666);
  }
  .trigger:disabled .trigger-text.placeholder {
    color: var(--dile-input-disabled-placeholder-color, color-mix(in srgb, var(--dile-input-placeholder-color, #666) 75%, transparent));
  }
  .trigger dile-iconlib {
    flex: none;
    --dile-icon-color: var(--_trigger-icon-color);
    --dile-icon-size: var(--_trigger-icon-size);
  }
  .trigger:disabled dile-iconlib {
    --dile-icon-color: var(--_trigger-icon-disabled-color);
  }
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin: 0.5rem 0.25rem 0;
    font-size: var(--_footer-font-size);
  }
  .summary {
    min-height: 1.4em;
  }
  .clear-button {
    font: inherit;
    border: none;
    background: none;
    padding: 0.2rem 0.4rem;
    border-radius: 4px;
    color: var(--_clear-color);
    cursor: pointer;
    text-decoration: underline;
  }
  .clear-button:focus-visible {
    outline: 2px solid var(--dile-input-focus-border-color, var(--dile-link-color, #6af));
    outline-offset: 2px;
  }
`;

/**
 * Button that looks like an input, with an icon at its end, and opens a popup with a picker.
 * @param {Object} options
 * @param {string} options.text - text of the value, or an empty string to show the placeholder
 * @param {string} options.placeholder
 * @param {string} [options.icon] - dile-iconlib icon. Without it, there is no icon
 * @param {boolean} options.opened
 * @param {boolean} options.disabled
 * @param {boolean} [options.readonly]
 * @param {boolean} options.required
 * @param {boolean} options.errored
 * @param {string} [options.labelledBy] - id of the label
 * @param {string} [options.label] - accessible name, when there is no element with the label
 * @param {string} [options.describedBy] - ids of the elements that describe the field
 * @param {(e: KeyboardEvent) => void} options.onKeydown
 */
export function pickerTriggerTemplate({
  text, placeholder, icon, opened, disabled, readonly, required, errored, labelledBy, label, describedBy, onKeydown,
}) {
  return html`
    <button
      type="button"
      id="${TRIGGER_ID}"
      class="trigger ${errored ? 'errored' : ''}"
      role="combobox"
      aria-haspopup="dialog"
      aria-expanded="${opened ? 'true' : 'false'}"
      aria-controls="${PANEL_ID}"
      aria-labelledby="${ifDefined(labelledBy)}"
      aria-label="${ifDefined(label)}"
      aria-invalid="${ifDefined(errored ? 'true' : undefined)}"
      aria-required="${ifDefined(required ? 'true' : undefined)}"
      aria-readonly="${ifDefined(readonly ? 'true' : undefined)}"
      aria-describedby="${ifDefined(describedBy)}"
      ?disabled="${disabled}"
      @keydown="${onKeydown}"
    >
      <span class="trigger-text ${text ? '' : 'placeholder'}">${text || placeholder}</span>
      ${icon ? html`<dile-iconlib icon="${icon}" aria-hidden="true"></dile-iconlib>` : nothing}
    </button>
  `;
}

/**
 * Opens the popup with the up and down arrows. Enter and Space already click the button.
 * @param {KeyboardEvent} e
 * @param {boolean} opened
 * @param {() => void} open
 */
export function openOnArrowKeys(e, opened, open) {
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !opened) {
    e.preventDefault();
    open();
  }
}

/**
 * Footer of the popup, with an optional text and the button that clears the value.
 * @param {Object} options
 * @param {string} [options.summary]
 * @param {boolean} options.clearable - whether the button is shown
 * @param {string} options.clearText
 * @param {() => void} options.onClear
 */
export function clearFooterTemplate({ summary = '', clearable, clearText, onClear }) {
  return html`
    <div class="footer">
      <span class="summary">${summary}</span>
      ${clearable
        ? html`<button type="button" class="clear-button" @click="${onClear}">${clearText}</button>`
        : nothing}
    </div>
  `;
}

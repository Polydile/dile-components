import { LitElement, html, css } from 'lit';
import { appsIcon } from "@dile/icons";
import '@dile/ui/components/button/button-icon.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/input/input.js';
import '@dile/utils/components/datepicker/calendar.js';
import '@dile/utils/components/datepicker/datepicker.js';
import { getComponentValues } from './theme-component-variables.js';
import { getDefaultValues } from './theme-variables.js';
import '@dile/iconlib/tabler-icons/invoice.js';
import '@dile/iconlib/tabler-icons/align-box-bottom-right.js';
import '@dile/iconlib/phosphor-icons/cloud-sun.js';

/**
 * Renders a sample of real dile-* components styled with the theme
 * variables passed in `values`, so the theme builder can show how the
 * palette looks applied to actual UI rather than just color swatches.
 * With `mode="dark"`, or a dark palette, it also uses the component variables added to dark themes.
 */
export class DileThemeComponentsPreview extends LitElement {

  static get properties() {
    return {
      values: { type: Object },
      mode: { type: String },
    };
  }

  static get styles() {
    return css`
      :host {
        display: block;
        margin-bottom: 1.5rem;
      }
      h3 {
        margin: 0 0 0.75rem;
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        opacity: 0.6;
      }
      .components-preview {
        border: 1px solid var(--tb-border-color, color-mix(in srgb, var(--dile-on-background-color, #232323) 12%, transparent));
        border-radius: var(--tb-radius-md, 12px);
        padding: 1.25rem;
        background-color: var(--dile-background-color);
        color: var(--dile-on-background-color);
        box-shadow: var(--tb-shadow-sm, 0 1px 2px rgba(0, 0, 0, 0.1));
      }
      .components-row {
        display: flex;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: 1rem;
        margin: 1rem 0;
      }
      div.icons {
          margin: 1rem 0;
          display: flex;
          gap: 0.65rem;
          align-items: center;
          padding: 1rem 1.5rem;
          border-radius: 999px;
          background-color: var(--dile-gray-very-light-color);
          justify-content: center;
      }
      .icon {
          --dile-icon-size: 32px;
      }
      .primary-icon {
          --dile-icon-color: var(--dile-on-primary-color);
          --dile-icon-rounded-background-color: var(--dile-primary-color);
      }
      .secondary-icon {
          --dile-icon-color: var(--dile-on-secondary-color);
          --dile-icon-rounded-background-color: var(--dile-secondary-color);
      }
      .tertiary-icon {
          --dile-icon-color: var(--dile-on-tertiary-color);
          --dile-icon-rounded-background-color: var(--dile-tertiary-color);
      }
      .invert-primary-icon {
          --dile-icon-color: var(--dile-primary-color);
          --dile-icon-rounded-background-color: var(--dile-on-primary-color);
      }
      .invert-secondary-icon {
          --dile-icon-color: var(--dile-secondary-color);
          --dile-icon-rounded-background-color: var(--dile-on-secondary-color);
      }
      .invert-tertiary-icon {
          --dile-icon-color: var(--dile-tertiary-color);
          --dile-icon-rounded-background-color: var(--dile-on-tertiary-color);
      }
      .calendar-panel {
          max-width: 340px;
          margin: 1rem 0;
          font-size: 0.9rem;
          border-radius: 5px;
          background-color: var(--dile-calendar-panel-background-color, #fff);
          color: var(--dile-calendar-panel-text-color, #303030);
          box-shadow: var(--dile-menu-overlay-box-shadow, 0 0 20px rgba(102, 102, 102, 0.5));
      }
      .tabs-preview {
          /* Reset inherited tab CSS custom properties from parent theme-builder */
          --dile-tab-background-color: initial;
          --dile-tab-text-color: initial;
          --dile-tab-selected-background-color: initial;
          --dile-tab-selected-text-color: initial;
          --dile-tab-selected-line-color: initial;
          --dile-tab-selected-line-height: initial;
          --dile-tab-border-radius: initial;
          --dile-tab-text-transform: initial;
          --dile-tab-font-weight: initial;
          --dile-tab-padding: initial;
      }
    `;
  }

  constructor() {
    super();
    this.mode = 'light';
    this.values = getDefaultValues();
    const today = new Date();
    // A day of the current month that is not today, so both can be seen
    this._selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() > 15 ? 10 : 20);
    this._isWeekend = date => date.getDay() === 0 || date.getDay() === 6;
  }

  render() {
    const styleVars = Object.entries({ ...this.values, ...getComponentValues(this.values, this.mode) })
      .map(([name, value]) => `${name}: ${value}`)
      .join('; ');
    return html`
      <h3>Live components</h3>
      <div class="components-preview" style="${styleVars}">
        <dile-nav>
          <span slot="title">Sample nav</span>
          <span slot="menu">
            <dile-hamburger></dile-hamburger>
          </span>
          <span slot="actions"><dile-avatar initial="D"></dile-avatar></span>
        </dile-nav>
        <div class="components-row">
          <dile-button>Click here</dile-button>
          <dile-button-icon .icon=${appsIcon}>Control Panel</dile-button-icon>
        </div>
        <div class="icons">
                <dile-tabler-icon-invoice rounded class="icon primary-icon"></dile-tabler-icon-invoice>
                <dile-tabler-icon-align-box-bottom-right rounded class="icon secondary-icon"></dile-tabler-icon-align-box-bottom-right>
                <dile-phosphor-icon-cloud-sun rounded class="icon tertiary-icon"></dile-phosphor-icon-cloud-sun>
                <dile-tabler-icon-invoice rounded class="icon invert-primary-icon"></dile-tabler-icon-invoice>
                <dile-tabler-icon-align-box-bottom-right rounded class="icon invert-secondary-icon"></dile-tabler-icon-align-box-bottom-right>
                <dile-phosphor-icon-cloud-sun rounded class="icon invert-tertiary-icon"></dile-phosphor-icon-cloud-sun>
        </div>
        <dile-input label="Sample input" placeholder="Write something..."></dile-input>
        <dile-input label="Disabled input" value="Disabled" disabled></dile-input>
        <dile-select name="select1" label="Selector">
          <select slot="select">
            <option value="1">Option 1</option>
            <option value="2">Option 2</option>
            <option value="3">Option 3</option>
          </select>
        </dile-select>
        <dile-datepicker label="Date" calendarOnly firstDayOfWeek="1"></dile-datepicker>
        <div class="calendar-panel">
          <dile-calendar
            firstDayOfWeek="1"
            .selectedDate="${this._selectedDate}"
            .disableDates="${this._isWeekend}"
          ></dile-calendar>
        </div>
        <div class="tabs-preview">
          <dile-tabs selected="2">
            <dile-tab>One</dile-tab>
            <dile-tab>Two</dile-tab>
            <dile-tab>Three</dile-tab>
            <dile-tab>Four</dile-tab>
          </dile-tabs>
        </div>
      </div>
    `;
  }
}

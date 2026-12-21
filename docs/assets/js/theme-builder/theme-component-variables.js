import { isDarkPalette } from './contrast.js';

// Custom properties of the form fields, the panels, the cards, the lists, the tables, the dialogs and the
// calendar, added to the dark themes.
// Their defaults are the colors of a light page, whatever the palette is, and some of their texts and
// icons do follow the palette, so in a dark theme they would be white on white. The values are taken
// from the palette with var(), so they follow any later change made by hand in the downloaded file.
// The dark theme of this site uses them too: keep docs/assets/css/dark-components.css in sync.
const BACKGROUND = 'var(--dile-background-color)';
const TEXT = 'var(--dile-on-background-color)';
const ERROR = 'var(--dile-alert-error-color)';

// Text color over the background of the page, from 0 (the background) to 100 (the text).
const soft = amount => `color-mix(in srgb, ${TEXT} ${amount}%, ${BACKGROUND})`;

// Not --dile-gray-very-light-color: it can still be light when only the main colors were changed.
const DISABLED_BACKGROUND = soft(8);

// The panels open over the page: a lighter background and a thin edge set them apart from it.
// The edge is part of the shadow because the panels have no property for their border.
const PANEL_BACKGROUND = soft(10);
const PANEL_SHADOW = `0 0 0 1px ${soft(30)}, 0 6px 20px rgba(0, 0, 0, 0.5)`;

// Cards, lists and tables: part of the page, a bit lighter than it.
const SURFACE = soft(6);
const SURFACE_BORDER = `1px solid ${soft(25)}`;

// Same as soft(), for backgrounds over another color.
const tint = amount => `color-mix(in srgb, ${TEXT} ${amount}%, transparent)`;

export const darkComponentGroups = [
  {
    title: 'Form fields',
    variables: {
      '--dile-input-background-color': BACKGROUND,
      '--dile-input-color': TEXT,
      '--dile-input-border-color': soft(55),
      '--dile-input-placeholder-color': soft(70),
      '--dile-input-message-color': soft(75),
      '--dile-input-message-error-color': ERROR,
      '--dile-input-error-border-color': ERROR,
      '--dile-input-disabled-background-color': DISABLED_BACKGROUND,
      '--dile-input-disabled-border-color': soft(25),
      '--dile-input-disabled-color': soft(60),
      '--dile-input-disabled-placeholder-color': soft(45),
      '--dile-input-addon-background-color': DISABLED_BACKGROUND,
      '--dile-input-icon-hover-background-color': tint(10),
      '--dile-select-arrow-color': TEXT,
      '--dile-textarea-background-color': BACKGROUND,
      '--dile-textarea-color': TEXT,
      '--dile-textarea-border': `1px solid ${soft(55)}`,
      '--dile-textarea-placeholder-color': soft(70),
      '--dile-textarea-disabled-background-color': DISABLED_BACKGROUND,
      '--dile-textarea-disabled-border-color': soft(25),
      '--dile-textarea-disabled-color': soft(60),
      '--dile-textarea-disabled-placeholder-color': soft(45),
      '--dile-otp-input-background-color': BACKGROUND,
      '--dile-otp-input-color': TEXT,
      '--dile-otp-input-border-color': soft(55),
      '--dile-otp-input-error-border-color': ERROR,
      '--dile-otp-input-disabled-background-color': DISABLED_BACKGROUND,
      '--dile-otp-input-disabled-border-color': soft(25),
      '--dile-otp-input-disabled-color': soft(60),
    },
  },
  {
    title: 'Dropdown panels',
    variables: {
      '--dile-menu-overlay-background-color': PANEL_BACKGROUND,
      '--dile-menu-overlay-color': TEXT,
      '--dile-menu-overlay-box-shadow': PANEL_SHADOW,
      '--dile-select-overlay-background-color': PANEL_BACKGROUND,
      '--dile-select-overlay-color': TEXT,
      '--dile-select-overlay-box-shadow': PANEL_SHADOW,
      '--dile-select-overlay-highlighted-background-color': tint(15),
      '--dile-color-picker-panel-background-color': PANEL_BACKGROUND,
      '--dile-color-picker-panel-box-shadow': PANEL_SHADOW,
      '--dile-color-picker-hex-input-background-color': BACKGROUND,
      '--dile-color-picker-hex-input-color': TEXT,
      '--dile-combobox-chip-background-color': soft(20),
      '--dile-combobox-chip-color': TEXT,
    },
  },
  {
    title: 'Cards, lists, tables, dialogs and drawer',
    variables: {
      '--dile-surface-color': SURFACE,
      '--dile-surface-hover-color': soft(12),
      '--dile-surface-active-color': soft(18),
      '--dile-card-background-color': SURFACE,
      '--dile-card-text-color': TEXT,
      '--dile-card-border': SURFACE_BORDER,
      '--dile-card-footer-border-separator': SURFACE_BORDER,
      '--dile-card-grey-background-color': soft(10),
      '--dile-card-grey-text-color': TEXT,
      '--dile-list-border': SURFACE_BORDER,
      '--dile-list-empty-color': soft(75),
      '--dile-list-loading-background-color': `color-mix(in srgb, ${BACKGROUND} 80%, transparent)`,
      '--dile-list-loading-color': soft(75),
      '--dile-list-item-divider-color': soft(20),
      '--dile-data-grid-background-color': SURFACE,
      '--dile-data-grid-border': SURFACE_BORDER,
      '--dile-data-grid-row-color': TEXT,
      '--dile-data-grid-row-border-bottom': `1px solid ${soft(16)}`,
      '--dile-data-grid-row-hover-background-color': soft(12),
      '--dile-data-grid-row-striped-background-color': soft(9),
      '--dile-data-grid-header-background-color': soft(14),
      '--dile-data-grid-header-color': TEXT,
      '--dile-data-grid-header-border-bottom': `2px solid ${soft(25)}`,
      '--dile-data-grid-header-hover-background-color': soft(20),
      '--dile-data-grid-sort-icon-color': soft(60),
      '--dile-data-grid-sort-icon-active-color': 'var(--dile-link-color)',
      '--dile-data-grid-empty-color': soft(75),
      '--dile-data-grid-card-background-color': SURFACE,
      '--dile-data-grid-card-border': SURFACE_BORDER,
      '--dile-data-grid-card-cell-border-bottom': `1px solid ${soft(16)}`,
      '--dile-data-grid-card-label-color': soft(75),
      '--dile-modal-content-background-color': PANEL_BACKGROUND,
      '--dile-modal-content-text-color': TEXT,
      '--dile-modal-close-icon-color': soft(70),
      '--dile-modal-close-icon-hover-color': TEXT,
      '--dile-modal-close-button-hover-background-color': tint(10),
      '--dile-app-drawer-text-color': 'var(--dile-on-primary-light-color)',
    },
  },
  {
    title: 'Disabled buttons and info boxes',
    variables: {
      '--dile-button-disabled-background-color': soft(14),
      '--dile-button-disabled-text-color': soft(50),
      '--dile-button-disabled-border-color': soft(25),
      '--dile-info-box-background-color': soft(14),
      '--dile-info-box-text-color': TEXT,
    },
  },
  {
    title: 'Calendar and time pickers',
    variables: {
      '--dile-calendar-panel-background-color': PANEL_BACKGROUND,
      '--dile-calendar-panel-text-color': TEXT,
      '--dile-calendar-day-background-color': tint(7),
      '--dile-calendar-day-text-color': TEXT,
      '--dile-calendar-day-hover-border-color': 'var(--dile-link-color)',
      '--dile-calendar-day-focus-border-color': 'var(--dile-link-color)',
      // The text color: the primary color can be as dark as the background.
      '--dile-calendar-today-border-color': TEXT,
      '--dile-calendar-selected-background-color': 'var(--dile-primary-color)',
      '--dile-calendar-selected-text-color': 'var(--dile-on-primary-color)',
      '--dile-calendar-out-day-text-color': TEXT,
      '--dile-calendar-disabled-day-background-color': 'transparent',
      '--dile-calendar-disabled-day-text-color': soft(50),
      '--dile-calendar-nav-buttons-color': TEXT,
      '--dile-datepicker-trigger-disabled-color': soft(50),
      '--dile-date-range-picker-trigger-disabled-color': soft(50),
      '--dile-date-range-picker-quick-range-border-color': soft(55),
      '--dile-date-range-picker-quick-range-hover-background-color': tint(10),
      '--dile-time-picker-panel-background-color': PANEL_BACKGROUND,
      '--dile-time-picker-trigger-disabled-color': soft(50),
      '--dile-time-picker-wheel-band-background-color': tint(10),
      '--dile-time-picker-now-hover-background-color': tint(10),
    },
  },
];

// The dark theme always has these properties, and the light (or only) one when its palette is dark.
export function usesDarkComponents(values, mode) {
  return mode === 'dark' || isDarkPalette(values);
}

// Values for the components preview. The other themes don't set these properties: `initial` gives
// the preview the defaults of the components, instead of the values of the documentation site.
export function getComponentValues(values, mode) {
  const variables = Object.assign({}, ...darkComponentGroups.map(group => group.variables));
  return usesDarkComponents(values, mode)
    ? variables
    : Object.fromEntries(Object.keys(variables).map(name => [name, 'initial']));
}

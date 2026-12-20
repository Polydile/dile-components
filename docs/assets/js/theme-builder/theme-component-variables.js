import { isDarkPalette } from './contrast.js';

// Custom properties of the form fields, the dropdown panels and the calendar, added to the dark themes.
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
      '--dile-input-addon-background-color': DISABLED_BACKGROUND,
      '--dile-input-icon-hover-background-color': tint(10),
      '--dile-select-arrow-color': TEXT,
      '--dile-textarea-background-color': BACKGROUND,
      '--dile-textarea-color': TEXT,
      '--dile-textarea-border': `1px solid ${soft(55)}`,
      '--dile-textarea-placeholder-color': soft(70),
      '--dile-textarea-disabled-background-color': DISABLED_BACKGROUND,
      '--dile-textarea-disabled-border-color': soft(25),
      '--dile-otp-input-background-color': BACKGROUND,
      '--dile-otp-input-color': TEXT,
      '--dile-otp-input-border-color': soft(55),
      '--dile-otp-input-error-border-color': ERROR,
      '--dile-otp-input-disabled-background-color': DISABLED_BACKGROUND,
      '--dile-otp-input-disabled-border-color': soft(25),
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
    title: 'Calendar and time pickers',
    variables: {
      '--dile-calendar-panel-background-color': PANEL_BACKGROUND,
      '--dile-calendar-panel-text-color': TEXT,
      '--dile-calendar-day-background-color': tint(7),
      '--dile-calendar-day-text-color': TEXT,
      '--dile-calendar-day-hover-border-color': 'var(--dile-link-color)',
      '--dile-calendar-day-focus-border-color': 'var(--dile-link-color)',
      '--dile-calendar-today-background-color': tint(22),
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

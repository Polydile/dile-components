import { css, unsafeCSS } from 'lit';

/**
 * Custom properties shared by every viewer, with their default values. Each viewer reads
 * `--<its-tag>-<name>` first (e.g. `--dile-pdf-viewer-border-color`), then the generic
 * `--dile-viewer-<name>`, then the default. So `--dile-viewer-*` styles every viewer at once
 * (also the ones `dile-viewer` renders) and the specific ones style a single kind.
 */
const SHARED_PROPERTIES = {
  'toolbar-background': 'var(--dile-gray-very-light-color, #f4f4f4)',
  'toolbar-padding': '0',
  'toolbar-border-radius': '0',
  'border-color': '#ddd',
  'color': 'var(--dile-on-gray-very-light-color, #303030)',
  'icon-color': 'var(--dile-on-gray-very-light-color, #303030)',
  'canvas-background': '#525659',
  'canvas-max-height': 'none',
  'error-color': '#fff',
  'error-border-color': '#ff8a80',
  'error-background': 'rgba(0, 0, 0, 0.25)',
};

const baseStyles = css`
  :host {
    display: block;
  }
  /* In full screen the canvas area fills the screen below the toolbar. !important, because the styles of the page
     (like dile-pdf-viewer { display: block }) win over :host; in full screen the layout must be this one. */
  :host(:fullscreen) {
    display: flex !important;
    flex-direction: column !important;
    background: var(--_viewer-canvas-background);
  }
  /* When the buttons do not fit in one row, the rest go to another one, aligned to the end. */
  .Toolbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 0.25rem;
    padding: var(--_viewer-toolbar-padding);
    background: var(--_viewer-toolbar-background);
    border: 1px solid var(--_viewer-border-color);
    border-bottom: none;
    border-radius: var(--_viewer-toolbar-border-radius) var(--_viewer-toolbar-border-radius) 0 0;
  }
  .Toolbar-info {
    margin: 0 0.5rem;
    white-space: nowrap;
    color: var(--_viewer-color);
  }
  .Toolbar-spacer {
    flex: 1;
  }
  button {
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    cursor: pointer;
    --dile-icon-color: var(--_viewer-icon-color);
    padding: 0.75rem;
    min-width: 44px;
    min-height: 44px;
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .Canvas-wrapper {
    overflow: auto;
    border: 1px solid var(--_viewer-border-color);
    text-align: center;
    background: var(--_viewer-canvas-background);
    min-height: 200px;
    max-height: var(--_viewer-canvas-max-height);
    border-radius: 0 0 var(--_viewer-toolbar-border-radius) var(--_viewer-toolbar-border-radius);
  }
  .Canvas-wrapper:focus-visible {
    outline: 2px solid var(--_viewer-icon-color);
    outline-offset: -3px;
  }
  :host(:fullscreen) .Toolbar {
    flex: none;
  }
  :host(:fullscreen) .Canvas-wrapper {
    flex: 1;
    min-height: 0;
    max-height: none;
    border-radius: 0;
  }
  :host(:fullscreen) .Toolbar {
    border-radius: 0;
  }
  .Canvas-wrapper.is-pannable {
    cursor: grab;
  }
  .Canvas-wrapper.is-panning {
    cursor: grabbing;
    user-select: none;
  }
  [hidden] {
    display: none !important;
  }
  .Canvas-wrapper.has-notice {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .Notice {
    margin: 1rem;
    padding: 1rem 1.5rem;
    text-align: center;
    color: #fff;
  }
  .Notice--error {
    max-width: 40rem;
    color: var(--_viewer-error-color);
    background: var(--_viewer-error-background);
    border: 1px solid var(--_viewer-error-border-color);
    border-radius: 0.5rem;
  }
`;

/**
 * Styles of the viewer frame (toolbar, buttons, canvas area and notices), shared by every viewer.
 * @param {string} prefix Tag name of the viewer, used as prefix of its custom properties.
 * @returns {import('lit').CSSResult[]}
 */
export function viewerStyles(prefix) {
  const declarations = Object.entries(SHARED_PROPERTIES)
    .map(([name, fallback]) => `--_viewer-${name}: var(--${prefix}-${name}, var(--dile-viewer-${name}, ${fallback}));`)
    .join('\n');
  return [css`:host { ${unsafeCSS(declarations)} }`, baseStyles];
}

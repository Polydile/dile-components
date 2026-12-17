import { css } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

/**
 * Look of the segments, shared by the bar and its legend. An element with the `fill` class gets the color of its
 * tone, or the one of the private `--_color`, and the `striped` class adds the stripes.
 */
export const fillStyles = css`
  .fill {
    --_background: var(--dile-background-color, #fff);
    --_on-background: var(--dile-on-background-color, #303030);
    --_color: var(--dile-segment-bar-neutral-color, color-mix(in srgb, var(--_on-background) 55%, var(--_background)));
    background-color: var(--_color);
    /* The colors are the information: keep them in high contrast mode and when printing */
    forced-color-adjust: none;
    print-color-adjust: exact;
  }
  .fill.success {
    --_color: var(--dile-segment-bar-success-color, var(--dile-alert-success-color, #00900f));
  }
  .fill.warning {
    --_color: var(--dile-segment-bar-warning-color, var(--dile-alert-warning-color, #d7b740));
  }
  .fill.error {
    --_color: var(--dile-segment-bar-error-color, var(--dile-alert-error-color, #cf3535));
  }
  .fill.info {
    --_color: var(--dile-segment-bar-info-color, var(--dile-alert-neutral-color, #2889a7));
  }
  .fill.striped {
    background-image: repeating-linear-gradient(
      135deg,
      transparent 0 5px,
      color-mix(in srgb, var(--_color) 30%, var(--_background)) 5px 10px
    );
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--_color) 50%, var(--_on-background));
  }
`;

/** Classes of an element with the look of a segment. */
export const fillClass = ({ tone, striped }) => `fill ${tone ?? 'neutral'} ${striped ? 'striped' : ''}`;

/** Inline style of an element with the look of a segment: its own `color`, if any, wins over the tone. */
export const fillStyle = ({ color }) => styleMap(color ? { '--_color': color } : {});

import { css } from 'lit';

/**
 * Required indicator, added after the main label of a field (the element with the
 * `field-label` class) when the host has the `required` attribute.
 * It is decorative: the inner control carries `aria-required="true"`.
 */
export const requiredIndicatorStyles = css`
  :host([required]) .field-label::after {
    content: var(--dile-required-indicator, "*");
    margin-left: var(--dile-required-indicator-margin, 0.2em);
    color: var(--dile-required-indicator-color, inherit);
    font-weight: var(--dile-required-indicator-font-weight, inherit);
  }
`;

export const labelStyles = css`
  label, .label {
    display: block;
    margin-bottom: var(--dile-input-label-margin-bottom, 4px);
    font-size: var(--dile-input-label-font-size, 1em);
    color: var(--dile-input-label-color, var(--dile-on-background-color, #59e));
    font-weight: var(--dile-input-label-font-weight, normal);
  }
  ${requiredIndicatorStyles}
`;

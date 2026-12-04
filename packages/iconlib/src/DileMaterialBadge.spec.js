import { afterEach, describe, expect, it } from 'vitest';
import '../dile-material-badge.js';
import '../dile-material-icon.js';

describe('dile-material-badge', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('uses the same default icon as dile-material-icon when no icon is given', () => {
    document.body.innerHTML = '<dile-material-badge>Text</dile-material-badge><dile-material-icon></dile-material-icon>';
    const badge = document.body.querySelector('dile-material-badge');
    const icon = document.body.querySelector('dile-material-icon');

    expect(badge.icon).toBe('circle');
    expect(badge.icon).toBe(icon.icon);
    expect(badge.shadowRoot.querySelector('dile-material-icon').getAttribute('icon')).toBe('circle');
  });
});

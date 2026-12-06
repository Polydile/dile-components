import { describe, it, expect } from 'vitest';
import * as alias from './index.js';
import * as viewer from '@dile/viewer';
import { DilePdfViewer } from './src/DilePdfViewer.js';
import './pdf-viewer.js';

describe('@dile/pdf-viewer (deprecated alias of @dile/viewer)', () => {
  it('re-exports every export of @dile/viewer', () => {
    expect(Object.keys(alias).sort()).toEqual(Object.keys(viewer).sort());
    expect(alias.DilePdfViewer).toBe(viewer.DilePdfViewer);
  });

  it('keeps the old entry points working', () => {
    expect(DilePdfViewer).toBe(viewer.DilePdfViewer);
    expect(customElements.get('dile-pdf-viewer')).toBe(viewer.DilePdfViewer);
  });
});

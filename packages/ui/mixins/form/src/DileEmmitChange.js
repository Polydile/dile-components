import { DileEmitChange } from './DileEmitChange.js';

let warned = false;

/**
 * Deprecated alias of `DileEmitChange`, kept during 4.x and removed in the next major version.
 *
 * @deprecated Use `DileEmitChange`.
 */
export const DileEmmitChange = (superclass) => {
  if (!warned) {
    warned = true;
    console.warn('DileEmmitChange is deprecated and will be removed in the next major version of @dile/ui. Use DileEmitChange instead.');
  }
  return DileEmitChange(superclass);
};

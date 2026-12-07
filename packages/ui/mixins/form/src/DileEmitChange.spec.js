import { describe, it, expect, afterEach, vi } from 'vitest';
import { LitElement } from 'lit';
import { DileEmitChange, DileEmmitChange } from '../index.js';

class EmitChangeField extends DileEmitChange(LitElement) {}
customElements.define('emit-change-field', EmitChangeField);

describe('DileEmitChange', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('emitChange() dispatches element-changed with name and value', () => {
    const el = document.createElement('emit-change-field');
    el.name = 'title';
    el.value = 'Hello';
    document.body.appendChild(el);
    let detail = null;
    document.body.addEventListener('element-changed', (e) => { detail = e.detail; });

    el.emitChange();

    expect(detail).toEqual({ name: 'title', value: 'Hello' });
  });

  it('keeps the deprecated emmitChange() and DileEmmitChange working, with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    class LegacyField extends DileEmmitChange(LitElement) {}
    customElements.define('legacy-emit-change-field', LegacyField);
    const el = document.createElement('legacy-emit-change-field');
    el.name = 'title';
    el.value = 'Old';
    document.body.appendChild(el);
    let detail = null;
    document.body.addEventListener('element-changed', (e) => { detail = e.detail; });

    el.emmitChange();

    expect(detail).toEqual({ name: 'title', value: 'Old' });
    const messages = warn.mock.calls.map(([message]) => String(message));
    expect(messages.some((m) => m.includes('DileEmmitChange is deprecated'))).toBe(true);
    expect(messages.some((m) => m.includes('emmitChange() is deprecated'))).toBe(true);
  });
});

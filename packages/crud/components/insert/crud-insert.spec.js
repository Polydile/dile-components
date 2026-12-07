import { describe, it, expect, afterEach } from 'vitest';
import { html } from 'lit';
import './crud-insert.js';

describe('dile-crud-insert', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    const el = document.createElement('dile-crud-insert');
    el.endpoint = '/api/resource';
    el.formTemplate = () => html`<div id="insertform"></div>`;
    el.setAttribute('heading', 'My heading');
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.heading).toBe('My heading');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.querySelector('h1').textContent).toBe('My heading');
  });

  it('renders no heading when it is empty', async () => {
    const el = document.createElement('dile-crud-insert');
    el.endpoint = '/api/resource';
    el.formTemplate = () => html`<div id="insertform"></div>`;
    document.body.appendChild(el);
    await el.updateComplete;

    expect(el.shadowRoot.querySelector('h1')).toBeNull();
  });
});

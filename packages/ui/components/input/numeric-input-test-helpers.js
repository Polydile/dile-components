// Helpers for the specs of the numeric inputs (money, integer, percentage, number)
import { LitElement, html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { DileForm } from '../../mixins/form/index.js';

class NumericTestForm extends DileForm(LitElement) {
  static properties = { fields: { type: String } };
  render() {
    return html`${unsafeHTML(this.fields ?? '')}`;
  }
}

if (!customElements.get('numeric-test-form')) {
  customElements.define('numeric-test-form', NumericTestForm);
}

export function nativeInput(el) {
  return el.shadowRoot.querySelector('input');
}

/** Types a text in the field (input event), without leaving it */
export async function typeText(el, text) {
  const input = nativeInput(el);
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await el.updateComplete;
}

/** Leaves the field (blur event) */
export async function blur(el) {
  nativeInput(el).dispatchEvent(new Event('blur'));
  await el.updateComplete;
}

export async function typeAndBlur(el, text) {
  await typeText(el, text);
  await blur(el);
}

/** Renders the field markup inside a DileForm and returns { form, field } */
export async function renderInDileForm(fieldHtml, tagName) {
  const form = document.createElement('numeric-test-form');
  form.fields = fieldHtml;
  document.body.appendChild(form);
  await form.updateComplete;
  const field = form.shadowRoot.querySelector(tagName);
  await field.updateComplete;
  return { form, field };
}

/** Renders the field inside a native form and returns { form, field, submits }, submits counts the submit events */
export async function renderInNativeForm(fieldHtml, tagName) {
  document.body.innerHTML = `<form>${fieldHtml}</form>`;
  const form = document.body.querySelector('form');
  const field = form.querySelector(tagName);
  await field.updateComplete;
  const result = { form, field, submits: 0 };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    result.submits++;
  });
  return result;
}

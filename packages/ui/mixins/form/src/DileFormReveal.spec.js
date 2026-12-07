import { describe, it, expect, afterEach } from 'vitest';
import { LitElement, html } from 'lit';
import { DileForm } from './DileForm.js';
import '../../../components/input/input.js';
import '../../../components/slide-menu/slide-menu.js';
import '../../../components/accordion/accordion.js';
import '../../../components/accordion/accordion-item.js';
import '../../../components/card/card-slide.js';
import '../../../components/pages/pages.js';
import '../../../components/tabs/tabs.js';
import '../../../components/tabs/tab.js';

class RevealMenusForm extends DileForm(LitElement) {
  render() {
    return html`
      <dile-input name="name" label="Name"></dile-input>
      <dile-slide-menu label="Advanced" id="menu1">
        <dile-input name="reason" label="Reason" required></dile-input>
      </dile-slide-menu>
      <dile-slide-menu label="More" id="menu2">
        <dile-input name="code" label="Code" required></dile-input>
        <dile-slide-menu label="Nested" id="nested">
          <dile-input name="deep" label="Deep"></dile-input>
        </dile-slide-menu>
      </dile-slide-menu>
    `;
  }
}
if (!customElements.get('reveal-menus-form')) {
  customElements.define('reveal-menus-form', RevealMenusForm);
}

class RevealAccordionForm extends DileForm(LitElement) {
  render() {
    return html`
      <dile-accordion>
        <dile-accordion-item heading="One" id="item1">
          <div slot="accordion-item-content">
            <dile-input name="a" label="A"></dile-input>
          </div>
        </dile-accordion-item>
        <dile-accordion-item heading="Two" id="item2">
          <div slot="accordion-item-content">
            <dile-input name="b" label="B" required></dile-input>
          </div>
        </dile-accordion-item>
        <dile-accordion-item heading="Three" id="item3">
          <div slot="accordion-item-content">
            <dile-input name="c" label="C" required></dile-input>
          </div>
        </dile-accordion-item>
      </dile-accordion>
    `;
  }
}
if (!customElements.get('reveal-accordion-form')) {
  customElements.define('reveal-accordion-form', RevealAccordionForm);
}

class RevealMiscForm extends DileForm(LitElement) {
  render() {
    return html`
      <dile-card-slide heading="Card" id="card">
        <dile-input name="card_field" label="Card field" required></dile-input>
      </dile-card-slide>
      <dile-tabs selectorId="revealtabs" attrForSelected="name" selected="one">
        <dile-tab name="one">One</dile-tab>
        <dile-tab name="two">Two</dile-tab>
      </dile-tabs>
      <dile-pages selectorId="revealtabs" attrForSelected="name" selected="one" id="pages">
        <section name="one"><dile-input name="first" label="First"></dile-input></section>
        <section name="two"><dile-input name="second" label="Second" required></dile-input></section>
      </dile-pages>
    `;
  }
}
if (!customElements.get('reveal-misc-form')) {
  customElements.define('reveal-misc-form', RevealMiscForm);
}

async function render(tag) {
  document.body.innerHTML = `<${tag}></${tag}>`;
  const form = document.body.querySelector(tag);
  await form.updateComplete;
  for (const el of form.shadowRoot.querySelectorAll('*')) {
    await el.updateComplete;
  }
  return form;
}

const $ = (form, selector) => form.shadowRoot.querySelector(selector);
const hasFocus = (field) => field.matches(':focus-within');

describe('DileForm - dile-reveal', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('validate() opens a closed slide menu and moves the focus to the invalid field', async () => {
    const form = await render('reveal-menus-form');
    const menu = $(form, '#menu1');
    const field = $(form, 'dile-input[name="reason"]');
    expect(menu.opened).toBe(false);

    const { valid } = await form.validate();

    expect(valid).toBe(false);
    expect(menu.opened).toBe(true);
    expect(menu.shadowRoot.getElementById('content').hasAttribute('inert')).toBe(false);
    expect(hasFocus(field)).toBe(true);
  });

  it('opens every menu that holds an error, and focuses only the first one', async () => {
    const form = await render('reveal-menus-form');

    await form.validate();

    expect($(form, '#menu1').opened).toBe(true);
    expect($(form, '#menu2').opened).toBe(true);
    expect($(form, '#nested').opened).toBe(false);
    expect(hasFocus($(form, 'dile-input[name="reason"]'))).toBe(true);
    expect(hasFocus($(form, 'dile-input[name="code"]'))).toBe(false);
  });

  it('nested containers open each one its own', async () => {
    const form = await render('reveal-menus-form');

    await form.focusField($(form, 'dile-input[name="deep"]'));

    expect($(form, '#menu2').opened).toBe(true);
    expect($(form, '#nested').opened).toBe(true);
    expect($(form, '#menu1').opened).toBe(false);
    expect(hasFocus($(form, 'dile-input[name="deep"]'))).toBe(true);
  });

  it('showErrors() reveals the errored fields without moving the focus', async () => {
    const form = await render('reveal-menus-form');
    let revealed = [];
    form.shadowRoot.addEventListener('dile-reveal', (e) => revealed.push(e.detail.field.getAttribute('name')));

    form.showErrors({ code: 'Server error', reason: 'Server error' });
    await $(form, '#menu2').updateComplete;

    expect(revealed).toEqual(['reason', 'code']);
    expect($(form, '#menu1').opened).toBe(true);
    expect($(form, '#menu2').opened).toBe(true);
    expect(hasFocus($(form, 'dile-input[name="reason"]'))).toBe(false);
  });

  it('dile-reveal bubbles and is composed, with the field and a waitFor array', async () => {
    const form = await render('reveal-menus-form');
    let detail;
    document.addEventListener('dile-reveal', (e) => { detail = e.detail; }, { once: true });
    const field = $(form, 'dile-input[name="name"]');

    await form.focusField(field);

    expect(detail.field).toBe(field);
    expect(Array.isArray(detail.waitFor)).toBe(true);
  });

  it('in an exclusive accordion only the item of the first error opens', async () => {
    const form = await render('reveal-accordion-form');
    $(form, '#item1').toggle();
    await $(form, '#item1').updateComplete;

    await form.validate();

    expect($(form, '#item1').opened).toBe(false);
    expect($(form, '#item2').opened).toBe(true);
    expect($(form, '#item3').opened).toBe(false);
    expect(hasFocus($(form, 'dile-input[name="b"]'))).toBe(true);
  });

  it('opens a closed dile-card-slide', async () => {
    const form = await render('reveal-misc-form');
    form.shadowRoot.querySelector('[name="second"]').value = 'filled';

    await form.validate();

    expect($(form, '#card').opened).toBe(true);
    expect(hasFocus($(form, 'dile-input[name="card_field"]'))).toBe(true);
  });

  it('selects the dile-pages page (and its dile-tabs) of the invalid field', async () => {
    const form = await render('reveal-misc-form');
    form.shadowRoot.querySelector('[name="card_field"]').value = 'filled';

    await form.validate();

    const pages = $(form, '#pages');
    expect(pages.selected).toBe('two');
    expect($(form, 'dile-tabs').selected).toBe('two');
    expect($(form, 'section[name="two"]').style.display).toBe('block');
    expect(hasFocus($(form, 'dile-input[name="second"]'))).toBe(true);
  });
});

import { describe, it, expect, afterEach } from 'vitest';
import './rating-scale-question.js';

describe('dile-rating-scale-question', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderQuestion(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-rating-scale-question');
    await el.updateComplete;
    return el;
  }

  it('renders the label and default 7-point options', async () => {
    const el = await renderQuestion('<dile-rating-scale-question name="q1" label="How satisfied are you?"></dile-rating-scale-question>');

    expect(el.shadowRoot.querySelector('legend').textContent.trim()).toBe('How satisfied are you?');
    expect(el.shadowRoot.querySelectorAll('dile-rating-scale-option').length).toBe(7);
  });

  it('updates value when an option is selected', async () => {
    const el = await renderQuestion('<dile-rating-scale-question name="q1"></dile-rating-scale-question>');
    const option = el.shadowRoot.querySelector('dile-rating-scale-option');
    option.dispatchEvent(new CustomEvent('dile-rating-scale-option-selected', {
      bubbles: true,
      composed: true,
      detail: { value: option.value },
    }));
    await el.updateComplete;

    expect(el.value).toBe(option.value);
  });
});

describe('dile-rating-scale-question in forms', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderInForm(markup) {
    const form = document.createElement('form');
    form.innerHTML = markup;
    document.body.appendChild(form);
    const el = form.querySelector('dile-rating-scale-question');
    await el.updateComplete;
    return { form, el };
  }

  it('shows the required indicator in the label', async () => {
    const { el } = await renderInForm('<dile-rating-scale-question name="q1" label="Question" required></dile-rating-scale-question>');
    const label = el.shadowRoot.querySelector('legend .field-label');
    expect(getComputedStyle(label, '::after').content).toBe('"*"');
  });

  it('is invalid while required and unanswered, and sends the answer', async () => {
    const { form, el } = await renderInForm('<dile-rating-scale-question name="q1" required></dile-rating-scale-question>');
    expect(el.validity.valueMissing).toBe(true);
    expect(form.checkValidity()).toBe(false);
    el.value = 0;
    await el.updateComplete;
    expect(el.validity.valid).toBe(true);
    expect(new FormData(form).get('q1')).toBe('0');
  });

  it('shows an error message, and hides it on selection with hideErrorOnInput', async () => {
    const { el } = await renderInForm('<dile-rating-scale-question name="q1" hideErrorOnInput></dile-rating-scale-question>');
    el.errored = true;
    el.message = 'Answer this question';
    await el.updateComplete;
    expect(el.shadowRoot.querySelector('.message').textContent.trim()).toBe('Answer this question');
    el.shadowRoot.querySelector('fieldset').dispatchEvent(new CustomEvent('dile-rating-scale-option-selected', { detail: { value: 3 } }));
    await el.updateComplete;
    expect(el.errored).toBe(false);
    expect(el.shadowRoot.querySelector('.message')).toBe(null);
  });

  it('restores the initial value on reset', async () => {
    const { form, el } = await renderInForm('<dile-rating-scale-question name="q1"></dile-rating-scale-question>');
    el.value = 5;
    await el.updateComplete;
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe(undefined);
    expect(new FormData(form).has('q1')).toBe(false);
  });
});

describe('dile-rating-scale-question scale', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const captions = (el) => [...el.shadowRoot.querySelectorAll('.caption-desktop')].map((caption) => caption.textContent.trim());

  it('sets the points and the captions with scalePoint and the scale*Label properties', async () => {
    document.body.innerHTML = '<dile-rating-scale-question scalePoint="3" scaleLeftLabel="Difficult" scaleRightLabel="Easy" scaleNeutralLabel="So so"></dile-rating-scale-question>';
    const el = document.body.querySelector('dile-rating-scale-question');
    await el.updateComplete;
    const options = el.shadowRoot.querySelectorAll('dile-rating-scale-option');

    expect(options.length).toBe(3);
    expect(captions(el)).toEqual(['Difficult', 'Easy']);
    expect(options[1].getAttribute('label')).toBe('So so');
  });

  it('translates the default captions to the language of the element', async () => {
    document.body.innerHTML = '<dile-rating-scale-question lang="es"></dile-rating-scale-question><dile-rating-scale-question id="en"></dile-rating-scale-question>';
    const [es, en] = document.body.querySelectorAll('dile-rating-scale-question');
    await Promise.all([es.updateComplete, en.updateComplete]);

    expect(es.scaleLeftLabel).toBeUndefined();
    expect(captions(es)).toEqual(['De acuerdo', 'En desacuerdo']);
    expect(captions(en)).toEqual(['Agree', 'Disagree']);
  });
});

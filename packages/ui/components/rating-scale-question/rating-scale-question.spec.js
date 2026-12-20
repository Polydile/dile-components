import { describe, it, expect, afterEach } from 'vitest';
import { userEvent } from 'vitest/browser';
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

describe('dile-rating-scale-question as a group of radios', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function render(attributes = '') {
    document.body.innerHTML = `<button id="before">Before</button><dile-rating-scale-question name="q1" label="How satisfied are you?" ${attributes}></dile-rating-scale-question><button id="after">After</button>`;
    const el = document.body.querySelector('dile-rating-scale-question');
    await el.updateComplete;
    return { el, options: [...el.shadowRoot.querySelectorAll('dile-rating-scale-option')] };
  }

  const tabbable = (options) => options.filter((option) => option.getAttribute('tabindex') === '0');

  it('is a radiogroup named by the label, with a name for every radio', async () => {
    const { el, options } = await render('scalePoint="3"');
    const group = el.shadowRoot.querySelector('[role="radiogroup"]');
    expect(el.shadowRoot.getElementById(group.getAttribute('aria-labelledby')).textContent).toBe('How satisfied are you?');
    expect(options.map((option) => option.getAttribute('role'))).toEqual(['radio', 'radio', 'radio']);
    expect(options.map((option) => option.getAttribute('aria-label'))).toEqual(['Agree', 'Neutral', 'Disagree']);

    const seven = await render();
    expect(seven.options.map((option) => option.getAttribute('aria-label'))).toEqual(['Agree', '2', '3', 'Neutral', '5', '6', 'Disagree']);
  });

  it('shows the initial value as checked, and Tab only stops in the checked option', async () => {
    const { options } = await render('value="-3"');
    expect(options.map((option) => option.getAttribute('aria-checked'))).toEqual(['false', 'false', 'false', 'false', 'true', 'false', 'false']);
    expect(options[4].selected).toBe(true);
    expect(tabbable(options)).toEqual([options[4]]);

    document.getElementById('before').focus();
    await userEvent.tab();
    expect(document.activeElement.shadowRoot.activeElement).toBe(options[4]);
    await userEvent.tab();
    expect(document.activeElement.id).toBe('after');
  });

  it('Tab reaches the first option when there is no answer', async () => {
    const { options } = await render();
    expect(tabbable(options)).toEqual([options[0]]);
  });

  it('the arrows select the next or the previous option, and wrap around', async () => {
    const { el, options } = await render('scalePoint="3"');
    const changes = [];
    el.addEventListener('dile-rating-scale-question-changed', (e) => changes.push(e.detail.value));
    options[0].focus();

    await userEvent.keyboard(' ');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{ArrowLeft}');
    await el.updateComplete;

    expect(changes).toEqual(['3', '0', '-3', '3', '-3']);
    expect(el.shadowRoot.activeElement).toBe(options[2]);
    expect(options[2].getAttribute('aria-checked')).toBe('true');
    expect(tabbable(options)).toEqual([options[2]]);
  });

  it('can not be focused or changed when disabled', async () => {
    const { el, options } = await render('disabled value="3"');
    expect(tabbable(options)).toEqual([]);
    expect(options.every((option) => option.getAttribute('aria-disabled') === 'true')).toBe(true);

    options[2].shadowRoot.querySelector('span').click();
    options[0].focus();
    await userEvent.keyboard('{ArrowRight}');
    await el.updateComplete;
    expect(el.value).toBe('3');
  });
});

describe('dile-rating-scale-question colors of the theme', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('uses the text color of the theme, or --dile-input-label-color, in the label', async () => {
    document.body.innerHTML = '<dile-rating-scale-question name="q" label="Question" style="--dile-background-color: rgb(20, 20, 20); --dile-on-background-color: rgb(250, 250, 250)"></dile-rating-scale-question>';
    const el = document.body.querySelector('dile-rating-scale-question');
    await el.updateComplete;
    const label = el.shadowRoot.querySelector('.field-label');
    expect(getComputedStyle(label).color).toBe('rgb(250, 250, 250)');
    el.style.setProperty('--dile-input-label-color', 'rgb(255, 0, 0)');
    expect(getComputedStyle(label).color).toBe('rgb(255, 0, 0)');
  });
});

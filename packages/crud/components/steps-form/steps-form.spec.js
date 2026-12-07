import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import './steps-form.js';
import './step-form.js';

class TestStepForm extends HTMLElement {
  constructor() {
    super();
    this.value = '';
    this.receivedData = [];
    this.errors = null;
  }
  getData() {
    return { name: this.value };
  }
  setData(data) {
    this.receivedData.push(data);
  }
  showErrors(errors) {
    this.errors = errors;
  }
}
if (!customElements.get('test-step-form')) {
  customElements.define('test-step-form', TestStepForm);
}

const loadedResource = { id: 1, name: 'Loaded' };

function okResponse(data, message = 'Saved') {
  return Promise.resolve({ status: 200, data: { message, data } });
}

function validationError(errors) {
  return Promise.reject({
    response: { status: 422, data: { message: 'Invalid data', errors } },
  });
}

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('dile-steps-form', () => {
  let get;
  let patch;

  beforeEach(() => {
    get = vi.fn(() => okResponse(loadedResource));
    patch = vi.fn((url, data) => okResponse({ ...loadedResource, ...data, url }));
    window.axiosInstance = { get, patch };
  });

  afterEach(() => {
    document.body.innerHTML = '';
    delete window.axiosInstance;
  });

  async function renderStepsForm(attributes = '', thirdStepAttributes = '') {
    document.body.innerHTML = `
      <dile-steps-form endpoint="/api/resource" ${attributes}>
        <dile-step-form label="First" endpoint="/api/resource/first">
          <test-step-form slot="form"></test-step-form>
        </dile-step-form>
        <dile-step-form label="Second" endpoint="/api/resource/second" alternativeExit alternativeExitLabel="Save as draft">
          <test-step-form slot="form"></test-step-form>
        </dile-step-form>
        <dile-step-form label="Third" endpoint="/api/resource/third" ${thirdStepAttributes}>
          <test-step-form slot="form"></test-step-form>
        </dile-step-form>
      </dile-steps-form>
    `;
    const el = document.body.querySelector('dile-steps-form');
    await el.updateComplete;
    await flush();
    await el.updateComplete;
    return el;
  }

  function stepForms(el) {
    return [...el.querySelectorAll('dile-step-form')];
  }

  function forms(el) {
    return [...el.querySelectorAll('test-step-form')];
  }

  it('shows the heading without setting the native title attribute (no tooltip)', async () => {
    const el = await renderStepsForm('heading="Signup"');

    expect(el.heading).toBe('Signup');
    expect(el.hasAttribute('title')).toBe(false);
    expect(el.title).toBe('');
    expect(el.shadowRoot.querySelector('.header .title').textContent).toBe('Signup');
  });

  it('takes the step labels from the label attribute of each step', async () => {
    const el = await renderStepsForm();

    expect(el.shadowRoot.querySelector('dile-steps').steps).toEqual(['First', 'Second', 'Third']);
    expect(el.shadowRoot.querySelector('.step-label').textContent).toBe('First');
  });

  it('only shows the current step', async () => {
    const el = await renderStepsForm();

    expect(stepForms(el).map(step => step.active)).toEqual([true, false, false]);
    expect(stepForms(el).map(step => getComputedStyle(step).display)).toEqual(['block', 'none', 'none']);
  });

  it('loads the endpoint and sets the data in every form', async () => {
    const el = await renderStepsForm();
    let loadedDetail;
    el.addEventListener('dile-steps-form-loaded', e => { loadedDetail = e.detail; });

    el.reload();
    await flush();

    expect(get).toHaveBeenCalledWith('/api/resource', expect.anything());
    expect(loadedDetail).toEqual({ data: loadedResource });
    forms(el).forEach(form => expect(form.receivedData.at(-1)).toEqual(loadedResource));
  });

  it('saves the step with PATCH and moves to the next step', async () => {
    const el = await renderStepsForm();
    forms(el)[0].value = 'Acme';
    let successDetail;
    el.addEventListener('dile-step-form-success', e => { successDetail = e.detail; });

    stepForms(el)[0].next();
    await flush();
    await el.updateComplete;

    expect(patch).toHaveBeenCalledWith('/api/resource/first', { name: 'Acme' }, undefined);
    expect(successDetail.message).toBe('Saved');
    expect(el.current).toBe(1);
    expect(stepForms(el).map(step => step.active)).toEqual([false, true, false]);
  });

  it('dispatches dile-steps-form-complete after saving the last step', async () => {
    const el = await renderStepsForm();
    let completeDetail;
    el.addEventListener('dile-steps-form-complete', e => { completeDetail = e.detail; });

    el.navigateTo(2);
    stepForms(el)[2].next();
    await flush();

    expect(completeDetail.alternativeExit).toBe(false);
    expect(completeDetail.data.url).toBe('/api/resource/third');
  });

  it('completes with the alternative exit and sends the alternativeExit field', async () => {
    const el = await renderStepsForm();
    let completeDetail;
    el.addEventListener('dile-steps-form-complete', e => { completeDetail = e.detail; });

    el.navigateTo(1);
    stepForms(el)[1].alternativeNext();
    await flush();

    expect(patch).toHaveBeenCalledWith('/api/resource/second', { name: '', alternativeExit: true }, undefined);
    expect(completeDetail.alternativeExit).toBe(true);
  });

  it('does not keep the alternative exit after a failed save', async () => {
    const el = await renderStepsForm();
    let completed = false;
    el.addEventListener('dile-steps-form-complete', () => { completed = true; });
    el.navigateTo(1);

    patch.mockImplementationOnce(() => validationError({ name: ['Required'] }));
    stepForms(el)[1].alternativeNext();
    await flush();
    expect(forms(el)[1].errors).toEqual({ name: 'Required' });

    stepForms(el)[1].next();
    await flush();

    expect(completed).toBe(false);
    expect(el.current).toBe(2);
  });

  it('dispatches dile-step-form-error with the validation errors and status', async () => {
    const el = await renderStepsForm();
    let errorDetail;
    el.addEventListener('dile-step-form-error', e => { errorDetail = e.detail; });
    patch.mockImplementationOnce(() => validationError({ name: ['Required'] }));

    stepForms(el)[0].next();
    await flush();

    expect(errorDetail).toEqual({ message: 'Invalid data', errors: { name: 'Required' }, status: 422 });
    expect(el.current).toBe(0);
  });

  it('sends the saved data to the steps with refreshOnSave', async () => {
    const el = await renderStepsForm('', 'refreshOnSave');
    forms(el).forEach(form => { form.receivedData = []; });

    stepForms(el)[0].next();
    await flush();

    expect(forms(el)[2].receivedData).toHaveLength(1);
    expect(forms(el)[2].receivedData[0].url).toBe('/api/resource/first');
    expect(forms(el)[1].receivedData).toHaveLength(0);
  });

  it('dispatches dile-steps-form-error with the status when the load fails', async () => {
    get.mockImplementation(() => Promise.reject({
      response: { status: 404, data: { message: 'Not found' } },
    }));
    let errorDetail;
    document.body.addEventListener('dile-steps-form-error', e => { errorDetail = e.detail; });

    await renderStepsForm();
    await flush();

    expect(errorDetail.status).toBe(404);
    expect(errorDetail.message).toBe('Not found');
  });

  it('translates the navigation labels with the language property', async () => {
    const el = await renderStepsForm('language="es"');
    const nextPrev = stepForms(el)[0].shadowRoot.querySelector('dile-step-next-prev');

    await vi.waitFor(() => {
      expect(nextPrev.shadowRoot.querySelector('.next dile-button').textContent.trim()).toBe('Siguiente');
    });
  });

  it('uses the labels defined in the step before the translations', async () => {
    const el = await renderStepsForm('', 'endLabel="Create invoice"');
    el.navigateTo(2);
    await el.updateComplete;
    await stepForms(el)[2].updateComplete;
    const nextPrev = stepForms(el)[2].shadowRoot.querySelector('dile-step-next-prev');
    await nextPrev.updateComplete;

    expect(nextPrev.shadowRoot.querySelector('.next dile-button').textContent.trim()).toBe('Create invoice');
    expect(nextPrev.shadowRoot.querySelector('.prev dile-button').textContent.trim()).toBe('Previous');
  });

  describe('validation', () => {
    function invalidate(form) {
      form.validate = async () => ({ valid: false, errors: { name: 'Required' } });
    }

    it('does not save an invalid step and dispatches dile-step-form-invalid', async () => {
      const el = await renderStepsForm();
      invalidate(forms(el)[0]);
      let detail;
      el.addEventListener('dile-step-form-invalid', e => { detail = e.detail; });

      await stepForms(el)[0].submit(false);
      await flush();

      expect(patch).not.toHaveBeenCalled();
      expect(detail).toEqual({ step: 0, errors: { name: 'Required' } });
      expect(el.current).toBe(0);
    });

    it('tells the user that the step has errors in its feedback', async () => {
      const el = await renderStepsForm('language="es"');
      invalidate(forms(el)[0]);
      const feedback = el.shadowRoot.getElementById('feedback');
      const spy = vi.spyOn(feedback, 'negativeFeedbackWithDelay');

      await stepForms(el)[0].submit(false);
      await flush();

      expect(spy).toHaveBeenCalledWith('Revisa los campos marcados', 5000);
    });

    it('saves the alternative exit without validating, unless validateAlternativeExit is set', async () => {
      const el = await renderStepsForm();
      el.current = 1;
      await el.updateComplete;
      invalidate(forms(el)[1]);

      await stepForms(el)[1].submit(true);
      await flush();
      expect(patch).toHaveBeenCalledTimes(1);

      stepForms(el)[1].validateAlternativeExit = true;
      await stepForms(el)[1].submit(true);
      await flush();
      expect(patch).toHaveBeenCalledTimes(1);
    });

    describe('validatePreviousSteps', () => {
      function recordValidate(form, result) {
        form.validateCalls = [];
        form.validate = async (options) => {
          form.validateCalls.push(options);
          return result;
        };
      }

      it('completes from the last step without validating the previous steps by default', async () => {
        const el = await renderStepsForm('freeNavigation');
        recordValidate(forms(el)[0], { valid: false, errors: { name: 'Required' } });
        let completed = false;
        el.addEventListener('dile-steps-form-complete', () => { completed = true; });

        el.navigateTo(2);
        await stepForms(el)[2].submit(false);
        await flush();

        expect(forms(el)[0].validateCalls).toEqual([]);
        expect(patch).toHaveBeenCalledWith('/api/resource/third', { name: '' }, undefined);
        expect(completed).toBe(true);
      });

      it('does not save the last step and shows the first invalid previous step', async () => {
        const el = await renderStepsForm('freeNavigation validatePreviousSteps');
        recordValidate(forms(el)[0], { valid: true, errors: {} });
        recordValidate(forms(el)[1], { valid: false, errors: { name: 'Required' } });
        let completed = false;
        let invalidDetail;
        el.addEventListener('dile-steps-form-complete', () => { completed = true; });
        el.addEventListener('dile-step-form-invalid', e => { invalidDetail = e.detail; });

        el.navigateTo(2);
        await el.updateComplete;
        await stepForms(el)[2].submit(false);
        await flush();

        expect(patch).not.toHaveBeenCalled();
        expect(completed).toBe(false);
        expect(el.current).toBe(1);
        expect(stepForms(el).map(step => step.active)).toEqual([false, true, false]);
        expect(forms(el)[0].validateCalls).toEqual([{ showErrors: false, focus: false }]);
        // First a silent check, then the validation that shows the errors.
        expect(forms(el)[1].validateCalls).toEqual([{ showErrors: false, focus: false }, undefined]);
        expect(invalidDetail).toEqual({ step: 1, errors: { name: 'Required' } });
      });

      it('saves the last step when the previous steps are valid', async () => {
        const el = await renderStepsForm('freeNavigation validatePreviousSteps');
        recordValidate(forms(el)[0], { valid: true, errors: {} });
        recordValidate(forms(el)[1], { valid: true, errors: {} });
        let completed = false;
        el.addEventListener('dile-steps-form-complete', () => { completed = true; });

        el.navigateTo(2);
        await el.updateComplete;
        await stepForms(el)[2].submit(false);
        await flush();

        expect(patch).toHaveBeenCalledWith('/api/resource/third', { name: '' }, undefined);
        expect(completed).toBe(true);
      });

      it('does not validate the previous steps when the last step itself is not valid', async () => {
        const el = await renderStepsForm('freeNavigation validatePreviousSteps');
        recordValidate(forms(el)[0], { valid: false, errors: { name: 'Required' } });
        invalidate(forms(el)[2]);

        el.navigateTo(2);
        await el.updateComplete;
        await stepForms(el)[2].submit(false);
        await flush();

        expect(forms(el)[0].validateCalls).toEqual([]);
        expect(el.current).toBe(2);
        expect(patch).not.toHaveBeenCalled();
      });

      it('skips the previous steps with skipValidation', async () => {
        const el = await renderStepsForm('freeNavigation validatePreviousSteps');
        recordValidate(forms(el)[0], { valid: false, errors: { name: 'Required' } });
        stepForms(el)[0].skipValidation = true;

        el.navigateTo(2);
        await el.updateComplete;
        await stepForms(el)[2].submit(false);
        await flush();

        expect(forms(el)[0].validateCalls).toEqual([]);
        expect(patch).toHaveBeenCalledWith('/api/resource/third', { name: '' }, undefined);
      });

      it('does not validate the previous steps with the alternative exit', async () => {
        const el = await renderStepsForm('freeNavigation validatePreviousSteps');
        recordValidate(forms(el)[0], { valid: false, errors: { name: 'Required' } });
        let completeDetail;
        el.addEventListener('dile-steps-form-complete', e => { completeDetail = e.detail; });

        el.navigateTo(1);
        await el.updateComplete;
        await stepForms(el)[1].submit(true);
        await flush();

        expect(forms(el)[0].validateCalls).toEqual([]);
        expect(completeDetail.alternativeExit).toBe(true);
      });

      it('does not validate the previous steps when saving a step that is not the last one', async () => {
        const el = await renderStepsForm('freeNavigation validatePreviousSteps');
        recordValidate(forms(el)[0], { valid: false, errors: { name: 'Required' } });

        el.navigateTo(1);
        await el.updateComplete;
        await stepForms(el)[1].submit(false);
        await flush();

        expect(forms(el)[0].validateCalls).toEqual([]);
        expect(el.current).toBe(2);
      });
    });

    it('saves without validating with skipValidation', async () => {
      const el = await renderStepsForm();
      invalidate(forms(el)[0]);
      stepForms(el)[0].skipValidation = true;

      await stepForms(el)[0].submit(false);
      await flush();

      expect(patch).toHaveBeenCalled();
    });
  });
});

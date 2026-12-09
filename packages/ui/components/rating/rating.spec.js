import { describe, it, expect, afterEach } from 'vitest';
import './rating.js';

describe('dile-rating', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderRating(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-rating');
    await el.updateComplete;
    return el;
  }

  function stars(el) {
    return el.shadowRoot.getElementById('stars');
  }

  function starValues(el) {
    return [...el.shadowRoot.querySelectorAll('dile-star')].map((star) => star.value);
  }

  function isUndefined(el) {
    return stars(el).classList.contains('undefined');
  }

  function enterStar(el, index, { half = false, pointerType = 'mouse' } = {}) {
    el.shadowRoot.querySelectorAll('dile-star')[index].dispatchEvent(new CustomEvent('dile-star-enter', {
      detail: { index, half, pointerType },
    }));
    return el.updateComplete;
  }

  function selectStar(el, index, { half = false } = {}) {
    el.shadowRoot.querySelectorAll('dile-star')[index].dispatchEvent(new CustomEvent('dile-star-selected', {
      detail: { index, half },
    }));
    return el.updateComplete;
  }

  async function press(el, key) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    stars(el).dispatchEvent(event);
    await el.updateComplete;
    return event;
  }

  describe('display', () => {
    it('renders five dile-star elements', async () => {
      const el = await renderRating('<dile-rating value="3"></dile-rating>');
      expect(el.shadowRoot.querySelectorAll('dile-star').length).toBe(5);
      expect(el.value).toBe(3);
    });

    it('shows the stars of the value on the first render', async () => {
      const el = await renderRating('<dile-rating value="2"></dile-rating>');
      expect(starValues(el)).toEqual([1, 1, 0, 0, 0]);
    });

    it('shows partial fills for float values', async () => {
      const el = await renderRating('<dile-rating value="2.5"></dile-rating>');
      expect(starValues(el)[2]).toBeCloseTo(0.5);
      expect(starValues(el).slice(3)).toEqual([0, 0]);
    });

    it('updates the stars when the value changes', async () => {
      const el = await renderRating('<dile-rating value="4"></dile-rating>');
      el.value = 1;
      await el.updateComplete;
      expect(starValues(el)).toEqual([1, 0, 0, 0, 0]);
    });

    it('marks the rating as undefined when the value is 0', async () => {
      const el = await renderRating('<dile-rating></dile-rating>');
      expect(isUndefined(el)).toBe(true);
      expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
    });

    it('clamps values out of range and treats null or NaN as 0', async () => {
      const el = await renderRating('<dile-rating value="7"></dile-rating>');
      expect(starValues(el)).toEqual([1, 1, 1, 1, 1]);

      el.value = -2;
      await el.updateComplete;
      expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
      expect(isUndefined(el)).toBe(true);

      el.setAttribute('value', 'abc');
      await el.updateComplete;
      expect(isUndefined(el)).toBe(true);

      el.setAttribute('value', '3');
      await el.updateComplete;
      el.removeAttribute('value');
      await el.updateComplete;
      expect(el.value).toBe(null);
      expect(isUndefined(el)).toBe(true);
      expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
    });

    it('renders max stars and clamps to max', async () => {
      const el = await renderRating('<dile-rating max="10" value="12"></dile-rating>');
      expect(starValues(el).length).toBe(10);
      expect(starValues(el).every((value) => value === 1)).toBe(true);
      expect(stars(el).getAttribute('aria-valuemax')).toBe('10');

      el.max = 3;
      await el.updateComplete;
      expect(starValues(el)).toEqual([1, 1, 1]);
    });

    it('reflects the value as an attribute', async () => {
      const el = await renderRating('<dile-rating></dile-rating>');
      el.value = 4;
      await el.updateComplete;
      expect(el.getAttribute('value')).toBe('4');
    });

    it('passes the default thresholds to the stars', async () => {
      const el = await renderRating('<dile-rating value="2.65"></dile-rating>');
      const star = el.shadowRoot.querySelectorAll('dile-star')[2];
      expect(star.halfBreak).toBe(0.25);
      expect(star.completeBreak).toBe(0.75);
    });

    it('passes custom thresholds to the stars', async () => {
      const el = await renderRating('<dile-rating value="2.65" halfThreshold="0.5" fullThreshold="0.6"></dile-rating>');
      for (const star of el.shadowRoot.querySelectorAll('dile-star')) {
        expect(star.halfBreak).toBe(0.5);
        expect(star.completeBreak).toBe(0.6);
      }
    });
  });

  describe('pointer', () => {
    it('updates value and dispatches dile-rating-selected when a star is selected', async () => {
      const el = await renderRating('<dile-rating value="0"></dile-rating>');
      let detail = null;
      el.addEventListener('dile-rating-selected', (e) => { detail = e.detail; });

      await selectStar(el, 2);

      expect(el.value).toBe(3);
      expect(detail).toEqual({ value: 3 });
    });

    it('ignores the clicks on the stars when readonly', async () => {
      const el = await renderRating('<dile-rating value="2" readonly></dile-rating>');
      let fired = false;
      el.addEventListener('dile-rating-selected', () => { fired = true; });

      await selectStar(el, 4);

      expect(el.value).toBe(2);
      expect(fired).toBe(false);
      expect(stars(el).classList.contains('interactive')).toBe(false);
    });

    it('ignores the clicks on the stars when disabled', async () => {
      const el = await renderRating('<dile-rating value="2" disabled></dile-rating>');
      await selectStar(el, 4);
      expect(el.value).toBe(2);
    });

    it('selects a half star with allowHalf', async () => {
      const el = await renderRating('<dile-rating allowHalf></dile-rating>');
      await selectStar(el, 2, { half: true });
      expect(el.value).toBe(2.5);
      await selectStar(el, 2);
      expect(el.value).toBe(3);
    });

    it('ignores the half without allowHalf', async () => {
      const el = await renderRating('<dile-rating></dile-rating>');
      await selectStar(el, 2, { half: true });
      expect(el.value).toBe(3);
    });

    it('clears the rating when the selected star is clicked again with allowClear', async () => {
      const el = await renderRating('<dile-rating value="3" allowClear></dile-rating>');
      let detail = null;
      el.addEventListener('dile-rating-selected', (e) => { detail = e.detail; });
      await selectStar(el, 2);
      expect(el.value).toBe(0);
      expect(detail).toEqual({ value: 0 });
    });

    it('keeps the rating when the selected star is clicked again without allowClear', async () => {
      const el = await renderRating('<dile-rating value="3"></dile-rating>');
      await selectStar(el, 2);
      expect(el.value).toBe(3);
    });

    it('previews the hovered star and goes back to the value on pointerleave', async () => {
      const el = await renderRating('<dile-rating value="0"></dile-rating>');
      await enterStar(el, 3);
      expect(starValues(el)).toEqual([1, 1, 1, 1, 0]);
      expect(isUndefined(el)).toBe(false);
      expect(stars(el).classList.contains('previewing')).toBe(true);

      stars(el).dispatchEvent(new Event('pointerleave'));
      await el.updateComplete;
      expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
      expect(isUndefined(el)).toBe(true);
      expect(stars(el).classList.contains('previewing')).toBe(false);
    });

    it('previews half stars with allowHalf', async () => {
      const el = await renderRating('<dile-rating allowHalf></dile-rating>');
      await enterStar(el, 1, { half: true });
      expect(starValues(el)[1]).toBeCloseTo(0.5);
    });

    it('does not preview on touch', async () => {
      const el = await renderRating('<dile-rating value="1"></dile-rating>');
      await enterStar(el, 4, { pointerType: 'touch' });
      expect(starValues(el)).toEqual([1, 0, 0, 0, 0]);
    });

    it('does not preview on hover when readonly', async () => {
      const el = await renderRating('<dile-rating value="0" readonly></dile-rating>');
      await enterStar(el, 3);
      expect(starValues(el)).toEqual([0, 0, 0, 0, 0]);
      expect(isUndefined(el)).toBe(true);
    });

    it('ends the hover preview when the value changes', async () => {
      const el = await renderRating('<dile-rating value="1"></dile-rating>');
      await enterStar(el, 4);
      expect(starValues(el)).toEqual([1, 1, 1, 1, 1]);

      el.value = 2;
      await el.updateComplete;
      expect(starValues(el)).toEqual([1, 1, 0, 0, 0]);
    });
  });

  describe('keyboard', () => {
    it('increases and decreases the value with the arrow keys', async () => {
      const el = await renderRating('<dile-rating value="2"></dile-rating>');
      const values = [];
      el.addEventListener('dile-rating-selected', (e) => values.push(e.detail.value));

      const event = await press(el, 'ArrowRight');
      expect(event.defaultPrevented).toBe(true);
      expect(el.value).toBe(3);
      await press(el, 'ArrowUp');
      expect(el.value).toBe(4);
      await press(el, 'ArrowLeft');
      await press(el, 'ArrowDown');
      expect(el.value).toBe(2);
      expect(values).toEqual([3, 4, 3, 2]);
    });

    it('does not go above max nor below one star without allowClear', async () => {
      const el = await renderRating('<dile-rating value="5"></dile-rating>');
      await press(el, 'ArrowRight');
      expect(el.value).toBe(5);
      el.value = 1;
      await el.updateComplete;
      await press(el, 'ArrowLeft');
      expect(el.value).toBe(1);
      await press(el, 'Delete');
      expect(el.value).toBe(1);
    });

    it('keeps an empty rating empty with ArrowLeft and Home', async () => {
      const el = await renderRating('<dile-rating></dile-rating>');
      await press(el, 'ArrowLeft');
      await press(el, 'Home');
      expect(el.value).toBe(0);
      await press(el, 'ArrowRight');
      expect(el.value).toBe(1);
    });

    it('goes to the ends with Home and End', async () => {
      const el = await renderRating('<dile-rating value="3" max="7"></dile-rating>');
      await press(el, 'End');
      expect(el.value).toBe(7);
      await press(el, 'Home');
      expect(el.value).toBe(1);
    });

    it('clears with Delete, Backspace and ArrowLeft down to 0 with allowClear', async () => {
      const el = await renderRating('<dile-rating value="3" allowClear></dile-rating>');
      await press(el, 'Delete');
      expect(el.value).toBe(0);
      el.value = 1;
      await el.updateComplete;
      await press(el, 'ArrowLeft');
      expect(el.value).toBe(0);
      el.value = 2;
      await el.updateComplete;
      await press(el, 'Backspace');
      expect(el.value).toBe(0);
    });

    it('moves in steps of 0.5 with allowHalf', async () => {
      const el = await renderRating('<dile-rating value="2" allowHalf></dile-rating>');
      await press(el, 'ArrowRight');
      expect(el.value).toBe(2.5);
      await press(el, 'ArrowLeft');
      await press(el, 'ArrowLeft');
      expect(el.value).toBe(1.5);
    });

    it('snaps float values to the next step', async () => {
      const el = await renderRating('<dile-rating value="2.3"></dile-rating>');
      await press(el, 'ArrowRight');
      expect(el.value).toBe(3);
      el.value = 2.3;
      await el.updateComplete;
      await press(el, 'ArrowLeft');
      expect(el.value).toBe(2);
    });

    it('reverses the arrows in RTL', async () => {
      const el = await renderRating('<dile-rating value="2" dir="rtl"></dile-rating>');
      await press(el, 'ArrowLeft');
      expect(el.value).toBe(3);
    });

    it('ignores the keyboard when disabled', async () => {
      const el = await renderRating('<dile-rating value="2" disabled></dile-rating>');
      await press(el, 'ArrowRight');
      expect(el.value).toBe(2);
    });
  });

  describe('accessibility', () => {
    it('is a focusable slider with the value', async () => {
      const el = await renderRating('<dile-rating value="3" label="Quality" required></dile-rating>');
      const slider = stars(el);
      expect(slider.getAttribute('role')).toBe('slider');
      expect(slider.getAttribute('tabindex')).toBe('0');
      expect(slider.getAttribute('aria-valuemin')).toBe('0');
      expect(slider.getAttribute('aria-valuemax')).toBe('5');
      expect(slider.getAttribute('aria-valuenow')).toBe('3');
      expect(slider.getAttribute('aria-valuetext')).toBe('3 of 5');
      expect(slider.getAttribute('aria-labelledby')).toBe('label');
      expect(slider.getAttribute('aria-required')).toBe('true');
      expect(el.shadowRoot.getElementById('label').textContent).toBe('Quality');
      for (const star of el.shadowRoot.querySelectorAll('dile-star')) {
        expect(star.getAttribute('aria-hidden')).toBe('true');
      }
    });

    it('uses accessibleLabel when there is no label', async () => {
      const el = await renderRating('<dile-rating accessibleLabel="Quality"></dile-rating>');
      expect(stars(el).getAttribute('aria-label')).toBe('Quality');
      expect(stars(el).getAttribute('aria-valuetext')).toBe('No rating');
      expect(el.shadowRoot.getElementById('label')).toBe(null);
    });

    it('translates the value text', async () => {
      const el = await renderRating('<dile-rating value="2.5" lang="es"></dile-rating>');
      expect(stars(el).getAttribute('aria-valuetext')).toBe('2.5 de 5');
    });

    it('is an image with the value in its name when readonly', async () => {
      const el = await renderRating('<dile-rating value="4" readonly label="Quality"></dile-rating>');
      const image = stars(el);
      expect(image.getAttribute('role')).toBe('img');
      expect(image.getAttribute('aria-label')).toBe('Quality: 4 of 5');
      expect(image.hasAttribute('tabindex')).toBe(false);
    });

    it('is not focusable when disabled', async () => {
      const el = await renderRating('<dile-rating disabled></dile-rating>');
      expect(stars(el).getAttribute('tabindex')).toBe('-1');
      expect(stars(el).getAttribute('aria-disabled')).toBe('true');
    });

    it('focus() moves the focus to the slider', async () => {
      const el = await renderRating('<dile-rating></dile-rating>');
      el.focus();
      expect(el.shadowRoot.activeElement).toBe(stars(el));
    });

    it('links the message with aria-describedby and marks errors', async () => {
      const el = await renderRating('<dile-rating message="Pick a rating" errored></dile-rating>');
      expect(stars(el).getAttribute('aria-describedby')).toBe('field-message');
      expect(stars(el).getAttribute('aria-invalid')).toBe('true');
      expect(el.shadowRoot.getElementById('field-message').textContent.trim()).toBe('Pick a rating');
    });
  });

  describe('form field', () => {
    it('dispatches element-changed when the value changes, not on the first render', async () => {
      const el = await renderRating('<dile-rating name="quality" value="2"></dile-rating>');
      const details = [];
      el.addEventListener('element-changed', (e) => details.push(e.detail));
      await selectStar(el, 3);
      el.value = 1;
      await el.updateComplete;
      expect(details).toEqual([{ name: 'quality', value: 4 }, { name: 'quality', value: 1 }]);
    });

    it('is empty with 0 and clear() empties it', async () => {
      const el = await renderRating('<dile-rating value="3"></dile-rating>');
      expect(el.isEmpty()).toBe(false);
      el.clear();
      await el.updateComplete;
      expect(el.value).toBe(0);
      expect(el.isEmpty()).toBe(true);
    });

    it('sends its value in a native form, and nothing when empty', async () => {
      document.body.innerHTML = '<form><dile-rating name="quality" value="4"></dile-rating></form>';
      const form = document.body.querySelector('form');
      const el = form.querySelector('dile-rating');
      await el.updateComplete;
      expect(new FormData(form).get('quality')).toBe('4');

      el.value = 0;
      await el.updateComplete;
      expect(new FormData(form).has('quality')).toBe(false);
    });

    it('is invalid when required and empty, valid with a rating', async () => {
      const el = await renderRating('<dile-rating required></dile-rating>');
      expect(el.checkValidity()).toBe(false);
      expect(el.validity.valueMissing).toBe(true);
      el.value = 2;
      await el.updateComplete;
      expect(el.checkValidity()).toBe(true);
    });

    it('is not validated when readonly', async () => {
      const el = await renderRating('<dile-rating required readonly></dile-rating>');
      expect(el.checkValidity()).toBe(true);
    });

    it('restores the initial value on form reset', async () => {
      document.body.innerHTML = '<form><dile-rating name="quality" value="2"></dile-rating></form>';
      const form = document.body.querySelector('form');
      const el = form.querySelector('dile-rating');
      await el.updateComplete;
      el.value = 5;
      await el.updateComplete;
      form.reset();
      await el.updateComplete;
      expect(el.value).toBe(2);
    });

    it('is disabled by a disabled fieldset', async () => {
      document.body.innerHTML = '<form><fieldset disabled><dile-rating value="2"></dile-rating></fieldset></form>';
      const el = document.body.querySelector('dile-rating');
      await el.updateComplete;
      await el.updateComplete;
      expect(el.isDisabled).toBe(true);
      await press(el, 'ArrowRight');
      expect(el.value).toBe(2);
    });

    it('clears the error on input with hideErrorOnInput', async () => {
      const el = await renderRating('<dile-rating hideErrorOnInput errored message="Required"></dile-rating>');
      await selectStar(el, 1);
      expect(el.errored).toBe(false);
      expect(el.message).toBe('');
    });
  });
});

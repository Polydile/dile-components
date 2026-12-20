---
title: Rating Scale Question
package: '@dile/ui'
element: '&lt;dile-rating-scale-question&gt;'
status: stable
summary: Semantic-differential rating scale component for opinion measurement. Provides bipolar adjectival scale with customizable labels.
tags: feedback
---

# dile-rating-scale-question

Web Components to create a semantic-differential rating-scale questions.

These types of questions allow for degrees of opinion. Semantic-differential questions require respondents to rate their attitude by selecting a position on a bipolar adjectival scale. The two ends of the scale host antonym adjectives (e.g., agree - disagree, ugly – beautiful, easy – difficult, very difficult - very easy)

There are one component in this package:

- ```dile-rating-scale-question```: allows to create a question, only is possible to select one option at same time.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the components.

```javascript
import '@dile/ui/components/rating-scale-question/rating-scale-question.js';
```

Use the components.

```html
<dile-rating-scale-question
  name="question_1"
  label="You spend a lot of your free time exploring twitter.">
</dile-rating-scale-question>
```

## Properties

- **disabled**: the question is disabled.
- **name**: element name
- **label**: text label for the question
- **scaleLeftLabel**: left label of the scale, e.g. "Difficult". Defaults to `"Agree"`, translated to the language of the component.
- **scaleRightLabel**: right label of the scale, e.g. "Easy". Defaults to `"Disagree"`, translated to the language of the component.
- **scaleNeutralLabel**: accessible text of the neutral option. Defaults to `"Neutral"`, translated to the language of the component.
- **scalePoint**: points of the scale (number of options of each side). It can be 7, 5 or 3. 7 by default.
- **value**: the selected option: a number from `-scalePoint` to `scalePoint` in odd steps, `0` for neutral. `undefined` when there is no answer.

Up to version 3 these properties were `scale_left_label`, `scale_right_label`, `scale_neutral_label` and `scale_point`.
- **required**: Boolean, the label shows the required indicator and the question must be answered in forms. See [Required fields](/components/dile-input/#required-fields)
- **errored**: Boolean, error state of the question.
- **message**: String, a help or error message displayed below the question.
- **hideErrorOnInput**: Boolean, clears the error when the user selects an option.

## Form integration

- In a [DileForm](/mixins/dile-form-mixin/#validation), `validate()` checks `required` and shows the error below the question.
- The component is a form-associated element: inside a native `<form>` its value is sent with its `name`, an unanswered required question blocks the submit and a form reset restores the initial value. See [DileNativeValidity](/validation/dile-native-validity-mixin/).

## Accessibility

- The options are a group of radios (`role="radiogroup"`), named by `label`. Each option is announced with its position ("2 of 7") and whether it is checked.
- The options of the ends and the neutral one are named with their captions (`scaleLeftLabel`, `scaleNeutralLabel`, `scaleRightLabel`). The rest are named with their position: "2", "3"...
- Tab reaches only the selected option, or the first one when there is no answer. The arrow keys select the previous or the next option, and Space selects the focused one.
- With `disabled`, the options can't be focused or selected.

## Custom events

- **dile-rating-scale-question-changed**: Is dispatched when the value changes. In the event detail will emit the element ```name``` and ```value```properties.

## CSS Custom Properties

Custom property | Description | Default
----------------|-------------|---------
--dile-input-label-color | Color of the label | --dile-on-background-color or #576071
--dile-rating-scale-color-left | Color for the left options and text | #4db6ac
--dile-rating-scale-color-right | Color for the right options and text | #ff8a65
--dile-rating-scale-color-neutral | Color for the neutral option | #9b9faa
--dile-rating-scale-option-size-bigger | Bigger circle size | 45px
--dile-rating-scale-option-size-big | Big circle size | 35px
--dile-rating-scale-option-size-small | Small circle size | 28px
--dile-rating-scale-option-size-smaller | Smaller circle size | 25px
--dile-rating-scale-option-checked-color | Checked icon color |  #fff
--dile-rating-scale-option-focus-outline | Outline of the circle of the focused option | 2px solid #4A90E2

## dile-rating-scale-question demos

### Default dile-rating-scale-question

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';
import '@dile/ui/components/rating-scale-question/rating-scale-question.js';

class MyComponent extends LitElement {

  render() {
    return html`
      <dile-rating-scale-question
        id="question_1"
        name="question_1"
        label="You spend a lot of your free time exploring twitter.">
      </dile-rating-scale-question>
      <p id="message">Select one value</p>
    `
  }
  firstUpdated() {
    this.shadowRoot.getElementById('question_1').addEventListener('dile-rating-scale-question-changed', (e) => {
      this.shadowRoot.getElementById('message').innerText = e.detail.name + ' has value: ' + e.detail.value;
    });
  }
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```

### Change labels and scale point

```html:preview
<dile-rating-scale-question
    name="question_2"
    label="Overall, this task was:"
    scaleLeftLabel="Difficult"
    scaleRightLabel="Easy"
    scalePoint="5">
</dile-rating-scale-question>
```

### Disabled question

```html:preview
<dile-rating-scale-question disabled
  name="question_3"
  label="You often make a backup plan for a backup plan.">
</dile-rating-scale-question>
```

### Styled options

```html:preview
<style>
.styled {
      --dile-rating-scale-color-left: #0bb805;
      --dile-rating-scale-color-neutral: #ccc;
      --dile-rating-scale-color-right: #e91f10;
      --dile-rating-scale-option-size-bigger: 60px;
      --dile-rating-scale-option-size-big: 60px;
      --dile-rating-scale-option-size-small: 60px;
      --dile-rating-scale-option-size-smaller: 60px;
      --dile-rating-scale-option-checked-color: #473232;
}
html.dark-theme .styled {
  --dile-rating-scale-color-right: #ff6a5e;
}
</style>
<dile-rating-scale-question class="styled"
    name="question_4"
    label="El problema principal es la educación básica."
    scaleLeftLabel="A Favor"
    scaleRightLabel="En contra"
    scalePoint="3">
</dile-rating-scale-question>
```

---
title: Inline Feedback
package: '@dile/ui'
element: '&lt;dile-inline-feedback&gt;'
status: stable
summary: Feedback message component for user notifications. Supports positive, negative, neutral messages with optional auto-clear delays.
tags: feedback
---

# dile-inline-feedback

Web component to show feedback messages to the user. 

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/inline-feedback/inline-feedback.js';
```

Use the component.

```html
<dile-inline-feedback></dile-inline-feedback>
```

## Properties

- **message**: text of the message. Usually set through the methods.
- **status**: style of the message: `success`, `error`, `neutral` or empty. Usually set through the methods.
- **opened**: whether the message is shown. Set by the component (read only).

## Methods

- **feedback(message, status)**: Send a message with the given status (`success`, `error` or `neutral`)
- **positiveFeedback(message)**: Send a positive message to the user 
- **negativeFeedback(message)**: Send a negative message to the user 
- **neutralFeedback(message)**: Send a neutral message to the user 
- **clear()**: Clear feedback message 
- **clearAfterDelay(milliseconds)**: Clear feedback message after a delay
- **positiveFeedbackWithDelay(message, milliseconds)**: Send a positive message to the user and clear feedback message with a delay
- **negativeFeedbackWithDelay(message, milliseconds)**: Send a negative message to the user and clear feedback message with a delay
- **neutralFeedbackWithDelay(message, milliseconds)**: Send a neutral message to the user and clear feedback message with a delay

## dile-inline-feedback demo

```html:preview
<script type="module">
import { LitElement, html, css } from 'lit';

class MyComponent extends LitElement {

  render() {
    return html`
     
      <p>
        <button id="positive" @click=${this.positive}>Positive feedback</button>
        <button id="negative" @click=${this.negative}>Negative feedback</button>
        <button id="clear" @click=${this.clear}>Clear feedback</button>
      </p>
      <dile-inline-feedback></dile-inline-feedback>
    `
  }
  firstUpdated() {
    this.feedback = this.shadowRoot.querySelector('dile-inline-feedback');
  }

  positive() {
    this.feedback.positiveFeedback('This is a positive feedback');
  }

  negative() {
    this.feedback.negativeFeedback('Oh no!!! this is a negative feedback');
  }

  clear() {
    this.feedback.clear();
  }
    
}
customElements.define('my-component', MyComponent);
</script>
<my-component></my-component>
```
---
title: Textarea
package: '@dile/ui'
element: '&lt;dile-textarea&gt;'
status: stable
summary: Text area input component with customizable design and sizing. Supports row configuration, labels, and message display.
tags: forms
---

# dile-textarea

Input textarea field Web Component, with customizable design.

```html
<dile-textarea name="comments" label="Comments" placeholder="Write something..."></dile-textarea>
```

## Install

```bash
npm install @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import '@dile/ui/components/textarea/textarea.js';
```

Use the component

```html
<dile-textarea
  name="textarea_input_name"
  label="Text to the label"
  maxrows="5"
  rows="2"
  placeholder="write something"
></dile-textarea>
```

## Properties

- **value**: the text value of the textarea element
- **name**: the name of the textarea element. This is usefull to distinguish the related element in an textarea event listener.
- **label**: the element label
- **rows**: Visible rows
- **maxRows**: maximum rows (use maxrows in the HTML code, as attribute)
- **disabled**: on true, the element is disabled
- **required**: when true, the label shows the required indicator and the textarea gets `aria-required="true"`. See [Required fields](/components/dile-input/#required-fields)
- **readonly**: on true, the element is read only
- **placeholder**: Defines the texts present in the input element when is empty
- **message**: Place a message under the textarea element
- **errored**: to mark the textarea element with a error style
- **hideErrorOnInput**: Hide the error message when the user changes the value of the textarea element
- **disableAutocomplete**: on true, the textarea gets `autocomplete="off"` (use `disableautocomplete` as attribute). Default `false`, `autocomplete="on"`
- **labelRight**: text placed on the right side of the textarea (use `labelright` as attribute)

## Accessibility

- With `label`, the `<label for>` names the textarea.
- When `errored` is true, the textarea gets `aria-invalid="true"`.
- When `required` is true, the textarea gets `aria-required="true"`. The visual indicator is decorative.
- When there is a `message`, the textarea is linked to it with `aria-describedby`, so screen readers read the message together with the field.

## Styling

Custom property | Description | Default
----------------|-------------|---------
--dile-input-label-color | Label and `labelRight` text color | --dile-on-background-color or #59e
--dile-input-label-font-size | Label font size | 1em
--dile-input-label-font-weight | Label font weight | normal
--dile-input-label-right-margin-left | Space between the textarea and the `labelRight` text | 10px
--dile-input-label-right-font-size | Font size of the `labelRight` text | 1.2em
--dile-textarea-border | Textarea box border | 1px solid #888
--dile-textarea-border-radius | Textarea element border radius | 5px
--dile-textarea-font-size | Input element font size | 1em
--dile-textarea-padding | Padding for the textarea element | 5px
--dile-textarea-font-family | Textarea element font family | sans-serif
--dile-input-label-margin-bottom | Label marging bottom | 4px
--dile-input-error-border-color | Border color on errored state | #c00
--dile-input-focus-ring-width | Width of the focus outline | 3px
--dile-input-focus-ring-color | Color of the focus outline | rgba(102, 170, 255, 0.5)
--dile-input-focus-border-color | Border color on focus | --dile-link-color or #6af
--dile-input-message-padding-top | Space from input to message | 4px
--dile-input-message-font-size | Message font size | 0.875rem
--dile-input-message-color | Message text color | #888
--dile-input-message-error-color | Message text color on errored state | #c00
--dile-textarea-background-color | Textarea background color | #ffffff
--dile-textarea-color | Textarea text color | #000
--dile-textarea-placeholder-color | Placeholder text color | #666
--dile-textarea-disabled-background-color | Disabled background color | #ebebeb
--dile-textarea-disabled-border-color | Disabled border color | #ccc
--dile-textarea-disabled-color | Text color when disabled | Soft tone of `--dile-textarea-color`
--dile-textarea-disabled-placeholder-color | Placeholder color when disabled | Soft tone of `--dile-textarea-placeholder-color`

## Events

### input

- **element-changed**:  The ```element-changed``` event is dispatched when value on the input changes. In the event detail will emit the element ```name``` and ```value```properties.

This element acts as an native textarea element. So, you can listen the native `input` event.

```javascript
inputField.addEventListener('input', (e) => {
  console.log('input event named ', e.target.name, ' has value: ', e.target.value);
});
```



## dile-textarea demos

### Default textarea

```html:preview
<script type="module">
  import '@dile/ui/components/textarea/textarea.js';
</script>
<dile-textarea label="Comments"></dile-textarea>
```


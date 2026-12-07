---
title: FormChangeDetect
tags: formData
element: DileFormChangeDetect
package: '@dile/ui'
summary: Detects changes across a form's fields and emits a single dile-form-changed event.
---

# DileFormChangeDetect

This mixin detects changes in a form and emit a ```dile-form-changed``` event when it occurs.

To detect changes the form elements should emit a ```element-changed``` event. for this reason, this mixins only works with custom elements that have this custom event implemented.

> You could use the [DileEmitChangeMixin](/mixins/dile-emit-change-mixin) to send the ```element-changed``` custom event easily.

Also, for this mixin do its work depends on the [DileFormMixin](/mixins/dile-form-mixin), so you need to implement both mixins.

## Installation

```bash
npm i @dile/ui @dile/iconlib
```

## Usage

```javascript
import { DileFormChangeDetect, DileForm } from '@dile/ui/mixins/form/index.js';

export class FctCrudFilters extends 
  DileFormChangeDetect(DileForm(LitElement)) {

    // Code of your component...
    
}
```
## Events

- **dile-form-changed**: Dispatched every time a field of the form dispatches `element-changed`. It bubbles and is composed. The detail contains the whole form data, as returned by `getData()`:

```javascript
{
  data: { /* name: value of every field */ }
}
```

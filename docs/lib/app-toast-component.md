---
layout: layout.html
title: App Toast
tags: 'app components'
order: 1
element: DileAppFeedback
package: '@dile/lib'
summary: A factory for a toast component that displays Redux-driven feedback messages.
---

# App Toast Component

In **@dile/lib** you will find a toast component that integrates seamlessly with the Redux store, allowing it to receive feedback message requests emitted by [FeedbackMixin](/lib/feedback-mixin/).

## Usage

To use this component you need:

- Install **@dile/lib**.  
- To have configured the store, as explained in the [Redux implementation guide](/lib/redux-implementation/).

### Component factory

Actually, the App Toast Component is a **component factory function**, not a component itself. Therefore, you must invoke the factory to create the component class.

You need to pass the store you want the component to connect with to the factory.

Here’s an example:

```javascript
import { DileAppFeedback } from "@dile/lib/app-feedback.js";
import { store } from "../../redux/store.js";

customElements.define('dile-app-toast', DileAppFeedback(store));
```

- **DileAppFeedback** is the component factory.  
- The **store import** should point to the store implemented in your own application.  
- The **customElements.define()** method registers the component.  
  - The first parameter `'dile-app-toast'` sets the component tag name. You can customize it as desired since this code resides within your application.  
  - The second parameter `DileAppFeedback(store)` runs the factory function, linking it to your application’s store.

### Implementing your registered component

Once the component is registered, you only need to include it in your application, typically inside the root component.

First, import your component from the location where you defined it:

```javascript
import './feedback/dile-app-toast.js';
```

Then, use it by adding its tag — in this case `'dile-app-toast'` — to your HTML:

```html
<dile-app-toast></dile-app-toast>
```

That’s all! The component will be active, waiting for feedback messages to appear.

It only shows the messages dispatched while it is connected. The last message stays in the store (`state.feedback.message`), but a toast component created later, like the one of another layout, doesn't show it again. Each dispatch opens a toast, even with the same text as the previous one.

> Since the component is linked with the Redux store, there’s no need for additional bindings to receive data from other components in the app. You can trigger it using the methods provided by the [Feedback Mixin](/lib/feedback-mixin/).
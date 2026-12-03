# Draft autosave in localStorage for dile-editor

## Problem

While writing in `dile-editor` (`@dile/editor`) it is easy to leave the page by accident: a keyboard shortcut (Alt+←, Cmd+[, Backspace on some browsers), a mouse "back" button, a trackpad swipe... When the user comes back, everything they wrote is gone. It is a frustrating experience and it cannot always be avoided.

Goal: an **opt-in** feature that keeps a draft of the editor content in `localStorage` and, when the user comes back to the page, **asks them** whether they want to recover it ("There is an unsent draft from 5 minutes ago. [Recover] [Discard]"). The draft is never restored without the user's decision. It must be easy to delete the draft once the content has been sent, so an old draft does not show up days later when the user wants to write a new message.

## Design summary

- **Saving is automatic** (only what the user types). **Recovering is asked** to the user through a prompt rendered by the editor in its top bar, next to the Editor / Markdown tabs.
- When the editor initializes it reads the draft into an **in-memory copy** (the "pending offer"). The prompt works with that copy, so the recovery still works after the form loads its data (`DileForm.setData()`), even if that load clears the field.
- Since the user clicks "Recover" after the form has loaded, the recovery naturally happens after `setData()` / `clear()`. No `auto` / `manual` restore modes are needed.
- `DileForm` does not change.

## Proposed public API

All of it lives in `DileEditor` (`packages/editor/src/DileEditor.js`). Nothing changes when the feature is not enabled.

### Properties

- **`draftKey`** (String, attribute `draft-key`): enables the feature. It is the identifier of the draft in `localStorage`. Stored under `dile-editor-draft:<draftKey>`.
  - The developer chooses it, which solves the "same editor on several pages" problem explicitly: `draft-key="new-post"`, `draft-key="post-42-body"`, `draft-key="comment-article-${id}"`.
  - For edit forms, the key must include the record id (e.g. `post-42-body`), otherwise drafts of different records mix.
- **`draft`** (Boolean): shortcut for simple cases. When set and `draftKey` is empty, the key is generated as `location.pathname + '#' + (name || id)`. If there is no `name` nor `id`, a `console.warn` is shown and the feature stays off. `draftKey` always wins over the generated key.
- **`draftMaxAge`** (Number, minutes, attribute `draft-max-age`): drafts older than this are discarded on load (and deleted). Default: `1440` (one day). `0` means no expiry.
- **`hideDraftPrompt`** (Boolean, attribute `hide-draft-prompt`): does not render the built-in prompt, for apps that want their own UI (a toast, a dialog...). They use the `dile-editor-draft-found` event and the methods below.

### Methods

- **`clear()`**: new. Empties the editor (`value = ''`). It also deletes the stored draft, **except while a recovery offer is pending** (see "Clearing"). `DileForm.clearData()` and `setData()` with `null` call it.
- **`clearDraft()`**: deletes the draft of this editor from `localStorage`, drops the pending offer (hides the prompt) and cancels any pending (debounced) save. The developer calls it after the form is sent successfully: `editor.clearDraft()`.
- **`hasDraft()`**: returns `true` while there is a pending recovery offer.
- **`restoreDraft()`**: loads the pending offer into the editor, hides the prompt and dispatches `dile-editor-draft-restored`. Returns `true` if a draft was restored, `false` if there was no pending offer.
- **`discardDraft()`**: the "Discard" action: drops the pending offer, hides the prompt and deletes the stored draft (unless the user has already typed new content in this visit, which is now the stored draft). Dispatches `dile-editor-draft-discarded`.

### Events

- **`dile-editor-draft-found`**: dispatched when the editor finds a valid draft on initialization. Detail `{ name, draftKey, value, savedAt }`. Useful with `hideDraftPrompt` to build a custom UI.
- **`dile-editor-draft-restored`**: detail `{ name, draftKey, value, savedAt }`.
- **`dile-editor-draft-discarded`**: detail `{ name, draftKey }`.

## Behaviour

### Storage format

```js
localStorage['dile-editor-draft:<key>'] = JSON.stringify({ v: 1, value: '<markdown>', savedAt: 1764763200000 })
```

`v` allows future format changes. Only the markdown is stored (the same `value` the editor exposes).

### Saving

- Save **only on user input**, never on external value changes. The two user input paths already exist: `updateValue()` (ProseMirror `dile-editor-change`) and `doTextareaKeypress()` (Markdown textarea). Do not save from `updated()`, because `value` also changes when `DileForm.setData()`, `clearData()`, a restore or the developer set it, and those must not overwrite the stored draft.
  - Careful: `dile-editor-change` is also dispatched when `updateEditorContent()` replaces the ProseMirror state from an external value. Either check `isValueExternalyUpdated` / a flag set while applying an external value, or only save from transactions with `docChanged` that are not the result of `updateState()`. Cover this with a test.
- Debounce writes (~500 ms) to avoid serializing on every keystroke.
- Flush the pending save on `pagehide` and on `visibilitychange` (`document.visibilityState === 'hidden'`). This is the key case: the accidental navigation happens right after typing. Add the listeners in `connectedCallback`, remove them in `disconnectedCallback` (also flush there).
- If the value becomes empty (whitespace only), remove the key instead of storing an empty draft. Exception: while an offer is pending, do not remove the key because of an empty value (the user may have just cleared the field); the stored draft is still the one being offered.
- Typing while the offer is pending stores the new content in `localStorage` as usual, but the **in-memory offer stays** and "Recover" keeps working: an old draft is never lost without the user's decision. If the user leaves the page without answering, next visit offers whatever was stored last.
- Wrap every `localStorage` access in `try/catch` (quota exceeded, storage disabled, Safari private mode, sandboxed iframes): the feature fails silently and the editor keeps working.

### Finding a draft and the prompt

- On initialization (`setInitialized()`, once the initial value from `value` or slot content is known), read the draft. If it is valid (not expired) and different from the current value, keep it in memory as the pending offer, dispatch `dile-editor-draft-found` and, unless `hideDraftPrompt`, show the prompt.
- **Placement: inside the existing top `nav`** (the bar with the Editor / Markdown tabs), on its left side, which is empty today. Change the `nav` from `justify-content: flex-end` to `space-between` (prompt on the left, tabs on the right). Why there and not in a new bar: it uses space that is already empty, and it does not push the editor content down when the user comes back to the page (no layout shift); recovering or discarding just removes it.
- **Short content**, the space is limited: an optional small icon, *"Unsent draft · 5 min ago"* and two text buttons, **Recover** (`restoreDraft()`) and **Discard** (`discardDraft()`), styled like the tabs. Relative age with `Intl.RelativeTimeFormat` and the editor `language`.
- **Narrow screens**: add `flex-wrap: wrap` to the `nav`, so the prompt goes to its own line above the tabs when both do not fit. Long texts must not break the tabs.
- **Visibility**: being discreet, it could go unnoticed. Give it its own accent color, different from the tabs. Custom properties: `--dile-editor-draft-prompt-color`, `--dile-editor-draft-prompt-button-color`, `--dile-editor-draft-prompt-font-size`.
- Texts go to `packages/editor/src/i18n/en.js` and `es.js`.
- Accessibility: the prompt container is a `role="status"` region so screen readers announce it even inside the nav; real `<button>` elements; it does not steal focus.
- Every time the value changes from outside (`setData()`, `value` set by the developer), compare it with the offer: if they are equal there is nothing to recover, so drop the offer and hide the prompt (without deleting the stored draft).

### Restoring

- `restoreDraft()` sets `value` through the normal external-value path (`updateEditorContent()`), so `element-changed` is dispatched and the form value (`internals.setFormValue`) is updated.
- The restored content becomes the stored draft again (write it right away), so leaving the page after recovering keeps it.
- Known edge case, to document: if the user clicks "Recover" before an async `setData()` arrives, the form data overwrites the recovered text. It is unlikely (the load is usually immediate) and not worth complicating the design.

### Clearing

- `clearDraft()` is the explicit API the developer calls after a successful save.
- `clear()` empties the editor and deletes the stored draft, **except while an offer is pending**: a draft from a previous visit is only discarded by the user (Discard) or by the developer (`clearDraft()`).
- Why the exception: `DileForm.setData()` calls `_clearNode()` → `clear()` for fields whose data is `null`. In an edit form, the user goes back, returns, the form loads the record with the editor at `null` and calls `clear()`. Without the exception the draft would be deleted before the user can recover it. With it, the prompt is still there and "Recover" works. Cover this scenario with a test.
- After the offer is answered (recovered or discarded), `clear()` deletes the stored draft normally: e.g. `DileAjaxForm.clearForm()` → `DileForm.clearData()` after a successful insert also discards the draft.

## Implementation notes

- Put the storage logic in a small framework-agnostic helper, e.g. `packages/editor/src/draft-storage.js` (`readDraft(key, maxAgeMs)`, `writeDraft(key, value)`, `removeDraft(key)`, all `try/catch` safe, with an injectable storage for tests). Test it with `node:test` (`draft-storage.test.js`), like other helpers in the repo.
- Keep the component part focused (properties, debounce, listeners, offer state, prompt template). Possibly a `DileEditorDraftMixin` in `packages/editor/src/` if it keeps `DileEditor.js` readable; it is not meant to be reused outside the editor for now.
- The offer is internal state (e.g. `_draftOffer: { value, savedAt } | null`, a reactive state so the prompt re-renders).
- Do not import `@dile/validation` or anything new from other packages.

## Possible follow-up (not in the first version)

- **CRUD integration**: `@dile/crud` insert/update components could call `clearDraft()` (by duck typing, `typeof node.clearDraft === 'function'`) on the form fields after a successful update request (inserts already go through `clearData()`). Keep it out of the first version; the explicit `clearDraft()` call is enough.
- Generalise the draft mechanism to other long text fields (`dile-textarea`) if it proves useful.

## Privacy note for the docs

The draft is stored in plain text in the browser's `localStorage` and survives closing the browser. On shared computers it could be read by the next user. Document it, and recommend not enabling it for sensitive content.

## Files to touch

- `packages/editor/src/DileEditor.js` (and maybe a new mixin / `draft-storage.js` helper).
- `packages/editor/src/i18n/en.js`, `packages/editor/src/i18n/es.js`: prompt texts.
- `packages/editor/editor.spec.js`: tests for saving only on user input, debounce + flush on `pagehide`, prompt shown when a draft is found, Recover, Discard, offer dropped when the external value equals the draft, `clear()` keeping the draft while the offer is pending (the `setData()` with `null` scenario) and deleting it afterwards, typing while the offer is pending, expiry, generated key from `draft`, `hideDraftPrompt` + `dile-editor-draft-found`, `clearDraft()`, `localStorage` throwing.
- `docs/components/dile-editor.md`: new properties, methods, events and CSS custom properties, a "Draft autosave" section with a demo, the edit-form / `clearDraft()` example and the privacy note.
- A demo in `demos/` for the editor (e.g. two editors with different `draft-key`, and a "Send" button that calls `clearDraft()`).

## Decisions taken

- Recovery is asked to the user (prompt in the top bar), never automatic.
- The `draft` boolean shortcut with a generated key is included.
- `clear()` deletes the draft, except while a recovery offer is pending.
- The prompt lives in the top `nav`, left of the Editor / Markdown tabs.
- `draftMaxAge` defaults to one day (`1440` minutes).
